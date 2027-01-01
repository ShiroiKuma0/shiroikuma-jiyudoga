// The one file dialog (black-yellow-theme, "File dialog — one for every disk operation"): every
// place of the Android app that saves, opens or chooses a directory asks through this file.
// SkuiFileDialog.vue draws the panel, Kotlin's FileDialogInterface (`AndroidFiles`) reads the
// disk. It works on real paths, which takes the access to all files; where that is missing,
// Android's own picker is asked instead, so that the action never fails.
//
// The answers are addresses as the picker's are — `file:` ones from the dialog, `content:` ones
// from the picker — and everything that reads or writes takes both (helpers/SafPaths.kt).

import android from 'android'
import { shallowRef } from 'vue'

import { awaitAsyncResult } from './jsinterface'

export const USER_CANCELED = 'USER_CANCELED'

/**
 * @typedef {object} FileRequest
 * @property {'directory' | 'open' | 'save'} form
 * @property {string} purpose the line under the title
 * @property {string} [start] the path to begin in; where the dialog was used last otherwise
 * @property {string[] | null} [endings] which files can be opened, by their ending; null is every file
 * @property {string} [name] the name a file is saved under, as suggested
 * @property {(path: string | null) => void} finish null when it was cancelled
 */

/** What is being asked now; the dialog is on the screen while this is not null. */
export const fileRequest = shallowRef(null)

export const files = () => window.AndroidFiles

/**
 * @param {Omit<FileRequest, 'finish'>} request
 * @returns {Promise<string | null>} a path
 */
function ask(request) {
  // one at a time: a second question answers the first with "cancelled"
  fileRequest.value?.finish(null)

  return new Promise((resolve) => {
    fileRequest.value = {
      ...request,
      finish: (path) => {
        fileRequest.value = null
        resolve(path)
      }
    }
  })
}

/**
 * @param {string} purpose what the directory is for
 * @param {string} [start] a path, or the address chosen before
 * @returns {Promise<string>} the directory's address, or `USER_CANCELED`
 */
export async function askDirectory(purpose, start = '') {
  if (!files().isAvailable()) {
    return await awaitAsyncResult(android.requestDirectoryAccessDialog())
  }

  const path = await ask({
    form: 'directory',
    purpose,
    start: start.includes(':') ? files().pathOf(start) : start
  })
  return path === null ? USER_CANCELED : files().addressOf(path)
}

/**
 * @param {string} purpose which file is asked for
 * @param {string[] | null} endings without the dot; null for every file
 * @param {string[]} mimeTypes what Android's picker is asked for in its place
 * @returns {Promise<{ uri: string, fileName: string } | null>} null when cancelled
 */
export async function askOpenFile(purpose, endings, mimeTypes) {
  if (!files().isAvailable()) {
    const response = await awaitAsyncResult(android.requestOpenDialog(mimeTypes.join(',')))
    return response === USER_CANCELED ? null : JSON.parse(response)
  }

  const path = await ask({ form: 'open', purpose, endings })
  return path === null ? null : { uri: files().addressOf(path), fileName: path.slice(path.lastIndexOf('/') + 1) }
}

/**
 * @param {string} purpose what is saved
 * @param {string} name the suggested name
 * @param {string} mimeType
 * @returns {Promise<{ uri: string } | null>} null when cancelled
 */
export async function askSaveFile(purpose, name, mimeType) {
  if (!files().isAvailable()) {
    const response = await awaitAsyncResult(android.requestSaveDialog(name, mimeType))
    return response === USER_CANCELED ? null : JSON.parse(response)
  }

  const path = await ask({ form: 'save', purpose, name })
  return path === null ? null : { uri: files().addressOf(path) }
}
