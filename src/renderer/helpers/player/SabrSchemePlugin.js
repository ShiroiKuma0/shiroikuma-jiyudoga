import { base64ToU8, concatenateChunks, EventEmitterLike, MAX_INT32_VALUE } from 'googlevideo/utils'
import { UmpReader } from 'googlevideo/ump'
import {
  UMPPartId,
  VideoPlaybackAbrRequest,
  StreamProtectionStatus,
  SabrError,
  SabrRedirect,
  MediaHeader,
  SabrContextSendingPolicy,
  SabrContextUpdate,
  SabrContextWritePolicy,
  NextRequestPolicy,
  ReloadPlaybackContext,
} from 'googlevideo/protos'
import shaka from 'shaka-player'

import { deepCopy } from '../utils'
import { diag, diagError, diagWarn } from '../diag'

const AbortableOperation = shaka.util.AbortableOperation
const ShakaError = shaka.util.Error

/**
 * How many redirects one request may follow before we call it a loop. googlevideo moves a SABR
 * session to the host that actually holds the media, normally once and at the very start; a
 * stream that keeps redirecting is not going anywhere, and hammering it is exactly what earns
 * the 401 that used to strand the video.
 */
const MAX_SABR_REDIRECTS = 5

/**
 * @typedef OperationInputs
 * @type {object}
 * @property {string} uri
 * @property {shaka.extern.Request} request
 * @property {shaka.net.NetworkingEngine.RequestType} requestType
 * @property {shaka.extern.HeadersReceived} headersReceived
 * The following are calculated from above properties
 * @property {string} formatIdString
 * @property {boolean} isInit
 * @property {number} sequenceNumber
 */
/**
 * @typedef AbortStatus
 * @type {object}
 * @property {boolean} cancelled
 * @property {boolean} timedOut
 * @property {boolean} playerReloadRequested
 * @property {boolean} finished
 */
/**
 * @typedef CurrentState
 * @type {object}
 * @property {Map<string, Uint8Array>} initDataCache
 * @property {VideoPlaybackAbrRequest} abrRequest
 * @property {RequestInit} requestInit
 * @property {AbortStatus} abortStatus
 * @property {AbortController} abortController
 * @property {SabrStreamState} sabrStreamState
 * @property {?TimeoutController} timeoutController
 * @property {?EventEmitterLike} eventEmitter
 * @property {number} cumulativeBackOffTimeMs
 * @property {number} cumulativeBackOffRequested
 * @property {number} cumulativeRetryDueToNextRequestPolicy
 * @property {number} cumulativeRedirects
 * @property {Map<number, number>} partTally - UMP part type → count, over this request's retries
 * @property {string[]} foreignMediaHeaders - media YouTube sent that was not the segment asked for
 * @property {() => shaka.Player} getPlayer
 * @property {number} sentPoTokenGeneration - the token generation this request carries
 */
/**
 * @typedef SabrStreamState
 * @type {object}
 * @property {string} sabrUrl
 * @property {Set<number>} activeSabrContextTypes
 * @property {Map<number, SabrContextUpdate>} sabrContexts
 * @property {?NextRequestPolicy} nextRequestPolicy
 * @property {boolean} playerReloadRequested
 * @property {number} requestNumber
 * @property {number} createdAt - `Date.now()` when the stream was set up, for the reload log
 * @property {number} [protectionStatus] - the last STREAM_PROTECTION_STATUS (1 OK, 2 attestation pending, 3 required)
 * @property {Uint8Array} poToken - the token new requests carry; replaced by a refresh
 * @property {number} poTokenGeneration - bumped by every refresh
 * @property {boolean} poTokenRefreshing
 * @property {number} poTokenRefreshes
 * @property {(() => Promise<string>) | undefined} refreshPoToken
 * @property {string | undefined} poTokenBase64 - the last replacement token, as minted
 * @property {((token: string) => void) | undefined} onPoTokenAccepted - told the replacement YouTube accepted
 */
/**
 * @typedef TimeoutController
 * @type {object}
 * @property {() => void} resetTimeoutOnce
 * @property {() => void} clearTimeout
 */
/**
 * @typedef SabrStream
 * @type {object}
 * @property {(cb: ({backoffMs: number}) => void) => void} onBackoffRequested
 * @property {(cb: (cause: string) => void) => void} onReloadOnce
 * @property {() => void | undefined} cleanup
 */

/** @typedef {'SABR_ERROR' | 'SABR_REDIRECT' | 'RELOAD_PLAYER_RESPONSE' | 'STREAM_PROTECTION_STATUS' | 'RELOAD_DUE_TO_BACKOFF' | 'RELOAD_DUE_TO_BACKOFF' | 'BACKOFF_DETECTED'} SabrDebugMsgType */

/**
 * @param {SabrDebugMsgType} messageType
 */
// Use `sessionStorage.setItem('sabrDebugMessageTypes', 'ALL')` to get all debug messages
// or only some of them via values like 'BACKOFF_DETECTED,RELOAD_DUE_TO_BACKOFF' (comma separated
function debugMessageEnabled(messageType) {
  const sabrDebugMessageTypesStr = sessionStorage.getItem('sabrDebugMessageTypes')
  if (typeof sabrDebugMessageTypesStr !== 'string') { return false }
  if (sabrDebugMessageTypesStr === 'ALL') { return true }

  const sabrDebugMessageTypes = sabrDebugMessageTypesStr.split(',')
  return sabrDebugMessageTypes.includes(messageType)
}

/**
 * @param {SabrDebugMsgType} messageType
 * @param {...any} args
 */
function logDebugMessage(messageType, ...args) {
  if (!debugMessageEnabled(messageType)) { return }

  switch (messageType) {
    case 'SABR_ERROR':
    case 'SABR_REDIRECT':
    case 'RELOAD_PLAYER_RESPONSE':
    case 'STREAM_PROTECTION_STATUS':
    case 'RELOAD_DUE_TO_BACKOFF': {
      console.warn(...args)
      break
    }
    case 'BACKOFF_DETECTED': {
      // eslint-disable-next-line no-console
      console.info(...args)
      break
    }
    default: {
      console.error(`logDebugMessage received with messageType: <${messageType}>`, ...args)
    }
  }
}

/**
 * @param {string} str
 */
function formatIdFromString(str) {
  const videoFormatIdParts = str.split('-')

  return {
    itag: parseInt(videoFormatIdParts[0]),
    lastModified: videoFormatIdParts[1],
    xtags: videoFormatIdParts[2].length === 0 ? undefined : videoFormatIdParts[2]
  }
}

/**
 * @param {import('googlevideo/protos').FormatId} formatId
 * @param {shaka.extern.BufferedRange} buffered
 * @param {shaka.media.SegmentIndex} segmentIndex
 */
function createBufferedRange(formatId, buffered, segmentIndex) {
  let endSegmentIndex = segmentIndex.find(buffered.end)
  if (endSegmentIndex == null) {
    // Using Last end time will get `null` in `segmentIndex.find`
    endSegmentIndex = segmentIndex.getNumReferences() - 1
  }

  return {
    formatId,
    startTimeMs: String(Math.round(buffered.start * 1000)),
    durationMs: String(Math.round((buffered.end - buffered.start) * 1000)),
    startSegmentIndex: segmentIndex.find(buffered.start),
    endSegmentIndex: endSegmentIndex,
  }
}

/**
 * Creates a bogus buffered range for a format. Used when we want to signal to the server to not send any
 * segments for this format.
 * @param {import('googlevideo/protos').FormatId} formatId - The format to create a full buffer range for.
 * @returns {import('googlevideo/protos').BufferedRange} A BufferedRange object indicating the entire format is buffered.
 */
function createFullBufferRange(formatId) {
  return {
    formatId: formatId,
    durationMs: MAX_INT32_VALUE,
    startTimeMs: '0',
    startSegmentIndex: parseInt(MAX_INT32_VALUE),
    endSegmentIndex: parseInt(MAX_INT32_VALUE),
    timeRange: {
      durationTicks: MAX_INT32_VALUE,
      startTicks: '0',
      timescale: 1000
    }
  }
}

/**
 * @param {shaka.Player} player
 * @param {shaka.extern.Manifest} manifest
 * @param {boolean} audioFormatsActive
 * @param {boolean} streamIsVideo - Fake audio bufferRange can be used
 * @param {boolean} streamIsAudio - Fake video bufferRange can be used
 * @param {import('googlevideo/protos').BufferedRange[]} bufferedRanges
 * @param {shaka.extern.Track} activeVariant
 */
function fillBufferedRanges(player, manifest, audioFormatsActive, streamIsVideo, streamIsAudio, bufferedRanges, activeVariant) {
  const bufferedInfo = player.getBufferedInfo()

  if (bufferedInfo.audio.length > 0 || bufferedInfo.video.length > 0) {
    let activeManifestVariant
    if (audioFormatsActive) {
      activeManifestVariant = manifest.variants.find((variant) => {
        return variant.audio.originalId === activeVariant.originalAudioId
      })
    } else {
      activeManifestVariant = manifest.variants.find((variant) => {
        return variant.audio.originalId === activeVariant.originalAudioId &&
          variant.video.originalId === activeVariant.originalVideoId
      })
    }

    const audioFormatId = formatIdFromString(activeVariant.originalAudioId)
    const audioSegmentIndex = activeManifestVariant.audio.segmentIndex

    if (streamIsVideo) {
      bufferedRanges.push(createFullBufferRange(audioFormatId))
    } else {
      for (const buffered of bufferedInfo.audio) {
        bufferedRanges.push(createBufferedRange(audioFormatId, buffered, audioSegmentIndex))
      }
    }

    // Lazily initialize these variables as video data won't exist for audio-only playback
    let videoFormatId
    let videoSegmentIndex

    if (streamIsAudio && bufferedInfo.video.length > 0) {
      videoFormatId = formatIdFromString(activeVariant.originalVideoId)
      bufferedRanges.push(createFullBufferRange(videoFormatId))
    } else {
      for (const buffered of bufferedInfo.video) {
        if (!videoFormatId) {
          videoFormatId = formatIdFromString(activeVariant.originalVideoId)
        }

        if (!videoSegmentIndex) {
          videoSegmentIndex = activeManifestVariant.video.segmentIndex
        }

        bufferedRanges.push(createBufferedRange(videoFormatId, buffered, videoSegmentIndex))
      }
    }
  }
}

/**
 * @param {string} uri
 * @param {shaka.extern.Request} request
 * @param {Uint8Array} data
 * @returns {shaka.util.AbortableOperation<shaka.extern.Response>}
 */
function createCacheResponse(uri, request, data) {
  return AbortableOperation.completed({
    data,
    fromCache: true,
    headers: {},
    originalRequest: request,
    originalUri: uri,
    uri
  })
}

/**
 * @param {shaka.util.Error.Code} code
 * @param {...any} args
 */
function createRecoverableNetworkError(code, ...args) {
  return new ShakaError(ShakaError.Severity.RECOVERABLE, ShakaError.Category.NETWORK, code, ...args)
}

/**
 * @param {SabrStreamState} sabrStreamState
 */
function prepareSabrContexts(sabrStreamState) {
  /** @type {SabrContextUpdate[]} */
  const sabrContexts = []
  /** @type {number[]} */
  const unsentSabrContexts = []

  for (const ctxUpdate of sabrStreamState.sabrContexts.values()) {
    if (sabrStreamState.activeSabrContextTypes.has(ctxUpdate.type)) {
      sabrContexts.push(ctxUpdate)
    } else {
      unsentSabrContexts.push(ctxUpdate.type)
    }
  }

  return { sabrContexts, unsentSabrContexts }
}

/**
 * @template T
 * @param {import('googlevideo/ump').CompositeBuffer} data
 * @param {{ decode: (data: Uint8Array) => T }} decoder
 * @returns {T | undefined}
 */
function decodePart(data, decoder) {
  if (!data.chunks.length) return undefined

  try {
    const chunk = data.chunks.length === 1 ? data.chunks[0] : concatenateChunks(data.chunks)
    return decoder.decode(chunk)
  } catch {
    return undefined
  }
}

/**
 * @param {(args: void) => void} callback
 * @param {number} timeoutMs
 * @return TimeoutController
 */
function createTimeoutController(callback, timeoutMs) {
  return {
    _timeout: setTimeout(callback, timeoutMs),
    _resetCount: 0,
    resetTimeoutOnce() {
      if (this._resetCount > 0) return

      this.clearTimeout()
      this._timeout = setTimeout(callback, timeoutMs)
      this._resetCount++
    },
    clearTimeout() {
      clearTimeout(this._timeout)
    },
  }
}

/**
 * Everything the log needs to tell one refusal from another. A bare "401" was all four
 * occurrences of the refused streaming session ever left behind (renderer.log, 2026-08-15/16),
 * which is not enough to tell a rejected proof-of-origin token from a session that had already
 * run out: googlevideo names its reason in the response body, and the streaming URL carries the
 * expiry the status does not.
 * @param {Response} response
 * @param {OperationInputs} operationInputs
 * @param {CurrentState} currentState
 * @param {Uint8Array[]} bodyChunks
 */
function logRefusedSabrResponse(response, operationInputs, currentState, bodyChunks) {
  const body = bodyChunks.length > 0
    ? new TextDecoder().decode(concatenateChunks(bodyChunks)).trim().slice(0, 500)
    : ''

  const expire = new URL(currentState.sabrStreamState.sabrUrl).searchParams.get('expire')

  let expiry = '(none in the streaming URL)'

  if (expire) {
    const secondsLeft = Number(expire) - Math.round(Date.now() / 1000)

    expiry = `${new Date(Number(expire) * 1000).toISOString()} — ${Math.abs(secondsLeft)}s ${secondsLeft < 0 ? 'ago' : 'left'}`
  }

  diagError('playback',
    'SABR request refused\n' +
    `URI: ${operationInputs.uri}\n` +
    `Status: ${response.status} ${response.statusText}\n` +
    `Content-Type: ${response.headers.get('content-type') ?? '(none)'}\n` +
    `Init segment: ${operationInputs.isInit}\n` +
    `Request number: ${currentState.sabrStreamState.requestNumber}\n` +
    `Streaming URL expiry: ${expiry}\n` +
    `Body: ${body || '(empty)'}`
  )
}

/**
 * Replaces a proof-of-origin token YouTube has not accepted, in the live session.
 *
 * googlevideo grades the token in every response's STREAM_PROTECTION_STATUS: 1 accepted,
 * 2 "attestation pending", 3 required. A pending session is served exactly the first minute of
 * the video and then only control parts, until the 100-retry guard rebuilds the whole player —
 * the "Reloading player according to SABR request" 白い熊 met several times per short video
 * (2026-11-10; FreeTube #10024, "hit 0:59"). Measured that day: whether a freshly minted token is
 * accepted is hit and miss, and a rebuild "fixed" it only by minting another one. Minting it here
 * instead, as soon as the first response says pending, lands the new token well inside that
 * minute, with no rebuild. A token is replaced only once it has itself been graded, at most three
 * times per session.
 * @param {CurrentState} currentState
 */
function refreshPoTokenFor(currentState) {
  const state = currentState.sabrStreamState

  if (
    !state.refreshPoToken || state.poTokenRefreshing || state.poTokenRefreshes >= 3 ||
    currentState.sentPoTokenGeneration !== state.poTokenGeneration
  ) {
    return
  }

  state.poTokenRefreshing = true
  state.poTokenRefreshes++

  const sessionAge = ((Date.now() - state.createdAt) / 1000).toFixed(1)
  diagWarn('playback', `SABR: PO token not accepted (status ${state.protectionStatus}) at ${sessionAge}s, minting a new one (${state.poTokenRefreshes}/3)`)

  state.refreshPoToken()
    .then((token) => {
      state.poToken = base64ToU8(token)
      state.poTokenBase64 = token
      state.poTokenGeneration++
    })
    .catch((error) => {
      diagError('playback', 'SABR: minting a replacement PO token failed', error)
    })
    .finally(() => {
      state.poTokenRefreshing = false
    })
}

// #region recent segment log (playhead rewind diagnostics)

/** How many delivered media segments the rewind diagnostic in the player can look back over. */
const RECENT_SEGMENT_LIMIT = 12

/** A segment whose media starts further than this from where shaka placed it is reported. */
const SEGMENT_TIME_MISMATCH_MS = 1000

/**
 * The last few media segments handed to shaka-player, newest last. Module-level on purpose:
 * the scheme is re-registered on every reload, and the rewind diagnostic in the player reads
 * this without holding a reference to the session (白い熊, 2026-11-19 — playback jumped ~10 s
 * back with nothing in the log, so we record enough to tell a moved playhead from a stream
 * that delivered the same stretch twice).
 * @type {{ wall: number, track: string, itag: number, sq: number, wantMs: number, gotMs: number | null, durationMs: number | null, bytes: number, rn: number }[]}
 */
const recentSegments = []

/**
 * @param {OperationInputs} operationInputs
 * @param {CurrentState} currentState
 * @param {import('googlevideo/protos').MediaHeader | undefined} mediaHeader
 * @param {number} bytes
 */
function recordDeliveredSegment(operationInputs, currentState, mediaHeader, bytes) {
  if (operationInputs.isInit) return

  const url = new URL(operationInputs.uri)
  const wantMs = Number(url.searchParams.get('startTimeMs') ?? NaN)
  const gotMs = mediaHeader?.startMs != null ? Number(mediaHeader.startMs) : null

  const entry = {
    wall: Date.now(),
    track: url.pathname,
    itag: formatIdFromString(operationInputs.formatIdString).itag,
    sq: operationInputs.sequenceNumber,
    wantMs,
    gotMs,
    durationMs: mediaHeader?.durationMs != null ? Number(mediaHeader.durationMs) : null,
    bytes,
    rn: currentState.sabrStreamState.requestNumber - 1,
  }

  recentSegments.push(entry)
  if (recentSegments.length > RECENT_SEGMENT_LIMIT) recentSegments.shift()

  // the full trace, one line a segment, only while the playback trace is on
  diag('playback', () =>
    `SABR segment ${entry.track} itag ${entry.itag} sq ${entry.sq} want ${entry.wantMs} ms ` +
    `got ${entry.gotMs ?? '?'} ms dur ${entry.durationMs ?? '?'} ms ${entry.bytes} B rn ${entry.rn}`)

  if (gotMs != null && Number.isFinite(wantMs) && Math.abs(gotMs - wantMs) > SEGMENT_TIME_MISMATCH_MS) {
    diagWarn('playback',
      `SABR: ${entry.track} segment sq ${entry.sq} (itag ${entry.itag}) was asked for at ${wantMs} ms ` +
      `but its media header says ${gotMs} ms (${gotMs - wantMs > 0 ? '+' : ''}${gotMs - wantMs} ms)`
    )
  }
}

/**
 * One line per recently delivered segment, oldest first, for the player's rewind diagnostic.
 * @returns {string}
 */
export function describeRecentSabrSegments() {
  if (recentSegments.length === 0) return '(none)'

  const now = Date.now()

  return recentSegments.map(entry =>
    `${((entry.wall - now) / 1000).toFixed(1)}s ${entry.track} itag ${entry.itag} sq ${entry.sq} ` +
    `want ${entry.wantMs} ms got ${entry.gotMs ?? '?'} ms dur ${entry.durationMs ?? '?'} ms ` +
    `${entry.bytes} B rn ${entry.rn}`
  ).join('\n')
}

// #endregion recent segment log (playhead rewind diagnostics)

/**
 * @param {CurrentState} currentState
 */
function getPlayerPositionForLog(currentState) {
  const video = currentState.getPlayer?.()?.getMediaElement()
  if (!video) return '(no media element)'

  const ranges = []
  for (let i = 0; i < video.buffered.length; i++) {
    ranges.push(`${video.buffered.start(i).toFixed(1)}–${video.buffered.end(i).toFixed(1)}`)
  }

  return `${video.currentTime.toFixed(1)}s, ${video.paused ? 'paused' : 'playing'}, buffered ${ranges.join(', ') || 'nothing'}`
}

/**
 * Rebuilds the player, saying why. The four ways into a rebuild used to share one silent toast
 * ("Reloading player according to SABR request"), so when 白い熊 met it several times in one
 * short video (2026-11-10) the log could not tell YouTube's own request from our loop guards.
 * @param {CurrentState} currentState
 * @param {OperationInputs} operationInputs
 * @param {'server' | 'backoff-loop' | 'retry-loop'} cause
 * @param {string} details
 */
function requestPlayerReload(currentState, operationInputs, cause, details) {
  const { sabrStreamState } = currentState

  if (!currentState.abortController.signal.aborted) {
    currentState.abortController.abort()
  }

  // Concurrent audio + video requests can both hit this; only the first one logs and rebuilds.
  if (sabrStreamState.playerReloadRequested) return

  sabrStreamState.playerReloadRequested = true

  diagError('playback',
    `SABR player reload (${cause})\n` +
    `URI: ${operationInputs.uri}\n` +
    `Session age: ${((Date.now() - sabrStreamState.createdAt) / 1000).toFixed(1)}s\n` +
    `Request number: ${sabrStreamState.requestNumber}\n` +
    `Host: ${new URL(sabrStreamState.sabrUrl).host}\n` +
    `Stream protection status: ${sabrStreamState.protectionStatus ?? '(none received)'}, PO token refreshes: ${sabrStreamState.poTokenRefreshes}\n` +
    details
  )

  currentState.eventEmitter.emit('reload', cause)
}

/**
 * @param {OperationInputs} operationInputs - readonly
 * @param {CurrentState} currentState - can be updated
 */
async function doRequest(
  operationInputs,
  currentState,
) {
  let response
  /** @type {import('googlevideo/protos').MediaHeader | undefined} */
  let matchedMediaHeader
  /** @type {Uint8Array[]} */
  const responseDataChunks = []
  /**
   * Filled only for a failed response, and bounded because a failure body is short and this
   * is diagnostics: the reader below consumes the body, so it cannot be read again later.
   * @type {Uint8Array[]}
   */
  const failureBodyChunks = []
  let segmentComplete = false
  let shouldRetry = false
  let shouldRetryDueToNextRequestPolicy = false
  let shouldRetryDueToRedirect = false

  let invalidPoToken = false
  let error

  if (currentState.sabrStreamState.playerReloadRequested) {
    // Multiple requests might be issued at the same time, other requests should abort themselves once reload requested
    throw createRecoverableNetworkError(ShakaError.Code.OPERATION_ABORTED, operationInputs.uri, operationInputs.requestType)
  }

  try {
    let shouldReloadDueToBackoffLoop = false
    if ((currentState.sabrStreamState.nextRequestPolicy?.backoffTimeMs || 0) > 0) {
      logDebugMessage('BACKOFF_DETECTED', 'currentState.sabrStreamState.nextRequestPolicy?.backoffTimeMs > 0')
      const currentBackoffTimeMs = currentState.sabrStreamState.nextRequestPolicy.backoffTimeMs
      logDebugMessage('BACKOFF_DETECTED', 'currentBackoffTimeMs: ', currentBackoffTimeMs)
      currentState.eventEmitter.emit('backoff-requested', { backoffMs: currentBackoffTimeMs })
      // Wait but can be aborted
      await new Promise((resolve, reject) => {
        setTimeout(resolve, currentBackoffTimeMs)
        currentState.abortController.signal.addEventListener('abort', reject)
      })
      // Must reset AFTER waiting to avoid requested aborted
      // Since long backoff time mostly happens on the start of video playback we only reset timeout once
      // i.e. backoff time parts received will not reset timeout - counted as video loading issue
      currentState.timeoutController?.resetTimeoutOnce()

      currentState.cumulativeBackOffTimeMs += currentBackoffTimeMs
      currentState.cumulativeBackOffRequested += 1
      const timeoutMs = operationInputs.request.retryParameters.timeout
      // Detect infinite backoff loop by no. of times requested and cumulative time approaching timeout
      if (currentState.cumulativeBackOffRequested >= 3) {
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'shouldReloadDueToBackoffLoop, cumulativeBackOffRequested >= 3')
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'cumulativeBackOffRequested: ', currentState.cumulativeBackOffRequested)
        shouldReloadDueToBackoffLoop = true
      } else if (timeoutMs > 0 && timeoutMs <= (currentState.cumulativeBackOffTimeMs + currentBackoffTimeMs)) {
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'shouldReloadDueToBackoffLoop, operationInputs.request.retryParameters.timeout exceeded')
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'operationInputs.request.retryParameters.timeout: ', timeoutMs)
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'currentState.cumulativeBackOffTimeMs: ', currentState.cumulativeBackOffTimeMs)
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'currentBackoffTimeMs: ', currentBackoffTimeMs)
        logDebugMessage('RELOAD_DUE_TO_BACKOFF', 'currentState.cumulativeBackOffTimeMs + currentBackoffTimeMs: ', currentState.cumulativeBackOffTimeMs + currentBackoffTimeMs)
        shouldReloadDueToBackoffLoop = true
      }
    }
    if (shouldReloadDueToBackoffLoop) {
      // Fire fake reload event due to detecting backoff loop
      requestPlayerReload(currentState, operationInputs, 'backoff-loop',
        `Backoffs in this request: ${currentState.cumulativeBackOffRequested}, ` +
        `${currentState.cumulativeBackOffTimeMs} ms in all, last ${currentState.sabrStreamState.nextRequestPolicy?.backoffTimeMs} ms, ` +
        `timeout ${operationInputs.request.retryParameters.timeout} ms`)
    } else if (currentState.cumulativeRetryDueToNextRequestPolicy >= 100) {
      // Fire fake reload event due to detecting retry loop
      const policy = currentState.sabrStreamState.nextRequestPolicy
      const tally = [...currentState.partTally].map(([type, count]) => `${UMPPartId[type] ?? type}×${count}`).join(', ')

      requestPlayerReload(currentState, operationInputs, 'retry-loop',
        `Retries due to the next-request policy: ${currentState.cumulativeRetryDueToNextRequestPolicy}\n` +
        `Last policy: readahead audio ${policy?.targetAudioReadaheadMs} / video ${policy?.targetVideoReadaheadMs} ms, ` +
        `min audio ${policy?.minAudioReadaheadMs} / video ${policy?.minVideoReadaheadMs} ms, ` +
        `backoff ${policy?.backoffTimeMs} ms, max since last request ${policy?.maxTimeSinceLastRequestMs} ms\n` +
        `Player position: ${getPlayerPositionForLog(currentState)}\n` +
        `Parts received: ${tally || '(none)'}\n` +
        `Other media sent: ${currentState.foreignMediaHeaders.join('; ') || '(none)'}\n` +
        `Buffered ranges sent: ${JSON.stringify(currentState.abrRequest.bufferedRanges.map(range => ({
          itag: range.formatId?.itag, startSq: range.startSegmentIndex, endSq: range.endSegmentIndex, startMs: range.startTimeMs, durationMs: range.durationMs
        })))}`)
    }

    const { itag, lastModified, xtags } = formatIdFromString(operationInputs.formatIdString)
    let mediaHeaderId

    const umpReader = new UmpReader({
      onPart: (type, data) => {
        currentState.partTally.set(type, (currentState.partTally.get(type) ?? 0) + 1)

        switch (type) {
          case UMPPartId.STREAM_PROTECTION_STATUS: {
            const streamProtectionStatus = decodePart(data, StreamProtectionStatus)
            if (!streamProtectionStatus) break

            if (
              streamProtectionStatus.status === 1 && currentState.sabrStreamState.protectionStatus !== 1 &&
              currentState.sabrStreamState.poTokenRefreshes > 0
            ) {
              diagWarn('playback', `SABR: replacement PO token accepted after ${currentState.sabrStreamState.poTokenRefreshes} refresh(es)`)

              // the watch page keeps it: the download button opens its own session, and
              // with the first token that one would be refused all over again
              if (currentState.sabrStreamState.poTokenBase64) {
                currentState.sabrStreamState.onPoTokenAccepted?.(currentState.sabrStreamState.poTokenBase64)
              }
            }

            currentState.sabrStreamState.protectionStatus = streamProtectionStatus.status

            if (streamProtectionStatus.status === 2) {
              logDebugMessage('STREAM_PROTECTION_STATUS', `STREAM_PROTECTION_STATUS, status: ATTESTATION_PENDING, maxRetries: ${streamProtectionStatus.maxRetries}`)
            }

            if (streamProtectionStatus.status === 2 || streamProtectionStatus.status === 3) {
              refreshPoTokenFor(currentState)
            }

            if (streamProtectionStatus.status === 3) {
              logDebugMessage('STREAM_PROTECTION_STATUS', `STREAM_PROTECTION_STATUS, status: ATTESTATION_REQUIRED, maxRetries: ${streamProtectionStatus.maxRetries}`)
              invalidPoToken = true
            }
            break
          }
          case UMPPartId.SABR_ERROR: {
            const sabrError = decodePart(data, SabrError)
            if (!sabrError) break

            error = `SABR Error: type: ${sabrError.type}, code: ${sabrError.code}`
            logDebugMessage('SABR_ERROR', 'SABR_ERROR, sabrError: ', sabrError)
            break
          }
          case UMPPartId.SABR_REDIRECT: {
            const sabrRedirect = decodePart(data, SabrRedirect)
            if (!sabrRedirect?.url) break

            // The URL the next request reads lives on the stream state (`sabrStreamState.sabrUrl`,
            // where doRequest picks it up); writing it to `currentState` — as this did from the
            // day SABR arrived — created a dead property and left the retry pointed at the host
            // that had just redirected us. googlevideo answers that loop with a 401 once it has
            // seen enough of it, which is the refusal 白い熊 met on 2026-08-16, -20 and -22:
            // request numbers 241, 102 and 103 on sessions a second and a half old (renderer.log).
            currentState.sabrStreamState.sabrUrl = sabrRedirect.url
            logDebugMessage('SABR_REDIRECT', 'SABR_REDIRECT, url: ', sabrRedirect.url)
            shouldRetry = true
            shouldRetryDueToRedirect = true

            // The host, never the URL, which carries the session's signature.
            diagWarn('playback', `Following SABR redirect to ${new URL(sabrRedirect.url).host}`)
            break
          }
          case UMPPartId.MEDIA_HEADER: {
            if (mediaHeaderId === undefined) {
              const mediaHeader = decodePart(data, MediaHeader)
              if (!mediaHeader) break

              if (currentState.foreignMediaHeaders.length < 12 && !(
                mediaHeader.formatId.itag === itag &&
                (operationInputs.isInit ? mediaHeader.isInitializationSegment : mediaHeader.segmentNum === operationInputs.sequenceNumber)
              )) {
                currentState.foreignMediaHeaders.push(
                  `itag ${mediaHeader.formatId.itag} ${mediaHeader.isInitializationSegment ? 'init' : `sq ${mediaHeader.segmentNum}`} @${mediaHeader.startMs}ms`)
              }

              if (
                mediaHeader.formatId.itag === itag &&
                mediaHeader.formatId.lastModified === lastModified &&
                mediaHeader.formatId.xtags === xtags
              ) {
                if (operationInputs.isInit && mediaHeader.isInitializationSegment) {
                  mediaHeaderId = mediaHeader.headerId
                  matchedMediaHeader = mediaHeader
                } else if (!operationInputs.isInit && mediaHeader.segmentNum === operationInputs.sequenceNumber) {
                  mediaHeaderId = mediaHeader.headerId
                  matchedMediaHeader = mediaHeader
                }
              }
            }

            break
          }
          case UMPPartId.MEDIA: {
            if (mediaHeaderId === data.getUint8(0)) {
              responseDataChunks.push(...data.split(1).remainingBuffer.chunks)
            }
            break
          }
          case UMPPartId.MEDIA_END: {
            if (mediaHeaderId === data.getUint8(0)) {
              segmentComplete = true
              currentState.abortStatus.finished = true
              currentState.abortController.abort()
            }
            break
          }
          case UMPPartId.NEXT_REQUEST_POLICY: {
            const nextRequestPolicy = decodePart(data, NextRequestPolicy)

            shouldRetry = true
            shouldRetryDueToNextRequestPolicy = true

            currentState.sabrStreamState.nextRequestPolicy = nextRequestPolicy
            currentState.abrRequest.streamerContext.playbackCookie = nextRequestPolicy?.playbackCookie

            currentState.abrRequest.streamerContext.backoffTimeMs = nextRequestPolicy?.backoffTimeMs
            break
          }
          case UMPPartId.FORMAT_INITIALIZATION_METADATA: {
            break
          }
          case UMPPartId.SABR_CONTEXT_UPDATE: {
            const sabrContextUpdate = decodePart(data, SabrContextUpdate)
            if (!sabrContextUpdate) break

            if (sabrContextUpdate.type !== undefined && sabrContextUpdate.value?.length) {
              if (
                sabrContextUpdate.writePolicy === SabrContextWritePolicy.KEEP_EXISTING &&
                currentState.sabrStreamState.sabrContexts.has(sabrContextUpdate.type)
              ) {
                break
              }

              currentState.sabrStreamState.sabrContexts.set(sabrContextUpdate.type, sabrContextUpdate)

              if (sabrContextUpdate.sendByDefault) {
                currentState.sabrStreamState.activeSabrContextTypes.add(sabrContextUpdate.type)
              }
            }
            break
          }
          case UMPPartId.SABR_CONTEXT_SENDING_POLICY: {
            const sabrContextSendingPolicy = decodePart(data, SabrContextSendingPolicy)
            if (!sabrContextSendingPolicy) break

            for (const startPolicy of sabrContextSendingPolicy.startPolicy) {
              if (!currentState.sabrStreamState.activeSabrContextTypes.has(startPolicy)) {
                currentState.sabrStreamState.activeSabrContextTypes.add(startPolicy)
              }
            }

            for (const stopPolicy of sabrContextSendingPolicy.stopPolicy) {
              if (currentState.sabrStreamState.activeSabrContextTypes.has(stopPolicy)) {
                currentState.sabrStreamState.activeSabrContextTypes.delete(stopPolicy)
              }
            }

            for (const discardPolicy of sabrContextSendingPolicy.discardPolicy) {
              if (currentState.sabrStreamState.sabrContexts.has(discardPolicy)) {
                currentState.sabrStreamState.sabrContexts.delete(discardPolicy)
              }
            }
            break
          }
          case UMPPartId.RELOAD_PLAYER_RESPONSE: {
            const reloadPlaybackContext = decodePart(data, ReloadPlaybackContext)
            if (!reloadPlaybackContext) break

            logDebugMessage('RELOAD_PLAYER_RESPONSE', 'RELOAD_PLAYER_RESPONSE')
            // Whole video cannot be played
            // The token is what YouTube's own client hands back in its next /player request; we
            // never send it, so whether one arrives is worth knowing (its value is not).
            const reloadToken = reloadPlaybackContext.reloadPlaybackParams?.token
            requestPlayerReload(currentState, operationInputs, 'server',
              `Reload token: ${reloadToken ? `${reloadToken.length} chars` : '(none)'}`)
            break
          }
          default: {
            break
          }
        }
      }
    })

    const sabrURL = new URL(currentState.sabrStreamState.sabrUrl)
    sabrURL.searchParams.set('rn', String(currentState.sabrStreamState.requestNumber++))
    response = await fetch(sabrURL.toString(), currentState.requestInit)

    operationInputs.headersReceived({})

    const reader = response.body.getReader()
    let readObj = await reader.read()

    while (!readObj.done && !currentState.abortStatus.finished) {
      if (!response.ok && failureBodyChunks.length < 8) {
        failureBodyChunks.push(readObj.value)
      }

      await umpReader.feed(readObj.value)

      if (!currentState.abortStatus.finished) {
        readObj = await reader.read()
      }
    }
  } catch (error) {
    if (currentState.abortStatus.cancelled) {
      throw createRecoverableNetworkError(ShakaError.Code.OPERATION_ABORTED, operationInputs.uri, operationInputs.requestType)
    } else if (currentState.abortStatus.timedOut) {
      throw createRecoverableNetworkError(ShakaError.Code.TIMEOUT, operationInputs.uri, operationInputs.requestType)
    } else if (!currentState.abortStatus.finished) {
      throw createRecoverableNetworkError(ShakaError.Code.HTTP_ERROR, operationInputs.uri, error, operationInputs.requestType)
    }
  }

  if (currentState.abortStatus.cancelled) {
    throw createRecoverableNetworkError(ShakaError.Code.OPERATION_ABORTED, operationInputs.uri, operationInputs.requestType)
  } else if (currentState.abortStatus.timedOut) {
    throw createRecoverableNetworkError(ShakaError.Code.TIMEOUT, operationInputs.uri, operationInputs.requestType)
  }

  if (responseDataChunks.length > 0 && segmentComplete) {
    const data = /** @__NOINLINE__ */ concatenateChunks(responseDataChunks)

    recordDeliveredSegment(operationInputs, currentState, matchedMediaHeader, data.byteLength)

    if (operationInputs.isInit) {
      currentState.initDataCache.set(operationInputs.formatIdString, data)
    }

    /** @type {shaka.extern.Response} */
    return {
      uri: operationInputs.uri,
      originalUri: operationInputs.uri,
      data,
      status: response.status,
      headers: {},
      fromCache: false,
      originalRequest: operationInputs.request,
    }
  } else if (shouldRetry) {
    if (shouldRetryDueToNextRequestPolicy) {
      // Only count on actual retry to avoid counting false positive (when segmentComplete
      currentState.cumulativeRetryDueToNextRequestPolicy += 1
    }

    if (shouldRetryDueToRedirect) {
      currentState.cumulativeRedirects += 1

      if (currentState.cumulativeRedirects > MAX_SABR_REDIRECTS) {
        diagError('playback',
          'SABR redirect loop\n' +
          `URI: ${operationInputs.uri}\n` +
          `Redirects followed: ${currentState.cumulativeRedirects - 1}\n` +
          `Current host: ${new URL(currentState.sabrStreamState.sabrUrl).host}`
        )

        // Recoverable on purpose: shaka-player may still get the segment on its own retry, and
        // if it cannot, Watch's format cycle falls back to the legacy URLs, which are plain
        // googlevideo requests and owe SABR nothing.
        throw createRecoverableNetworkError(
          ShakaError.Code.HTTP_ERROR,
          operationInputs.uri,
          new Error(`Too many SABR redirects (${currentState.cumulativeRedirects - 1} followed)`),
          operationInputs.requestType,
        )
      }
    }

    const { sabrContexts, unsentSabrContexts } = prepareSabrContexts(currentState.sabrStreamState)

    // a token minted since this request was built goes out with the retry
    currentState.abrRequest.streamerContext.poToken = currentState.sabrStreamState.poToken
    currentState.sentPoTokenGeneration = currentState.sabrStreamState.poTokenGeneration

    currentState.abrRequest.streamerContext.sabrContexts = sabrContexts
    currentState.abrRequest.streamerContext.unsentSabrContexts = unsentSabrContexts

    let body

    try {
      body = VideoPlaybackAbrRequest.encode(currentState.abrRequest).finish()
    } catch (error) {
      console.error('Invalid VideoPlaybackAbrRequest data', currentState.abrRequest)
      throw error
    }

    currentState.requestInit = {
      body,
      method: 'POST',
      headers: {
        'content-type': 'application/x-protobuf',
        'accept-encoding': 'identity',
        accept: 'application/vnd.yt-ump',
      },
      signal: currentState.abortController.signal,
    }
    currentState.abortStatus.timedOut = false

    currentState.abortStatus.finished = false
    return doRequest(operationInputs, currentState)
  } else if (invalidPoToken) {
    throw new ShakaError(
      ShakaError.Severity.CRITICAL,
      ShakaError.Category.NETWORK,
      ShakaError.Code.HTTP_ERROR,
      operationInputs.uri,
      new Error('Invalid PO token'),
      operationInputs.requestType,
    )
  } else if (error) {
    throw createRecoverableNetworkError(
      ShakaError.Code.HTTP_ERROR,
      operationInputs.uri,
      new Error(error),
      operationInputs.requestType,
    )
  } else if (responseDataChunks.length > 0 && !segmentComplete) {
    throw createRecoverableNetworkError(
      ShakaError.Code.HTTP_ERROR,
      operationInputs.uri,
      new Error('Incomplete segment, missing MEDIA_END part'),
      operationInputs.requestType,
    )
  } else if (response.status === 200) {
    throw createRecoverableNetworkError(
      ShakaError.Code.HTTP_ERROR,
      operationInputs.uri,
      new Error('Empty response, this should not happen'),
      operationInputs.requestType,
    )
  } else {
    logRefusedSabrResponse(response, operationInputs, currentState, failureBodyChunks)

    const severity = response.status === 401 || response.status === 403
      ? ShakaError.Severity.CRITICAL
      : ShakaError.Severity.RECOVERABLE

    throw new ShakaError(
      severity,
      ShakaError.Category.NETWORK,
      ShakaError.Code.BAD_HTTP_STATUS,
      operationInputs.uri,
      response.status,
      '',
      {},
      operationInputs.requestType,
      operationInputs.uri,
    )
  }
}

/**
 * @param {import('../../views/Watch/Watch').SabrData} sabrData
 * @param {() => shaka.Player} getPlayer
 * @param {() => shaka.extern.Manifest} getManifest
 * @param {import('vue').ComputedRef<number>} playerWidth
 * @param {import('vue').ComputedRef<number>} playerHeight
 * @return SabrStream
 */
export function setupSabrScheme(sabrData, getPlayer, getManifest, playerWidth, playerHeight) {
  const eventEmitter = new EventEmitterLike()

  /**
   * Caches the init data until the video ends
   * that way changing qualities and between audio and DASH
   * doesn't have to fetch the init data and segment index again
   * @type {Map<string, Uint8Array>}
   */
  const initDataCache = new Map()

  const videoPlaybackUstreamerConfig = base64ToU8(sabrData.ustreamerConfig)
  const clientInfo = deepCopy(sabrData.clientInfo)

  /** @type {SabrStreamState} */
  const sabrStreamState = {
    sabrUrl: sabrData.url,
    activeSabrContextTypes: new Set(),
    sabrContexts: new Map(),
    nextRequestPolicy: undefined,
    playerReloadRequested: false,
    requestNumber: 0,
    createdAt: Date.now(),
    poToken: base64ToU8(sabrData.poToken),
    poTokenGeneration: 0,
    poTokenRefreshing: false,
    poTokenRefreshes: 0,
    refreshPoToken: sabrData.refreshPoToken,
    poTokenBase64: undefined,
    onPoTokenAccepted: sabrData.onPoTokenAccepted,
  }

  shaka.net.NetworkingEngine.registerScheme('sabr', (uri, request, requestType, _progressUpdated, headersReceived, _config) => {
    // lazily fetch it as the variable is only set after setupSabrScheme is called
    // but it will definitely exist when we receive a request here.
    const player = getPlayer()
    if (player == null) {
      // This is true during reload, returning a promise to suppress error
      return new AbortableOperation(Promise.resolve())
    }
    const isAudioOnly = player.isAudioOnly()

    const url = new URL(request.uris[0])

    const isInit = url.searchParams.has('init')
    const formatIdString = url.searchParams.get('formatId')

    if (isInit && initDataCache.has(formatIdString)) {
      return /** @__NOINLINE__ */ createCacheResponse(uri, request, initDataCache.get(formatIdString))
    }

    const variantTracks = player.getVariantTracks()
    const activeVariant = variantTracks.find(track => track.active)

    const streamIsAudio = url.pathname === 'audio'
    const streamIsVideo = url.pathname === 'video'

    let audioFormatId
    let videoFormatId

    if (streamIsAudio) {
      audioFormatId = formatIdFromString(formatIdString)

      if (isAudioOnly) {
        // We need to specify a video format even for audio only otherwise we get an error response
        videoFormatId = formatIdFromString(url.searchParams.get('videoFormatId'))
      } else {
        videoFormatId = formatIdFromString((activeVariant ?? variantTracks[0]).originalVideoId)
      }
    } else if (streamIsVideo) {
      videoFormatId = formatIdFromString(formatIdString)

      // for the first fetching of the initial data there won't be an active variant
      // (shaka-player only sets it to active after it has fetched the init/segment data)
      if (activeVariant) {
        audioFormatId = formatIdFromString(activeVariant.originalAudioId)
      } else {
        let candidates = variantTracks.filter((track) => track.audioRoles.includes('main'))

        // YouTube Movie trailers can occasionally only have one single audio stream that can be marked as dubbed
        if (candidates.length === 0) {
          candidates = variantTracks
        }

        const probableAudioFormat = candidates.reduce((previous, current) => {
          return current.audioBandwidth >= previous.audioBandwidth ? current : previous
        }, candidates[0])

        audioFormatId = formatIdFromString(probableAudioFormat.originalAudioId)
      }
    }

    /** @type {import('googlevideo/protos').BufferedRange[]} */
    const bufferedRanges = []

    if (!isInit && activeVariant) {
      /** @__NOINLINE__ */ fillBufferedRanges(player, getManifest(), isAudioOnly, streamIsVideo, streamIsAudio, bufferedRanges, activeVariant)
    }

    let playerTimeMs = '0'

    if (url.searchParams.has('startTimeMs')) {
      playerTimeMs = url.searchParams.get('startTimeMs')
    }

    const drcEnabled = url.searchParams.has('drc') || !!(activeVariant && activeVariant.audioRoles.includes('drc'))
    const enableVoiceBoost = url.searchParams.has('vb') || !!(activeVariant && activeVariant.audioRoles.includes('vb'))

    const resolution = streamIsVideo ? parseInt(url.searchParams.get('resolution')) : undefined

    const { sabrContexts, unsentSabrContexts } = prepareSabrContexts(sabrStreamState)

    /** @type {VideoPlaybackAbrRequest} */
    const requestData = {
      clientAbrState: {
        bandwidthEstimate: String(Math.round(player.getStats().estimatedBandwidth)),
        timeSinceLastManualFormatSelectionMs: streamIsVideo ? '0' : undefined,
        stickyResolution: resolution,
        lastManualSelectedResolution: resolution,
        playbackRate: player.getPlaybackRate(),
        enabledTrackTypesBitfield: streamIsAudio ? 1 : 0,
        drcEnabled,
        enableVoiceBoost,
        playerTimeMs,
        clientViewportWidth: playerWidth.value,
        clientViewportHeight: playerHeight.value,
        clientViewportIsFlexible: false
      },
      selectedAudioFormatIds: [audioFormatId],
      selectedVideoFormatIds: [videoFormatId],
      selectedCaptionFormatIds: [],
      initializationFormatIds: isInit ? [] : [audioFormatId, videoFormatId],
      bufferedRanges,
      streamerContext: {
        poToken: sabrStreamState.poToken,
        clientInfo,
        sabrContexts,
        unsentSabrContexts,
        playbackCookie: sabrStreamState.nextRequestPolicy?.playbackCookie,
      },
      ssapPlaybackInfos: [],
      field1000: [],
      videoPlaybackUstreamerConfig,
      partialSegments: [],
    }

    let body

    try {
      body = VideoPlaybackAbrRequest.encode(requestData).finish()
    } catch (error) {
      console.error('Invalid VideoPlaybackAbrRequest data', requestData)
      throw error
    }

    const sequenceNumber = parseInt(url.searchParams.get('sq'))

    /**
     * Stores whatever state that should be updated across the whole "session"
     * @type {OperationInputs}
     */
    const opInputs = {
      uri,
      request,
      requestType,
      headersReceived,

      formatIdString,
      isInit,
      sequenceNumber,
    }

    const abortController = new AbortController()

    /** @type {RequestInit} */
    const init = {
      body,
      method: 'POST',
      headers: {
        'content-type': 'application/x-protobuf',
        'accept-encoding': 'identity',
        accept: 'application/vnd.yt-ump',
      },
      signal: abortController.signal,
    }

    /**
     * Stores whatever state that should be updated across the whole "session"
     * @type {AbortStatus}
     */
    const abortStatus = {
      cancelled: false,
      timedOut: false,
      finished: false,
    }

    const timeoutMs = request.retryParameters.timeout
    let timeoutController = null
    if (timeoutMs) {
      timeoutController = createTimeoutController(() => {
        abortStatus.timedOut = true
        abortController.abort()
      }, timeoutMs)
    }

    /**
     * Stores whatever state that should be updated across the whole "session"
     * @type {CurrentState}
     */
    const currentState = {
      initDataCache,
      abrRequest: requestData,
      requestInit: init,
      abortStatus: abortStatus,
      abortController,
      sabrStreamState,
      timeoutController,
      eventEmitter,
      cumulativeBackOffTimeMs: 0,
      cumulativeBackOffRequested: 0,
      cumulativeRetryDueToNextRequestPolicy: 0,
      cumulativeRedirects: 0,
      partTally: new Map(),
      foreignMediaHeaders: [],
      getPlayer,
      sentPoTokenGeneration: sabrStreamState.poTokenGeneration,
    }

    const pendingRequest = doRequest(opInputs, currentState)

    const op = new AbortableOperation(pendingRequest, () => {
      abortStatus.cancelled = true
      abortController.abort()
      return Promise.resolve()
    })

    if (timeoutController) {
      op.finally(() => {
        timeoutController.clearTimeout()
      })
    }

    return op
  })

  const cleanup = () => {
    shaka.net.NetworkingEngine.unregisterScheme('sabr')
    initDataCache.clear()
  }

  return {
    onBackoffRequested(callback) {
      eventEmitter.on('backoff-requested', callback)
    },
    onReloadOnce(callback) {
      eventEmitter.once('reload', callback)
    },
    cleanup,
  }
}
