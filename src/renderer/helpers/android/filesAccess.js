// The access to all files is asked for at every start by hand (black-yellow-theme, "All files
// access is requested at the start"): once per start, never over a link another app sent, and
// only when no other dialog is open. SkuiFilesAccess.vue draws the question.

import android from 'android'
import { ref } from 'vue'

/** The question is on the screen while this is true. */
export const filesAccessAsked = ref(false)

/** @param {boolean} openedByLink another app started this one to show a video */
export function askFilesAccessAtStart(openedByLink) {
  if (openedByLink || !android.needsAllFilesAccess()) return

  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible' || document.querySelector('[role="dialog"]')) return
    clearInterval(timer)
    filesAccessAsked.value = android.needsAllFilesAccess()
  }, 500)

  // a link that comes in later has the screen for itself
  window.addEventListener('youtube-link', () => {
    clearInterval(timer)
    filesAccessAsked.value = false
  }, { once: true })
}
