// What a person made of the share dialog (black-yellow-theme, "Share dialog"), all in ONE setting,
// `skuiShareTargets`, so that a change is one write and the whole of it travels in the export:
//
//   order   the keys of the pills as they were carried; what is not in it follows by its ORIGINAL name
//   links   the direct targets: { app, destination, name, picture }
//   hidden  the keys of the apps taken off the dialog
//   edits   { [key]: { name, icon, image, from, color, frame, text } }, only what differs from the
//           pill by itself; `icon` is a glyph key, `image` a PNG taken `from` an app or a picture
//
// The key of an app is its component, that of a direct target `link:<app>:<destination>`. The
// functions take a state and give a new one; nothing here knows Vue or Android.

/** The glyphs of 書類管理's quick targets: the same keys in every app. */
export const GLYPHS = {
  folder: ['fas', 'folder'],
  move: ['fas', 'file-export'],
  send: ['fas', 'paper-plane'],
  terminal: ['fas', 'terminal'],
  movie: ['fas', 'film'],
  video: ['fas', 'video'],
  image: ['fas', 'image'],
  camera: ['fas', 'camera'],
  audio: ['fas', 'music'],
  book: ['fas', 'book'],
  document: ['fas', 'file-lines'],
  archive: ['fas', 'box-archive'],
  android: ['fab', 'android'],
  download: ['fas', 'download'],
  cloud: ['fas', 'cloud'],
  computer: ['fas', 'laptop'],
  sd: ['fas', 'sd-card'],
  lock: ['fas', 'lock'],
  home: ['fas', 'house'],
  work: ['fas', 'briefcase'],
  star: ['fas', 'star'],
  heart: ['fas', 'heart'],
  bookmark: ['fas', 'bookmark'],
  person: ['fas', 'user'],
  bolt: ['fas', 'bolt'],
}

export const SWATCHES = ['#3399ff', '#ffff00', '#8c8c00', '#ff2222', '#ff8800', '#33dd33', '#00ddee', '#ffffff']

/**
 * @typedef {{ app: string, destination: string, name: string, picture: string }} ShareLink
 * @typedef {{ name?: string, icon?: string, image?: string, from?: 'app' | 'picture', color?: string, frame?: boolean, text?: boolean }} ShareEdit
 * @typedef {{ order: string[], links: ShareLink[], hidden: string[], edits: Record<string, ShareEdit> }} ShareState
 */

const strings = value => Array.isArray(value) ? value.filter(item => typeof item === 'string') : []
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {}
const PNG = 'data:image/png;base64,'
const text = value => typeof value === 'string' ? value : ''

/** @param {string} json @returns {ShareState} */
export function parseShare(json) {
  let given
  try {
    given = plain(JSON.parse(json))
  } catch {
    given = {}
  }

  const edits = {}
  for (const [key, edit] of Object.entries(plain(given.edits))) {
    const kept = cleanEdit(plain(edit))
    if (kept) edits[key] = kept
  }

  return {
    order: strings(given.order),
    links: (Array.isArray(given.links) ? given.links : [])
      .map(plain)
      .filter(link => text(link.app) !== '' && text(link.destination) !== '')
      .map(link => ({
        app: link.app,
        destination: link.destination,
        name: text(link.name),
        picture: text(link.picture).startsWith(PNG) ? link.picture : ''
      })),
    hidden: strings(given.hidden),
    edits
  }
}

/** @param {ShareEdit} edit @returns {ShareEdit | null} only what is set; null for nothing */
export function cleanEdit(edit) {
  const kept = {}
  if (text(edit.name) !== '') kept.name = edit.name
  if (text(edit.image).startsWith(PNG)) {
    kept.image = edit.image
    kept.from = edit.from === 'app' ? 'app' : 'picture'
  } else if (Object.hasOwn(GLYPHS, text(edit.icon))) {
    kept.icon = edit.icon
  }
  if (/^#[\da-f]{6}$/i.test(text(edit.color))) {
    kept.color = edit.color
    // without a colour of its own the two switches have nothing to do
    if (edit.frame === true) kept.frame = true
    if (edit.text === true) kept.text = true
  }
  return Object.keys(kept).length > 0 ? kept : null
}

/** @param {{ app: string, destination: string }} link */
export const linkKey = link => `link:${link.app}:${link.destination}`

/**
 * @template {{ key: string }} T
 * @param {T[]} pills in the order they have by themselves
 * @param {string[]} order
 * @returns {T[]}
 */
export function sortPills(pills, order) {
  const places = new Map(order.map((key, index) => [key, index]))
  const place = pill => places.get(pill.key) ?? Infinity
  // two that were never carried stay as they stood: Infinity - Infinity is no number
  return [...pills].sort((a, b) => place(a) === place(b) ? 0 : place(a) - place(b))
}

/**
 * The pills on the screen were carried to a new order. One that is not shown now (an app that takes
 * other files only) stays behind the one it used to follow.
 * @param {ShareState} state
 * @param {string[]} shown
 */
export function withOrder(state, shown) {
  const visible = new Set(shown)
  const before = []
  const after = new Map()
  let anchor = null

  for (const key of state.order) {
    if (visible.has(key)) {
      anchor = key
    } else if (anchor === null) {
      before.push(key)
    } else {
      after.set(anchor, [...after.get(anchor) ?? [], key])
    }
  }
  return { ...state, order: [...before, ...shown.flatMap(key => [key, ...after.get(key) ?? []])] }
}

const without = (edits, ...keys) => Object.fromEntries(Object.entries(edits).filter(([key]) => !keys.includes(key)))

/** @param {ShareState} state @param {string} key @param {ShareEdit | null} edit */
export function withEdit(state, key, edit) {
  const edits = without(state.edits, key)
  return { ...state, edits: edit ? { ...edits, [key]: edit } : edits }
}

/**
 * Puts a direct target in the place of the one with `oldKey`, or before all others when that is
 * null. Another destination is another key: its place and its edits go along.
 * @param {ShareState} state
 * @param {string | null} oldKey
 * @param {ShareLink} link
 * @param {ShareEdit | null} edit
 * @returns {ShareState | null} null when another pill has the destination already
 */
export function withLink(state, oldKey, link, edit) {
  const key = linkKey(link)
  if (key !== oldKey && state.links.some(other => linkKey(other) === key)) return null

  const at = state.links.findIndex(other => linkKey(other) === oldKey)
  const links = at < 0 ? [...state.links, link] : state.links.with(at, link)

  let order = state.order
  if (oldKey === null) {
    order = [key, ...order.filter(other => other !== key)]
  } else if (oldKey !== key) {
    order = order.filter(other => other !== key).map(other => other === oldKey ? key : other)
  }

  const edits = without(state.edits, key, oldKey)
  return { ...state, links, order, edits: edit ? { ...edits, [key]: edit } : edits }
}

/** @param {ShareState} state @param {string} key */
export function withoutLink(state, key) {
  return {
    ...state,
    links: state.links.filter(link => linkKey(link) !== key),
    order: state.order.filter(other => other !== key),
    edits: without(state.edits, key)
  }
}

/** @param {ShareState} state @param {string} key @param {boolean} hide */
export function withHidden(state, key, hide) {
  const hidden = state.hidden.filter(other => other !== key)
  return { ...state, hidden: hide ? [...hidden, key] : hidden }
}
