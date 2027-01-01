import { askOpenFile, askSaveFile } from './fileDialog'
import { readFile } from './storage'

export const MIME_TYPES = {
  db: 'application/octet-stream',
  json: 'application/json',
  csv: 'text/comma-separated-values',
  opml: 'application/octet-stream',
  xml: 'text/xml'
}

/**
 * @typedef SaveDialogResponse
 * @property {boolean} canceled
 * @property {'SUCCESS'|'USER_CANCELED'} type
 * @property {string?} uri
 * @property {string?} name
 * @property {Function?} text
 */

const CANCELED = {
  canceled: true,
  type: 'USER_CANCELED',
  uri: null,
  name: null,
  text: null
}

/**
 * Asks where to save a file, in the one file dialog
 * @param {string} fileName the suggested name
 * @param {string} fileType mime type
 * @param {string} purpose what is saved: the line under the dialog's title
 * @returns {Promise<SaveDialogResponse>} either a uri based on the user's input or a cancelled response
 */
export async function requestSaveDialog(fileName, fileType, purpose) {
  const response = await askSaveFile(purpose, fileName, fileType)
  if (response === null) { return CANCELED }

  return {
    canceled: false,
    type: 'SUCCESS',
    uri: response.uri,
    name: fileName,
    text: null
  }
}

/**
 * Asks for a file to open, in the one file dialog
 * @param {string[] | null} endings which files can be taken, by their ending; null for every file
 * @param {string} purpose which file is asked for: the line under the dialog's title
 * @returns {Promise<SaveDialogResponse>} either a uri based on the user's input or a cancelled response
 */
export async function requestOpenDialog(endings, purpose) {
  const mimeTypes = endings === null
    ? ['*/*']
    : Array.from(new Set(endings.map((type) => MIME_TYPES[type] ?? '*/*')))
  const response = await askOpenFile(purpose, endings, mimeTypes)
  if (response === null) { return CANCELED }

  return {
    canceled: false,
    type: 'SUCCESS',
    uri: response.uri,
    name: response.fileName,
    async text() {
      return await readFile(response.uri)
    }
  }
}
