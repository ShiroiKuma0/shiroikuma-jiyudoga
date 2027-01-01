// What the file dialog's list needs besides the disk: the order, the words for size and date,
// the icons, and the small pictures of the tiles.

import { files } from '../../helpers/android/fileDialog'
import { awaitAsyncResult } from '../../helpers/android/jsinterface'

/**
 * @typedef {object} FileEntry
 * @property {string} path
 * @property {string} name
 * @property {boolean} dir
 * @property {number} time
 * @property {number} size
 * @property {string} kind SkFileKind of FileDialogInterface.kt
 */

export const LOOKS = [
  { key: 'columns', icon: ['fas', 'table-columns'] },
  { key: 'list', icon: ['fas', 'bars'] },
  { key: 'compact', icon: ['fas', 'align-justify'] },
  { key: 'tiles', icon: ['fas', 'table-cells'] },
  { key: 'large', icon: ['fas', 'table-cells-large'] },
]

export const ORDERS = [
  { key: 'name', icon: ['fas', 'sort-alpha-down'] },
  { key: 'newest', icon: ['fas', 'clock'] },
  { key: 'size', icon: ['fas', 'weight-hanging'] },
  { key: 'kind', icon: ['fas', 'shapes'] },
]

export const KINDS = {
  PICTURES: { icon: ['fas', 'file-image'], tint: 'var(--skui-file-kind-pictures)' },
  VIDEOS: { icon: ['fas', 'file-video'], tint: 'var(--skui-file-kind-videos)' },
  AUDIO: { icon: ['fas', 'file-audio'], tint: 'var(--skui-file-kind-audio)' },
  DOCUMENTS: { icon: ['fas', 'file-lines'], tint: 'var(--skui-file-kind-documents)' },
  ARCHIVES: { icon: ['fas', 'file-zipper'], tint: 'var(--skui-file-kind-archives)' },
  APPS: { icon: ['fab', 'android'], tint: 'var(--skui-file-kind-apps)' },
  DIRECTORIES: { icon: ['fas', 'folder'], tint: 'var(--skui-file-kind-directories)' },
  OTHER: { icon: ['fas', 'file'], tint: 'var(--skui-file-kind-other)' },
}

/** What a name ends in, in small letters: "jpg"; empty where it ends in nothing. */
export function ending(name) {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

/** @param {FileEntry} entry */
export function fileIcon(entry) {
  const end = entry.dir ? '' : ending(entry.name)
  if (end === 'pdf') return ['fas', 'file-pdf']
  if (end === 'ttf' || end === 'otf' || end === 'ttc') return ['fas', 'font']
  return KINDS[entry.kind].icon
}

/** A size in the unit that keeps it short: "1.15 MB". */
export function fileSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return unit === 0 ? `${bytes} B` : `${value.toFixed(2)} ${units[unit]}`
}

/** `yyyy-MM-dd HH:mm` */
export function fileStamp(time) {
  const date = new Date(time)
  const two = value => `${value}`.padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())} ${two(date.getHours())}:${two(date.getMinutes())}`
}

/**
 * Directories first, then in the order asked for.
 * @param {FileEntry[]} entries
 * @param {string} order
 */
export function sortEntries(entries, order) {
  const words = new Map(entries.map(entry => [entry, entry.name.toLowerCase()]))
  const byName = (a, b) => words.get(a) < words.get(b) ? -1 : words.get(a) > words.get(b) ? 1 : 0
  const within = {
    name: () => 0,
    newest: (a, b) => b.time - a.time,
    size: (a, b) => b.size - a.size,
    kind: (a, b) => {
      const [x, y] = [a, b].map(entry => entry.dir ? '' : ending(entry.name))
      return x < y ? -1 : x > y ? 1 : 0
    }
  }[order]

  return entries.slice().sort((a, b) => b.dir - a.dir || within(a, b) || byName(a, b))
}

/** Where the steps of a path begin: the phone's own storage, another volume, or the very top. */
export function rootOf(path) {
  return path.match(/^\/storage\/emulated\/\d+(?=\/|$)/)?.[0] ??
    path.match(/^\/storage\/(?!emulated(?:\/|$))[^/]+/)?.[0] ??
    '/'
}

export function isInternal(root) {
  return root.startsWith('/storage/emulated/')
}

/** The steps below the root down to the path, each with the path it leads to. */
export function stepsOf(path) {
  const root = rootOf(path)
  let at = root === '/' ? '' : root
  return path.slice(root.length).split('/').filter(Boolean).map(name => {
    at += `/${name}`
    return { name, path: at }
  })
}

const PICTURES_KEPT = 300
/** @type {Map<string, Promise<string>>} kept while the app runs, the oldest dropped first */
const pictures = new Map()

/**
 * The small picture of a file for a tile, '' where it has none.
 * @param {FileEntry} entry
 * @returns {Promise<string>}
 */
export function pictureOf(entry) {
  if (!['PICTURES', 'VIDEOS', 'APPS'].includes(entry.kind)) return Promise.resolve('')

  const key = `${entry.path}|${entry.time}|${entry.size}`
  let picture = pictures.get(key)
  if (picture) {
    pictures.delete(key)
  } else {
    picture = awaitAsyncResult(files().picture(entry.path)).catch(() => '')
  }
  pictures.set(key, picture)

  if (pictures.size > PICTURES_KEPT) {
    pictures.delete(pictures.keys().next().value)
  }
  return picture
}
