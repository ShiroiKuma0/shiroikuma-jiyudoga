// The share dialog (black-yellow-theme, "Share dialog — our own, in every app that shares"): every
// share of the Android app goes through this file, never through the system's sheet. Kotlin's
// ShareInterface (`AndroidShare`) holds what is shared and knows the apps; SkuiShareDialog.vue
// draws the pills; helpers/skuiShare.js keeps what a person made of them.

import android from 'android'
import { shallowRef } from 'vue'

import { awaitAsyncResult } from './jsinterface'

/** The dialog is on the screen while this is not null. @type {import('vue').ShallowRef<{ apps: ShareApp[], finish: () => void } | null>} */
export const shareRequest = shallowRef(null)

/** @typedef {{ key: string, name: string, icon: string }} ShareApp an app that takes what is shared */

export const share = () => window.AndroidShare

async function open() {
  const apps = JSON.parse(await awaitAsyncResult(share().targets()))
  shareRequest.value = { apps, finish: () => { shareRequest.value = null } }
}

/** @param {string} fileName @param {string} mimeType @param {string} content @returns {Promise<string>} "" or what went wrong */
export async function shareTextFile(fileName, mimeType, content) {
  const failure = android.shareFile(fileName, mimeType, content)
  if (failure) return failure
  try {
    await open()
    return ''
  } catch (error) {
    return String(error)
  }
}

/** Every file of the Diagnostics. @returns {Promise<boolean>} false when nothing is recorded */
export async function shareDiagnostics() {
  if (!android.diagShare()) return false
  await open()
  return true
}
