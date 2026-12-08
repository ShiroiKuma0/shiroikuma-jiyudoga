// Subtitles for the download button: fetches the caption tracks picked in the
// download dialog and normalises each into a clean, sorted cue list, ready to
// embed in the mkv as an SRT (S_TEXT/UTF8) track.
//
// YouTube's own timedtext endpoint is asked for `fmt=srt`: its WebVTT carries
// karaoke timestamps and, for auto-generated tracks, rolling duplicate lines,
// none of which belongs in a plain SRT track. Invidious only serves WebVTT, so
// whatever arrives goes through the same parser and tag stripper either way.

import { fetchCaptionFormat } from './study-export-common'
import { diag, diagError } from './diag'
import { invidiousFetch, invidiousGetVideoInformation } from './api/invidious'
import store from '../store/index'

/**
 * @typedef {object} SubtitleTrackChoice
 * @property {string} [id] vss_id on the local API path ("a.ja" = auto-generated)
 * @property {string} url
 * @property {string} label
 * @property {string} language BCP-47
 * @property {boolean} [isAutotranslated]
 */

/**
 * @typedef {object} DownloadSubtitle
 * @property {string} vtt the cleaned track as a WebVTT document (mediabunny's input)
 * @property {string} language BCP-47
 * @property {string} name track name shown by players
 */

const CUE_TIMING = /^\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s+-->\s+((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/

/**
 * @param {string} value e.g. "00:01:02,345", "01:02.345"
 * @returns {number} milliseconds
 */
function parseTimestamp(value) {
  const [clock, fraction = '0'] = value.replace(',', '.').split('.')
  const parts = clock.split(':').map(Number)
  while (parts.length < 3) { parts.unshift(0) }
  const [hours, minutes, seconds] = parts
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + Number(fraction.padEnd(3, '0').slice(0, 3))
}

/**
 * @param {number} ms
 */
function formatVttTimestamp(ms) {
  const pad = (value, length = 2) => String(value).padStart(length, '0')
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(ms % 1000, 3)}`
}

const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': '\'',
  '&apos;': '\'',
  '&nbsp;': ' ',
  '&lrm;': '',
  '&rlm;': ''
}

/**
 * Reduces a cue body to what SRT renderers understand: plain text plus
 * <i>, <b> and <u>. Voice/class spans, karaoke timestamps and ruby markup go.
 * @param {string} text
 */
function cleanCueText(text) {
  return text
    .replaceAll(/<(?!\/?[ibu]>)[^>]*>/g, '')
    .replaceAll(/&(?:amp|lt|gt|quot|#39|apos|nbsp|lrm|rlm);/g, (entity) => ENTITIES[entity])
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join('\n')
}

/**
 * Parses SRT or WebVTT into cues. Lenient about both: SRT counters and WebVTT
 * identifiers, cue settings, NOTE/STYLE blocks are all simply skipped.
 * @param {string} text
 * @returns {{ start: number, end: number, text: string }[]}
 */
export function parseSubtitleCues(text) {
  const cues = []

  const blocks = text
    .replace(/^\uFEFF/, '')
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')
    .split(/\n{2,}/)

  for (const block of blocks) {
    const lines = block.split('\n')
    const timingIndex = lines.findIndex((line) => CUE_TIMING.test(line))
    if (timingIndex === -1) { continue }

    const [, startText, endText] = lines[timingIndex].match(CUE_TIMING)
    const body = cleanCueText(lines.slice(timingIndex + 1).join('\n'))
    if (body === '') { continue }

    const start = parseTimestamp(startText)
    const end = parseTimestamp(endText)
    if (end <= start) { continue }

    cues.push({ start, end, text: body })
  }

  // mediabunny writes every cue as a key packet and refuses one that starts
  // before an earlier one
  return cues.sort((a, b) => a.start - b.start)
}

/**
 * Auto-generated tracks overlap each cue with the next so that players stack
 * them into a rolling two-line display; in a plain SRT track that reads as
 * every line appearing twice. Each cue is cut where the next one begins.
 * @param {{ start: number, end: number, text: string }[]} cues
 */
function removeRollingOverlap(cues) {
  return cues
    .map((cue, index) => {
      const next = cues[index + 1]
      return next !== undefined && next.start < cue.end ? { ...cue, end: next.start } : cue
    })
    .filter((cue) => cue.end > cue.start)
}

/**
 * @param {{ start: number, end: number, text: string }[]} cues
 */
function toVtt(cues) {
  return 'WEBVTT\n\n' + cues
    .map((cue) => `${formatVttTimestamp(cue.start)} --> ${formatVttTimestamp(cue.end)}\n${cue.text}`)
    .join('\n\n') + '\n'
}

/**
 * @param {string} url
 */
function isYouTubeTimedtext(url) {
  try {
    const parsed = new URL(url)
    return parsed.hostname.endsWith('youtube.com') && parsed.pathname.endsWith('/timedtext')
  } catch {
    return false
  }
}

/**
 * The same track on the token-free route: the watch page's caption URLs carry our
 * proof-of-origin token, and timedtext answers with an empty body when YouTube does not
 * accept it. Another client's URLs for the same video need none.
 * @param {SubtitleTrackChoice} track
 * @param {CaptionRoutes} routes
 * @returns {Promise<string | null>}
 */
async function fetchTrackTextWithoutToken(track, routes) {
  const { diagKind, formats } = routes

  let tracks
  try {
    tracks = await routes.tokenFreeTracks()
  } catch (error) {
    diagError(diagKind, 'subtitles: the token-free caption list could not be fetched', error)
    return null
  }

  // what the refused URL asked for: the source track, and for an auto-translation its target
  const asked = new URL(track.url)
  const language = asked.searchParams.get('lang') ?? track.language
  const kind = asked.searchParams.get('kind') ?? ''
  const translateTo = asked.searchParams.get('tlang')

  const source = (track.id && !translateTo ? tracks.find((candidate) => candidate.vssId === track.id) : undefined) ??
    tracks.find((candidate) => candidate.language === language && candidate.kind === kind) ??
    (translateTo ? tracks.find((candidate) => candidate.isTranslatable) : undefined)

  if (source === undefined) {
    diag(diagKind, `subtitles: no token-free track for ${track.label} (${language}${kind ? `, ${kind}` : ''}) among ${tracks.length}`)
    return null
  }

  const url = new URL(source.url)
  if (translateTo) {
    url.searchParams.set('tlang', translateTo)
  }

  let text = null
  for (const format of formats) {
    text ??= await fetchCaptionFormat(url.toString(), format)
  }
  diag(diagKind, `subtitles: ${track.label} over the token-free route: ${text === null ? 'nothing' : `${text.length} characters`}`)
  return text
}

/**
 * Whether a third-party Invidious instance may be asked on the person's behalf: only when
 * they chose Invidious as the backend, or allowed falling back to it (白い熊, 2026-12-08 —
 * with the fallback off a download fails rather than ask it).
 * @returns {boolean}
 */
export function mayAskInvidious() {
  return store.getters.getBackendPreference === 'invidious' || store.getters.getBackendFallback === true
}

/**
 * The last route: the same track from the Invidious instance, which fetches captions with
 * its own standing at YouTube. Its WebVTT goes through the same parser as everything else.
 * @param {SubtitleTrackChoice} track
 * @param {CaptionRoutes} routes
 * @returns {Promise<string | null>}
 */
async function fetchTrackTextFromInvidious(track, routes) {
  const { diagKind } = routes
  const instance = store.getters.getCurrentInvidiousInstanceUrl
  if (!instance) { return null }

  if (!routes.allowInvidious && !mayAskInvidious()) {
    diag(diagKind, `subtitles: ${track.label} not asked from Invidious — the Invidious fallback is off`)
    return null
  }

  try {
    const captions = await routes.invidiousCaptions()

    const asked = new URL(track.url)
    const language = asked.searchParams.get('lang') ?? track.language
    const translateTo = asked.searchParams.get('tlang')

    // an auto-translation is asked of its source track; everything else by its own name
    const source = (translateTo ? undefined : captions.find((caption) => caption.label === track.label)) ??
      captions.find((caption) => caption.language_code === language)

    if (source === undefined) {
      diag(diagKind, `subtitles: Invidious has no track for ${track.label} (${language}) among ${captions.length}`)
      return null
    }

    const url = new URL(instance + source.url)
    if (translateTo) {
      url.searchParams.set('tlang', translateTo)
    }

    const response = await invidiousFetch(url)
    const text = response.ok ? await response.text() : ''

    diag(diagKind, `subtitles: ${track.label} from Invidious (${new URL(instance).hostname}): HTTP ${response.status}, ${text.length} characters`)

    if (!CUE_TIMING.test(text.split('\n').find((line) => line.includes('-->')) ?? '')) { return null }

    routes.viaInvidious.push(track.label)
    return text
  } catch (error) {
    diagError(diagKind, `subtitles: ${track.label} could not be fetched from Invidious`, error)
    return null
  }
}

/**
 * The further routes for a caption track YouTube answers with nothing: each list is asked
 * for at most once, and only when a track came back empty.
 * @typedef {object} CaptionRoutes
 * @property {() => Promise<Awaited<ReturnType<import('./api/local').getLocalCaptionTracksWithoutToken>>>} tokenFreeTracks
 * @property {() => Promise<{ label: string, language_code: string, url: string }[]>} invidiousCaptions
 * @property {string[]} formats timedtext formats to ask for, in order of preference
 * @property {'download' | 'playback'} diagKind which diagnostics file hears about it
 * @property {boolean} allowInvidious Invidious may be asked although the fallback is off
 * @property {string[]} viaInvidious labels of the tracks that came from Invidious
 */

/**
 * @param {string} videoId
 * @param {object} [options]
 * @param {string[]} [options.formats]
 * @param {'download' | 'playback'} [options.diagKind]
 * @param {boolean} [options.allowInvidious]
 * @returns {CaptionRoutes}
 */
export function createCaptionRoutes(videoId, { formats = ['srt', 'vtt'], diagKind = 'download', allowInvidious = false } = {}) {
  let tokenFreeTracks = null
  let invidiousCaptions = null

  return {
    tokenFreeTracks: () => (tokenFreeTracks ??= import('./api/local')
      .then(({ getLocalCaptionTracksWithoutToken }) => getLocalCaptionTracksWithoutToken(videoId))),
    invidiousCaptions: () => (invidiousCaptions ??= invidiousGetVideoInformation(videoId)
      .then((result) => result?.captions ?? [])),
    formats,
    diagKind,
    // asked for by hand for this one download, whatever the setting says
    allowInvidious,
    viaInvidious: []
  }
}

/**
 * A caption track whose own address came back empty, over the other routes: a YouTube
 * client that needs no proof-of-origin token, then the Invidious instance.
 * @param {SubtitleTrackChoice} track
 * @param {CaptionRoutes} routes
 * @returns {Promise<string | null>} SRT or WebVTT
 */
export async function fetchCaptionOverOtherRoutes(track, routes) {
  return await fetchTrackTextWithoutToken(track, routes) ??
    await fetchTrackTextFromInvidious(track, routes)
}

/**
 * @param {SubtitleTrackChoice} track
 * @param {CaptionRoutes | null} routes
 * @returns {Promise<string | null>}
 */
async function fetchTrackText(track, routes) {
  if (isYouTubeTimedtext(track.url)) {
    const text = await fetchCaptionFormat(track.url, 'srt') ?? await fetchCaptionFormat(track.url, 'vtt')

    if (text !== null || routes === null) {
      return text
    }

    return await fetchCaptionOverOtherRoutes(track, routes)
  }

  try {
    const response = await fetch(track.url)
    return response.ok ? await response.text() : null
  } catch (error) {
    console.error(`subtitle fetch failed for ${track.label}`, error)
    return null
  }
}

/**
 * Fetches the chosen tracks, in the order given. A track that cannot be fetched
 * or holds no cues is left out rather than failing the download.
 * @param {SubtitleTrackChoice[]} tracks
 * @param {string} [videoId] opens the token-free route for tracks YouTube answers with nothing
 * @returns {Promise<{ subtitles: DownloadSubtitle[], failed: string[], viaInvidious: string[] }>}
 */
export async function fetchDownloadSubtitles(tracks, videoId, allowInvidious = false) {
  const routes = videoId ? createCaptionRoutes(videoId, { allowInvidious }) : null

  const results = await Promise.all((tracks ?? []).map(async (track) => {
    const text = await fetchTrackText(track, routes)
    if (text === null) { return null }

    let cues = parseSubtitleCues(text)
    if (track.id?.startsWith('a.')) {
      cues = removeRollingOverlap(cues)
    }
    if (cues.length === 0) { return null }

    return { vtt: toVtt(cues), language: track.language, name: track.label }
  }))

  return {
    subtitles: results.filter((result) => result !== null),
    failed: (tracks ?? []).filter((_, index) => results[index] === null).map((track) => track.label),
    // told to the person afterwards: a third party was asked on their behalf
    viaInvidious: routes?.viaInvidious ?? []
  }
}
