// 白い熊 自由動画 — a video's captions as an article to read (白い熊, 2026-12-27).
//
// The caption track (word timing where YouTube gives it: timedtext json3) is cut into
// numbered lines and sent to Claude, which returns the same words as an article —
// punctuation, capitals, paragraphs, short section headings, obvious mishearings
// corrected, filler dropped — plus a short summary, all in the video's own language.
// Every sentence names the line it starts in; the exact word is then found in the
// tokens, so a click on a sentence plays from where it is spoken.
//
// One document per video in the `transcripts` datastore (`_id` = video id), written
// whole; device sync takes the newer `updatedAt`. A translation into English (Czech when
// the app speaks Czech) is a second, separate request, saved inside the same document.

import { reactive } from 'vue'
import { DBTranscriptHandlers } from '../../datastores/handlers/index'
import store from '../store/index'
import { fetchCaptionFormat, pickCaptionTrack } from './study-export-common'
import { parseJson3, parseSrtToTokens } from './study-subtitles'
import { createCaptionRoutes, fetchCaptionOverOtherRoutes, parseSubtitleCues } from './download-subtitles'
import { diag, diagError } from './diag'

export const DEFAULT_TRANSCRIPT_MODEL = 'claude-opus-5-5'

/** The models offered in the settings, Opus first: 白い熊 chose it (2026-12-27). */
export const TRANSCRIPT_MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']

/** Models with a server-side refusal fallback (Haiku has none). */
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5'])

/** Lines per request: above this many characters the transcript goes in parts. */
const CHUNK_CHARS = 120000

/**
 * Expected, user-facing failures.
 */
export class TranscriptError extends Error {
  /**
   * @param {'no-key' | 'no-captions' | 'captions-fetch-failed' | 'bad-key' | 'no-credit' | 'rate-limited' | 'network' | 'refused' | 'too-long' | 'bad-answer' | 'api' | 'canceled'} code
   * @param {string} [detail]
   */
  constructor(code, detail = '') {
    super(detail === '' ? code : `${code}: ${detail}`)
    this.code = code
    this.detail = detail
  }
}

/**
 * Requests on their way, by video id — outside the watch page, so leaving the video does
 * not lose one that has already been paid for: it finishes, is saved, and shows on return.
 * @type {Map<string, { kind: 'make' | 'translate', stage: string, fraction: number, controller: AbortController }>}
 */
export const transcriptJobs = reactive(new Map())

// ---- storage ----------------------------------------------------------------------------

/**
 * @param {string} videoId
 * @returns {Promise<TranscriptDoc | null>}
 */
export async function loadTranscript(videoId) {
  try {
    return (await DBTranscriptHandlers.findOne(videoId)) ?? null
  } catch (error) {
    diagError('download', `transcript: reading ${videoId} failed`, error)
    return null
  }
}

/**
 * @param {TranscriptDoc} doc
 */
export async function saveTranscript(doc) {
  await DBTranscriptHandlers.upsert(doc)
}

/**
 * @typedef {{ t: string, s: number }} TranscriptSentence text and its start in seconds
 * @typedef {{ heading: string, paragraphs: TranscriptSentence[][] }} TranscriptSection
 * @typedef {{ language: string, summary: string[], sections: TranscriptSection[], model: string, createdAt: number }} TranscriptTranslation
 * @typedef {object} TranscriptDoc
 * @property {string} _id the video id
 * @property {string} videoId
 * @property {string} title
 * @property {string} language BCP-47 of the caption track
 * @property {'asr' | 'manual'} trackKind
 * @property {string} model
 * @property {string[]} summary
 * @property {TranscriptSection[]} sections
 * @property {{ [language: string]: TranscriptTranslation }} [translations]
 * @property {number} createdAt
 * @property {number} updatedAt
 */

// ---- captions → tokens → lines ----------------------------------------------------------

/**
 * @param {string} text
 */
function parseAnyCaptionText(text) {
  try {
    const tokens = parseJson3(JSON.parse(text))
    if (tokens.length > 0) { return tokens }
  } catch {
    // not json3
  }

  if (/^\s*WEBVTT/.test(text)) {
    // WebVTT (Invidious): auto-generated tracks repeat the previous line in each cue
    const tokens = []
    let previousLine = ''
    for (const cue of parseSubtitleCues(text)) {
      const lines = cue.text.split('\n').map((line) => line.trim()).filter((line) => line !== '')
      const fresh = lines.filter((line) => line !== previousLine)
      if (lines.length > 0) { previousLine = lines[lines.length - 1] }
      if (fresh.length === 0) { continue }
      tokens.push({ text: fresh.join(' '), startMs: cue.start, endMs: cue.end })
    }
    return tokens
  }

  return parseSrtToTokens(text)
}

/**
 * Fetches the caption track the transcript is made from: a manual track in the spoken
 * language beats the auto-generated one (the study export's rule).
 * @param {string} videoId
 * @param {object[]} captions the watch page's caption tracks
 */
async function fetchTranscriptTokens(videoId, captions) {
  const track = pickCaptionTrack(captions)
  if (track === null) {
    throw new TranscriptError('no-captions')
  }

  let text = await fetchCaptionFormat(track.url, 'json3')
  if (text !== null) {
    try {
      JSON.parse(text)
    } catch {
      text = null
    }
  }
  text ??= await fetchCaptionFormat(track.url, 'srt')
  text ??= await fetchCaptionOverOtherRoutes(track, createCaptionRoutes(videoId, { formats: ['json3', 'srt'] }))

  if (text === null) {
    throw new TranscriptError('captions-fetch-failed')
  }

  const tokens = parseAnyCaptionText(text)
  diag('download', `transcript: ${tokens.length} caption tokens from ${track.id ?? track.language} (${text.length} characters)`)

  if (tokens.length === 0) {
    throw new TranscriptError('captions-fetch-failed')
  }

  return {
    tokens,
    language: track.language ?? '',
    trackKind: track.id?.startsWith('a.') ? 'asr' : 'manual'
  }
}

const CJK = /[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/

/**
 * @param {string} left
 * @param {string} right
 */
function joinText(left, right) {
  if (left === '' || /\s$/.test(left) || /^\s/.test(right)) { return left + right }
  if (CJK.test(left.slice(-1)) || CJK.test(right.charAt(0))) { return left + right }
  return `${left} ${right}`
}

/**
 * Cuts the tokens into short numbered lines — the unit Claude names when it says where
 * a sentence starts. A pause or a long line starts a new one.
 * @param {{ text: string, startMs: number, endMs: number }[]} tokens
 * @returns {{ text: string, first: number, last: number }[]}
 */
export function buildLines(tokens) {
  const lines = []
  let current = null

  tokens.forEach((token, index) => {
    const text = token.text.replaceAll(/\s+/g, ' ')
    const gap = index > 0 ? token.startMs - tokens[index - 1].endMs : 0

    if (current === null || gap > 1200 || current.text.length >= 80) {
      current = { text: '', first: index, last: index }
      lines.push(current)
    }

    current.text = joinText(current.text, text)
    current.last = index
  })

  for (const line of lines) {
    line.text = line.text.trim()
  }

  return lines.filter((line) => line.text !== '')
}

// ---- sentence → its start in the tokens -------------------------------------------------

/**
 * @param {string} text
 */
function normalise(text) {
  return text.normalize('NFKC').toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, '')
}

/**
 * Where a sentence begins: the token near its line whose text the sentence starts with.
 * Filler Claude dropped and words it corrected only shorten the match.
 * @param {string} sentence
 * @param {number} lineIndex
 * @param {{ first: number, last: number }[]} lines
 * @param {{ text: string, startMs: number }[]} tokens
 * @returns {number} token index
 */
function locateSentence(sentence, lineIndex, lines, tokens) {
  const line = lines[Math.max(0, Math.min(lines.length - 1, lineIndex))]
  const from = lines[Math.max(0, lineIndex - 1)]?.first ?? line.first
  const to = lines[Math.min(lines.length - 1, lineIndex + 1)]?.last ?? line.last
  const wanted = normalise(sentence).slice(0, 16)

  let best = line.first
  let bestScore = 1
  let bestDistance = 0

  for (let i = from; i <= to; i++) {
    let window = ''
    for (let j = i; j < tokens.length && window.length < wanted.length; j++) {
      window += normalise(tokens[j].text)
    }

    let score = 0
    while (score < wanted.length && score < window.length && wanted[score] === window[score]) { score++ }

    const distance = Math.abs(i - line.first)
    if (score > bestScore || (score === bestScore && score > 1 && distance < bestDistance)) {
      best = i
      bestScore = score
      bestDistance = distance
    }
  }

  return best
}

// ---- Claude -----------------------------------------------------------------------------

const ARTICLE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'sections'],
  properties: {
    summary: { type: 'array', items: { type: 'string' } },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['heading', 'paragraphs'],
        properties: {
          heading: { type: 'string' },
          paragraphs: {
            type: 'array',
            items: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['line', 'text'],
                properties: {
                  line: { type: 'integer' },
                  text: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  }
}

const SUMMARY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary'],
  properties: {
    summary: { type: 'array', items: { type: 'string' } }
  }
}

const TRANSLATION_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'sections'],
  properties: {
    summary: { type: 'array', items: { type: 'string' } },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['heading', 'paragraphs'],
        properties: {
          heading: { type: 'string' },
          paragraphs: { type: 'array', items: { type: 'array', items: { type: 'string' } } }
        }
      }
    }
  }
}

const ARTICLE_SYSTEM = `You turn the captions of a video into an article that a reader can skim instead of watching.

The input is the caption text cut into numbered lines: [n] marks line n. It is often automatic speech recognition: no punctuation, no capitals, misheard words.

Rewrite it as an article in the SAME language as the captions:
- Keep the speaker's own words and order. Do not shorten, paraphrase or summarise the article itself.
- Add correct punctuation and capitalisation, and the writing conventions of the language (for Japanese: 。、「」 and no spaces).
- Correct words the recognition obviously misheard, using the context, the title and the chapters (names, terms).
- Drop filler (um, uh, you know, and their equivalents), stutters and false starts.
- Split the text into sentences, the sentences into paragraphs of a few sentences each, and the paragraphs into sections of a few paragraphs, each section with a short heading that says what it is about. Where chapters are given, follow them and use their titles as headings.
- For every sentence give "line": the number of the line in which that sentence begins.

Also write "summary": 3 to 8 short points in the same language — what the video says, its main claims and conclusions, specific enough that the reader can decide whether watching is worth it. No introductions like "The video says".

Answer only with the JSON object.`

const TRANSLATION_SYSTEM = 'You translate an article made from a video\'s captions. Translate every string into the target language, naturally, as a native writer would — not word for word. Keep the structure exactly: the same number of summary points, sections, paragraphs per section and sentences per paragraph, each translated sentence at the position of its original. Answer only with the JSON object.'

/**
 * @param {string} model
 */
function wantsFallbacks(model) {
  return FALLBACK_MODELS.has(model)
}

/**
 * One streamed request with a JSON-schema answer.
 * @param {object} input
 * @param {string} input.system
 * @param {string} input.user
 * @param {object} input.schema
 * @param {AbortSignal} [input.signal]
 * @param {(characters: number) => void} [input.onText] characters of the answer so far
 */
async function askClaude({ system, user, schema, signal, onText }) {
  const apiKey = store.getters.getTranscriptApiKey
  if (!apiKey) {
    throw new TranscriptError('no-key')
  }
  const model = store.getters.getTranscriptModel || DEFAULT_TRANSCRIPT_MODEL

  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  // the key is the person's own, typed into their own app: there is no server to hide it on
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })

  const params = {
    model,
    max_tokens: 128000,
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    system,
    messages: [{ role: 'user', content: user }]
  }

  let message
  try {
    const stream = wantsFallbacks(model)
      ? client.beta.messages.stream({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }, { signal })
      : client.messages.stream(params, { signal })

    let characters = 0
    stream.on('text', (delta) => {
      characters += delta.length
      onText?.(characters)
    })

    message = await stream.finalMessage()
  } catch (error) {
    if (signal?.aborted || error instanceof Anthropic.APIUserAbortError) {
      throw new TranscriptError('canceled')
    }
    diagError('download', 'transcript: the request to Claude failed', error)

    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      throw new TranscriptError('bad-key', error.message)
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new TranscriptError('rate-limited', error.message)
    }
    if (error instanceof Anthropic.BadRequestError && /credit balance/i.test(error.message)) {
      throw new TranscriptError('no-credit', error.message)
    }
    if (error instanceof Anthropic.APIConnectionError) {
      throw new TranscriptError('network', error.message)
    }
    if (error instanceof Anthropic.APIError) {
      throw new TranscriptError('api', error.message)
    }
    throw error
  }

  diag('download', `transcript: ${message.model} answered, stop ${message.stop_reason}, ` +
    `${message.usage?.input_tokens ?? '?'} tokens in, ${message.usage?.output_tokens ?? '?'} out`)

  if (message.stop_reason === 'refusal') {
    throw new TranscriptError('refused', message.stop_details?.explanation ?? '')
  }
  if (message.stop_reason === 'max_tokens') {
    throw new TranscriptError('too-long')
  }

  const text = message.content.filter((block) => block.type === 'text').map((block) => block.text).join('')
  try {
    return { answer: JSON.parse(text), model: message.model ?? model }
  } catch {
    throw new TranscriptError('bad-answer')
  }
}

/**
 * @param {string} code
 */
function languageName(code) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code
  } catch {
    return code
  }
}

/**
 * @param {number} seconds
 */
export function formatTimestamp(seconds) {
  const total = Math.max(0, Math.floor(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Cuts the lines into requests small enough to answer in one go.
 * @param {{ text: string }[]} lines
 * @returns {[number, number][]} [first, last] line indices
 */
function chunkLines(lines) {
  const chunks = []
  let first = 0
  let size = 0

  lines.forEach((line, index) => {
    if (size > 0 && size + line.text.length > CHUNK_CHARS) {
      chunks.push([first, index - 1])
      first = index
      size = 0
    }
    size += line.text.length + 8
  })
  chunks.push([first, lines.length - 1])

  return chunks
}

/**
 * Makes the transcript and summary of a video and saves them.
 * @param {object} input
 * @param {string} input.videoId
 * @param {string} input.title
 * @param {object[]} input.captions
 * @param {{ title: string, startSeconds: number }[]} [input.chapters]
 * @param {AbortSignal} [input.signal]
 * @param {(stage: 'captions' | 'writing', fraction: number) => void} [input.onProgress]
 * @returns {Promise<TranscriptDoc>}
 */
export async function makeTranscript({ videoId, title, captions, chapters = [], signal, onProgress }) {
  if (!store.getters.getTranscriptApiKey) {
    throw new TranscriptError('no-key')
  }

  onProgress?.('captions', 0)
  const { tokens, language, trackKind } = await fetchTranscriptTokens(videoId, captions)
  const lines = buildLines(tokens)

  const chapterText = chapters.length > 0
    ? `Chapters:\n${chapters.map((chapter) => `${formatTimestamp(chapter.startSeconds)} ${chapter.title}`).join('\n')}\n\n`
    : ''

  // which line each chapter starts in, so the headings can follow them
  const chapterLines = chapters.map((chapter) => {
    const index = lines.findIndex((line) => tokens[line.last].endMs / 1000 > chapter.startSeconds)
    return `line ${Math.max(0, index)}: ${chapter.title}`
  })

  const chunks = chunkLines(lines)
  const expected = lines.reduce((sum, line) => sum + line.text.length, 0) * 1.35 + 600
  let written = 0

  /** @type {TranscriptSection[]} */
  const sections = []
  let summary = []
  let model = ''

  for (const [chunkIndex, [first, last]] of chunks.entries()) {
    const part = chunks.length > 1
      ? `This is part ${chunkIndex + 1} of ${chunks.length} of the captions. Write the article for this part only, and give "summary" as an empty array.\n\n`
      : ''

    const user = `Title: ${title}\nLanguage of the captions: ${languageName(language)} (${language})\n` +
      chapterText +
      (chapterLines.length > 0 ? `Chapters by line:\n${chapterLines.join('\n')}\n\n` : '') +
      part +
      `Captions:\n${lines.slice(first, last + 1).map((line, offset) => `[${first + offset}] ${line.text}`).join('\n')}`

    const before = written
    const result = await askClaude({
      system: ARTICLE_SYSTEM,
      user,
      schema: ARTICLE_SCHEMA,
      signal,
      onText: (characters) => {
        written = before + characters
        onProgress?.('writing', Math.min(0.99, written / expected))
      }
    })
    model = result.model

    if (chunkIndex === 0 || chunks.length === 1) {
      summary = result.answer.summary ?? []
    }

    for (const section of result.answer.sections ?? []) {
      const paragraphs = (section.paragraphs ?? [])
        .map((paragraph) => (paragraph ?? [])
          .filter((sentence) => typeof sentence?.text === 'string' && sentence.text.trim() !== '')
          .map((sentence) => ({ t: sentence.text.trim(), line: Number.isInteger(sentence.line) ? sentence.line : first })))
        .filter((paragraph) => paragraph.length > 0)

      if (paragraphs.length > 0) {
        sections.push({ heading: (section.heading ?? '').trim(), paragraphs })
      }
    }
  }

  if (sections.length === 0) {
    throw new TranscriptError('bad-answer')
  }

  // the sentences' starts, kept in order
  let previous = 0
  for (const section of sections) {
    for (const paragraph of section.paragraphs) {
      for (const sentence of paragraph) {
        const tokenIndex = locateSentence(sentence.t, sentence.line, lines, tokens)
        const seconds = Math.max(previous, tokens[tokenIndex].startMs / 1000)
        sentence.s = Math.round(seconds * 10) / 10
        previous = sentence.s
        delete sentence.line
      }
    }
  }

  if (chunks.length > 1) {
    const article = sections.map((section) => `## ${section.heading}\n\n` +
      section.paragraphs.map((paragraph) => paragraph.map((sentence) => sentence.t).join(' ')).join('\n\n')).join('\n\n')
    const result = await askClaude({
      system: ARTICLE_SYSTEM,
      user: `Title: ${title}\n\nThis is the finished article. Give only "summary" for it, in its language.\n\n${article}`,
      schema: SUMMARY_SCHEMA,
      signal
    })
    summary = result.answer.summary ?? []
  }

  const now = Date.now()
  /** @type {TranscriptDoc} */
  const doc = {
    _id: videoId,
    videoId,
    title,
    language,
    trackKind,
    model,
    summary: summary.map((point) => point.trim()).filter((point) => point !== ''),
    sections,
    translations: {},
    createdAt: now,
    updatedAt: now
  }

  await saveTranscript(doc)
  onProgress?.('writing', 1)
  return doc
}

/**
 * The language a translation is made into: Czech when the app speaks Czech, English
 * otherwise (白い熊, 2026-12-27).
 */
export function translationTarget() {
  const locale = store.getters.getCurrentLocale === 'system'
    ? (navigator.language ?? 'en')
    : store.getters.getCurrentLocale
  return locale.startsWith('cs') ? 'cs' : 'en'
}

/**
 * @param {TranscriptDoc} doc
 */
export function needsTranslation(doc) {
  const target = translationTarget()
  return !(doc.language ?? '').toLowerCase().startsWith(target)
}

/**
 * Translates a saved transcript and its summary, and saves the translation in it.
 * @param {TranscriptDoc} doc
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @param {(fraction: number) => void} [options.onProgress]
 * @returns {Promise<TranscriptDoc>}
 */
export async function translateTranscript(doc, { signal, onProgress } = {}) {
  const target = translationTarget()

  const source = {
    summary: doc.summary,
    sections: doc.sections.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs.map((paragraph) => paragraph.map((sentence) => sentence.t))
    }))
  }
  const sourceText = JSON.stringify(source)
  const expected = sourceText.length * 1.2 + 200

  const { answer, model } = await askClaude({
    system: TRANSLATION_SYSTEM,
    user: `Target language: ${languageName(target)} (${target})\nTitle of the video: ${doc.title}\n\n${sourceText}`,
    schema: TRANSLATION_SCHEMA,
    signal,
    onText: (characters) => onProgress?.(Math.min(0.99, characters / expected))
  })

  // the times come from the original, sentence by sentence; where the structure moved,
  // a paragraph's sentences all start where its original does
  const sections = doc.sections.map((section, sectionIndex) => {
    const translated = answer.sections?.[sectionIndex]
    return {
      heading: translated?.heading?.trim() || section.heading,
      paragraphs: section.paragraphs.map((paragraph, paragraphIndex) => {
        const sentences = translated?.paragraphs?.[paragraphIndex]
        if (!Array.isArray(sentences) || sentences.length === 0) {
          return paragraph
        }
        if (sentences.length === paragraph.length) {
          return sentences.map((text, index) => ({ t: String(text).trim(), s: paragraph[index].s }))
        }
        return sentences.map((text) => ({ t: String(text).trim(), s: paragraph[0].s }))
      })
    }
  })

  const updated = {
    ...doc,
    translations: {
      ...(doc.translations ?? {}),
      [target]: {
        language: target,
        summary: (answer.summary ?? []).map((point) => String(point).trim()).filter((point) => point !== ''),
        sections,
        model,
        createdAt: Date.now()
      }
    },
    updatedAt: Date.now()
  }

  await saveTranscript(updated)
  onProgress?.(1)
  return updated
}

/**
 * The Markdown file saved beside a download: the summary, then the article with a
 * timestamp link on every paragraph, then any translations.
 * @param {TranscriptDoc} doc
 * @param {{ summary: string, translation: (language: string) => string }} labels
 */
export function transcriptToMarkdown(doc, labels) {
  const link = (seconds) => `[${formatTimestamp(seconds)}](https://youtu.be/${doc.videoId}?t=${Math.floor(seconds)})`

  const body = (summary, sections) => [
    `## ${labels.summary}`,
    '',
    ...summary.map((point) => `- ${point}`),
    '',
    ...sections.flatMap((section) => [
      ...(section.heading ? [`## ${section.heading}`, ''] : []),
      ...section.paragraphs.flatMap((paragraph) => [
        `${link(paragraph[0].s)} ${paragraph.map((sentence) => sentence.t).join(CJK.test(paragraph[0].t) ? '' : ' ')}`,
        ''
      ])
    ])
  ]

  const lines = [
    `# ${doc.title}`,
    '',
    `https://youtu.be/${doc.videoId}`,
    '',
    ...body(doc.summary, doc.sections)
  ]

  for (const translation of Object.values(doc.translations ?? {})) {
    lines.push('---', '', `# ${labels.translation(translation.language)}`, '', ...body(translation.summary, translation.sections))
  }

  return lines.join('\n').replaceAll(/\n{3,}/g, '\n\n').trimEnd() + '\n'
}
