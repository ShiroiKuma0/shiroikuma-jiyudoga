// SABR source for the download button: the same server-driven stream the
// player plays from, opened a second time for the download.
//
// YouTube increasingly serves videos *only* this way — no progressive format, no
// adaptive format with a fetchable URL, and direct URLs from other clients cut
// off after the first few hundred kilobytes without a poToken. The watch page
// already holds everything a SABR session needs (the streaming URL, the
// ustreamer config, the poToken it generated, the client identity), so the
// download reuses it through googlevideo's SabrStream, which hands back the
// chosen video and audio formats as two ReadableStreams. Those feed mediabunny
// directly, so the file is remuxed while it arrives and never held in memory.

import { SabrStream } from 'googlevideo/sabr-stream'
import { EnabledTrackTypes, base64ToU8 } from 'googlevideo/utils'
import { ALL_FORMATS, Input, ReadableStreamSource } from 'mediabunny'

import { diag, diagError } from './diag'

// YouTube answers a token it does not accept by serving the first minute and then nothing
// (status 2, "pending") or by refusing outright (status 3). The player mints a replacement
// in that case (SabrSchemePlugin); the download session does the same, this many times.
const MAX_TOKEN_REFRESHES = 3

// A session that stops delivering without ending: given up on, so the caller can try its
// next source instead of waiting for ever.
const STALL_TIMEOUT_MS = 45_000

/**
 * The adaptive format fields the download needs, captured on the watch page
 * alongside `sabrData` (see Watch.js `createLocalSabrManifest`).
 * @typedef {import('googlevideo/shared-types').SabrFormat & { fps?: number, colorTransfer?: string }} DownloadSabrFormat
 */

const HDR_TRANSFERS = new Set(['SMPTE2084', 'ARIB_STD_B67', 'COLOR_TRANSFER_CHARACTERISTICS_SMPTEST2084', 'COLOR_TRANSFER_CHARACTERISTICS_ARIB_STD_B67'])

/**
 * `preferH264` (the phone): H.264 before everything, because every phone decodes it in hardware
 * and a VP9 file played green on 白い熊's Mate XT (2026-12-13).
 * Same height and frame rate: VP9 first, then H.264, AV1 last — AV1 is decoded
 * in software on many phones, which a 1080p file then stutters through.
 * @param {string} mimeType
 */
function codecRank(mimeType, preferH264 = false) {
  if (preferH264 && mimeType.includes('avc1')) { return 4 }
  if (mimeType.includes('vp9') || mimeType.includes('vp09')) { return 3 }
  if (mimeType.includes('avc1')) { return 2 }
  return 1
}

/**
 * The codec family as the download dialog names it.
 * @param {string} mimeType
 * @returns {'VP9' | 'H.264' | 'AV1' | ''}
 */
export function codecFamily(mimeType) {
  if (mimeType.includes('vp9') || mimeType.includes('vp09')) { return 'VP9' }
  if (mimeType.includes('avc1')) { return 'H.264' }
  if (mimeType.includes('av01')) { return 'AV1' }
  return ''
}

/**
 * bestvideo: the highest resolution, then frame rate, then codec, then bitrate.
 * HDR is passed over while an SDR stream exists — tone-mapping in a desktop or
 * phone player is hit and miss.
 * @param {DownloadSabrFormat[]} formats
 * @param {number} [maxHeight] the dialog's quality choice: nothing taller is taken while anything at or below it exists
 */
export function pickSabrVideo(formats, maxHeight = Infinity, preferH264 = false, choice = null) {
  const all = formats.filter((format) => (format.mimeType ?? '').startsWith('video/'))
  if (choice !== null) {
    // the dialog named one height and codec: that, if the video still has it
    const exact = all.filter((format) => format.height === choice.height && codecFamily(format.mimeType ?? '') === choice.family)
    if (exact.length > 0) { return pickSabrVideo(exact) }
  }
  const capped = all.filter((format) => (format.height ?? 0) <= maxHeight)
  const video = capped.length > 0 ? capped : all
  const sdr = video.filter((format) => !HDR_TRANSFERS.has(format.colorTransfer ?? ''))

  return (sdr.length > 0 ? sdr : video).sort((a, b) =>
    (b.height ?? 0) - (a.height ?? 0) ||
    (b.fps ?? 0) - (a.fps ?? 0) ||
    codecRank(b.mimeType ?? '', preferH264) - codecRank(a.mimeType ?? '', preferH264) ||
    (b.bitrate ?? 0) - (a.bitrate ?? 0)
  )[0] ?? null
}

/**
 * bestaudio: the original track (not a dub, an audio description or a
 * dynamic-range-compressed copy), highest bitrate.
 * @param {DownloadSabrFormat[]} formats
 * @param {string} [audioTrackId] the dialog's audio-language choice; the original track when absent or unknown
 */
export function pickSabrAudio(formats, audioTrackId) {
  const all = formats.filter((format) => (format.mimeType ?? '').startsWith('audio/'))
  const chosen = audioTrackId ? all.filter((format) => format.audioTrackId === audioTrackId && !format.isDrc) : []
  const audio = chosen.length > 0 ? chosen : all
  const plain = audio.filter((format) =>
    !format.isDrc && !format.isDescriptive && !format.isDubbed && !format.isAutoDubbed && !format.isSecondary
  )
  const pool = plain.length > 0 ? plain : audio
  const original = pool.filter((format) => format.isOriginal)

  return (original.length > 0 ? original : pool)
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))[0] ?? null
}

/**
 * Starts the SABR session and wraps its two streams as mediabunny inputs.
 * @param {object} input
 * @param {{ url: string, poToken: string, ustreamerConfig: string, clientInfo: object, refreshPoToken?: () => Promise<string> }} input.sabrData
 * @param {DownloadSabrFormat[]} input.formats
 * @param {boolean} [input.audioOnly] fetch the audio alone (a music track); `videoInput` is then null
 * @param {DownloadSabrFormat[]} [input.audioPool] the formats the audio is picked from, when narrower than `formats`
 * @param {number} [input.maxHeight] the tallest video to take (the dialog's quality choice)
 * @param {string} [input.audioTrackId] the audio track to take (the dialog's audio-language choice)
 * @param {boolean} [input.preferH264] take H.264 over VP9 at the same height (the phone)
 * @param {{ height: number, family: string } | null} [input.videoChoice] one height and codec named in the dialog
 * @param {(received: number) => void} [input.onBytes] running total over both streams
 * @returns {Promise<{
 *   videoInput: Input | null,
 *   audioInput: Input,
 *   video: DownloadSabrFormat,
 *   audio: DownloadSabrFormat,
 *   totalBytes: number,
 *   durationSeconds: number,
 *   abort: () => void
 * }>}
 */
export async function openSabrDownload({ sabrData, formats, audioOnly = false, audioPool, maxHeight, audioTrackId, preferH264, videoChoice, onBytes }) {
  // audio only: SabrStream still wants a video format, which it then marks as
  // already buffered and never requests — the smallest one will do
  const video = audioOnly
    ? formats.filter((format) => (format.mimeType ?? '').startsWith('video/'))
      .sort((a, b) => (a.height ?? 0) - (b.height ?? 0) || (a.bitrate ?? 0) - (b.bitrate ?? 0))[0] ?? null
    : pickSabrVideo(formats, maxHeight, preferH264, videoChoice ?? null)
  const audio = pickSabrAudio(audioPool ?? formats, audioTrackId)

  if (video === null || audio === null) {
    throw new Error('no SABR video/audio format to download')
  }

  const durationMs = audioOnly
    ? Number(audio.approxDurationMs) || Infinity
    : Math.min(Number(video.approxDurationMs) || Infinity, Number(audio.approxDurationMs) || Infinity)

  let tokenRefreshes = 0
  let protectionStatus = 0

  const stream = new SabrStream({
    // SabrStream calls this as its own method; the browser's fetch throws "Illegal
    // invocation" unless it is called on window, so it gets a bound wrapper
    fetchFunction: async (input, init) => {
      const response = await fetch(input, init)

      if (!response.ok) {
        const url = new URL(String(input))
        diag('download', `SABR: HTTP ${response.status} from ${url.hostname}, request ${url.searchParams.get('rn')}, ` +
          `${init?.body?.byteLength ?? 0} B sent, stream protection status ${protectionStatus}, ${tokenRefreshes} token refresh(es)`)
      }

      return response
    },
    // googlevideo 5: media headers carrying another video id are ignored, so this is required
    videoId: sabrData.videoId,
    serverAbrStreamingUrl: sabrData.url,
    videoPlaybackUstreamerConfig: sabrData.ustreamerConfig,
    poToken: sabrData.poToken,
    clientInfo: sabrData.clientInfo,
    formats,
    callbacks: {
      // called by SabrStream when the server reports the token as pending or rejected
      onMintPoToken: async () => {
        // SabrStream also asks once before its first request; the session's own token
        // (the one the player was last accepted with) is the answer to that
        if (protectionStatus === 0) {
          return base64ToU8(sabrData.poToken)
        }

        if (!sabrData.refreshPoToken || tokenRefreshes >= MAX_TOKEN_REFRESHES) {
          throw new Error(`no further replacement token (${tokenRefreshes} minted)`)
        }

        tokenRefreshes++
        diag('download', `SABR: PO token not accepted (status ${protectionStatus}), minting a new one (${tokenRefreshes}/${MAX_TOKEN_REFRESHES})`)

        try {
          return base64ToU8(await sabrData.refreshPoToken())
        } catch (error) {
          diagError('download', 'SABR: minting a replacement PO token failed', error)
          throw error
        }
      },
      // we have no second player response to hand back; throwing ends the session, and the
      // caller falls through to its next download path
      onReloadPlayerResponse: async () => {
        console.warn('SABR download: the server asked for a player reload; the session is no longer usable')
        throw new Error('player reload requested')
      }
    }
  })

  // the unused video stream is left alone rather than cancelled: SabrStream
  // closes it when it finishes, which throws on a cancelled stream
  const { videoStream, audioStream } = await stream.start({
    videoFormat: video,
    audioFormat: audio,
    enabledTrackTypes: audioOnly ? EnabledTrackTypes.AUDIO_ONLY : EnabledTrackTypes.VIDEO_AND_AUDIO,
    isPostLiveDvr: false,
    // SabrStream's own ten retries spend 38 s on a session the server refuses from its
    // first request; three are enough to ride out a hiccup, and the next source follows sooner
    maxRetries: 3
  })

  stream.on('streamProtectionStatusUpdate', (update) => {
    if (update.status !== protectionStatus) {
      diag('download', `SABR: stream protection status ${update.status}` +
        (update.status === 1 && tokenRefreshes > 0 ? ` — replacement PO token accepted after ${tokenRefreshes} refresh(es)` : ''))
      protectionStatus = update.status
    }
  })

  let received = 0
  let lastByteAt = Date.now()
  let ended = false

  const watchdog = setInterval(() => {
    if (ended) {
      clearInterval(watchdog)
    } else if (Date.now() - lastByteAt > STALL_TIMEOUT_MS) {
      clearInterval(watchdog)
      ended = true
      diag('download', `SABR: nothing received for ${STALL_TIMEOUT_MS / 1000} s at ${received} B (stream protection status ${protectionStatus}), giving the session up`)
      stream.abort()
    }
  }, 5000)

  const stop = () => {
    ended = true
    clearInterval(watchdog)
  }

  stream.on('finish', stop)
  stream.on('error', stop)
  stream.on('abort', stop)

  const counted = (readable) => readable.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      received += chunk.byteLength
      lastByteAt = Date.now()
      onBytes?.(received)
      controller.enqueue(chunk)
    }
  }))

  return {
    videoInput: audioOnly ? null : new Input({ formats: ALL_FORMATS, source: new ReadableStreamSource(counted(videoStream)) }),
    audioInput: new Input({ formats: ALL_FORMATS, source: new ReadableStreamSource(counted(audioStream)) }),
    video,
    audio,
    totalBytes: (audioOnly ? 0 : Number(video.contentLength) || 0) + (Number(audio.contentLength) || 0),
    durationSeconds: isFinite(durationMs) ? durationMs / 1000 : 0,
    abort: () => {
      stop()
      stream.abort()
    }
  }
}
