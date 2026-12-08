/**
 * @param {string} filePath
 * @param {string} newFileType
 * @returns {string}
 */
export function replaceFileType(filePath, newFileType) {
  return `${filePath.slice(0, filePath.lastIndexOf('.'))}.${newFileType}`
}

/**
 * @typedef ContentResultsInfo
 * @property {string} trimmedContent the original content, trimmed of whitespace
 * @property {boolean} startsLikeJson whether file content appears to be json-like
 * @property {boolean} startsLikeXml whether file content appears to be xml
 * @property {string} fileType the portion of the file path after the last dot
 * @property {boolean} reportsOpml whether or not the file type is 'opml'
 */

/**
 * @typedef ContentResults
 * @property {'db'|'opml'|string} type the determined real file type
 * @property {ContentResultsInfo} info the information which lead to this conclusion
 */

/**
 * detects the real file type of an `octet-stream` mime-typed file in android
 * @param {string} content
 * @param {string} filePath
 * @returns {ContentResults}
 */
export function detectAmbiguousContent(content, filePath) {
  const trimmedContent = content.trim()
  const startsLikeJson = trimmedContent[0] === '{'
  const startsLikeXml = trimmedContent[0] === '<'
  const fileType = filePath.slice(filePath.lastIndexOf('.'), filePath.length)
  const reportsOpml = fileType.endsWith('opml')
  const type = startsLikeJson && reportsOpml
    ? 'db'
    : startsLikeXml && reportsOpml
      ? 'opml'
      : fileType
  return {
    type,
    info: {
      trimmedContent,
      startsLikeJson,
      startsLikeXml,
      fileType,
      reportsOpml
    }
  }
}

/**
 *
 * @param {string} content
 * @param {string} filePath
 * @returns
 */
export function handleAmbigiousContent(content, filePath) {
  const { type, info } = detectAmbiguousContent(content, filePath)
  if (info.fileType !== type) {
    filePath = replaceFileType(filePath, type)
  }
  return filePath
}

export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function isColourDark(colour) {
  if (colour.length < 7) {
    const char = colour.substring(1, 2)
    colour = `${colour.substring(0, 1)}${char}${char}${char}${char}${char}${char}`
  }
  const diffFromWhite = Math.abs(parseInt('FFFFFF', 16) - parseInt(colour.substring(1, colour.length), 16))
  const diffFromBlack = Math.abs(parseInt('000000', 16) - parseInt(colour.substring(1, colour.length), 16))
  return diffFromBlack > diffFromWhite
}

export function reverseObject(object) {
  return Object.fromEntries(
    Object.entries(object)
      .map(([key, value]) => {
        return [value, key]
      })
  )
}

// Split a fork versionName — `<FORK_VERSION>[+<pin>][+<pin>]+<NNN>`, e.g.
// `0.26.0.1+2026-12-07.23-51.g8d875cb3+2026-11-15.13-31.gdb559aa7+013` — into what ORDERS
// builds: FORK_VERSION, the time of each upstream-base pin (FreeTube first, FreeTubeAndroid
// second) and the build counter.
//
// The counter restarts at +000 on every new base — a new FORK_VERSION or either pin moving
// (白い熊, 2026-12-08) — so it only orders builds on ONE base; across bases the pins' times do.
// Each pin is the merge-base with that upstream, so its committer time only moves forward.
// Pins are compared only where BOTH sides carry one in the present shape (`+<yyyy-MM-dd>.<HH-MM>.g`,
// UTC since 2026-08-12): older tags joined pins with dots or had no time, a degraded pin is a
// bare `g<sha>`, and the switch to UTC once moved a pin date backwards — none of those may decide.
function forkVersionOrder(version) {
  const raw = `${version}`.trim().replace(/^v/, '')
  const pins = [...raw.matchAll(/\+(\d{4})-(\d{2})-(\d{2})\.(\d{2})-(\d{2})\.g[0-9a-f]{7,}/g)]
    .map(([, y, mo, d, h, mi]) => Date.UTC(+y, +mo - 1, +d, +h, +mi))
  // Cut every pin out before reading FORK_VERSION and the counter — a dot-joined pin's YEAR
  // would otherwise read as a fourth version component.
  const text = raw
    .replaceAll(/[.+](?:\d{4}-\d{2}-\d{2}(?:\.\d{2}-\d{2})?\.)?g[0-9a-f]{7,}/g, '')
  const base = /^\d+(?:\.\d+)*/.exec(text)
  const counter = /\+(\d+)$/.exec(text)
  return {
    version: base ? base[0].split('.').map(Number) : [],
    pins,
    counter: counter ? parseInt(counter[1], 10) : 0
  }
}

/**
 * Whether fork version A is newer than B: FORK_VERSION, then the FreeTube pin's time, then the
 * FreeTubeAndroid pin's time, then the build counter (白い熊, 2026-12-08).
 * @param {string} versionA
 * @param {string} versionB
 * @returns {boolean}
 */
export function versionNumberGt(versionA, versionB) {
  const a = forkVersionOrder(versionA)
  const b = forkVersionOrder(versionB)
  // missing segments count as 0, so `0.24.1.1` does not beat `0.25.1` by having more of them
  const length = Math.max(a.version.length, b.version.length)
  for (let i = 0; i < length; i++) {
    const segmentA = a.version[i] ?? 0
    const segmentB = b.version[i] ?? 0
    if (segmentA !== segmentB) { return segmentA > segmentB }
  }
  for (let i = 0; i < Math.min(a.pins.length, b.pins.length); i++) {
    if (a.pins[i] !== b.pins[i]) { return a.pins[i] > b.pins[i] }
  }
  return a.counter > b.counter
}
