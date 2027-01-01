<!--
  "Access to all files", asked at the start while it is not granted (helpers/android/filesAccess.js).
  Android has no dialog for it: "Grant" opens its page for this app, and back here the question is
  gone either way; without the access Android's own picker is used, until the next start asks again.
-->
<template>
  <Teleport to="body">
    <div
      class="skfd sksh"
      :style="{ '--fd': `${dp}px`, fontFamily, blockSize: '100%', insetBlockStart: 0 }"
      @keydown.stop
      @wheel.stop
      @contextmenu.prevent
    >
      <div
        class="skshPanel skshAccess"
        role="dialog"
        aria-modal="true"
        :aria-label="t('SKUI.Files.Access.Title')"
      >
        <div class="skshTitle">
          <FontAwesomeIcon :icon="['fas', 'folder-open']" />
          {{ t('SKUI.Files.Access.Title') }}
        </div>
        <p class="skshAccessText">
          {{ t('SKUI.Files.Access.Reason') }}
        </p>
        <div class="skshFoot">
          <span class="skshFootEnd">
            <button
              type="button"
              class="skfdPill skshFootPill"
              @click="close"
            >
              {{ t('SKUI.Files.Access.Not now') }}
            </button>
            <button
              type="button"
              class="skfdPill skshFootPill skfdMain"
              @click="grant"
            >
              {{ t('SKUI.Files.Access.Grant') }}
            </button>
          </span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import android from 'android'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { filesAccessAsked } from '../../helpers/android/filesAccess'
import { share } from '../../helpers/android/shareDialog'

const { t } = useI18n()

// the app's font is set on .app, and the dialog stands outside it
const fontFamily = getComputedStyle(document.querySelector('.app')).fontFamily

const dp = ref(1)

function measure() {
  const widthDp = share().widthDp()
  dp.value = widthDp > 0 ? window.innerWidth / widthDp : 1
}

function close() {
  filesAccessAsked.value = false
}

/** Android's page was opened from here */
let sent = false

function grant() {
  sent = true
  android.requestAllFilesAccess()
}

function onResume() {
  if (sent || !android.needsAllFilesAccess()) close()
}

function onExitPrompt(event) {
  event.stopImmediatePropagation()
  close()
}

/** @param {KeyboardEvent} event */
function onEscape(event) {
  if (event.key !== 'Escape' || event.isComposing) return
  event.preventDefault()
  event.stopImmediatePropagation()
  close()
}

onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
  window.addEventListener('app-resume', onResume)
  window.addEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.addEventListener('keydown', onEscape, { capture: true })
  document.activeElement?.blur()
  android.enterPromptMode()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  window.removeEventListener('app-resume', onResume)
  window.removeEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.removeEventListener('keydown', onEscape, { capture: true })
  android.exitPromptMode()
})
</script>

<style src="../SkuiFileDialog/SkuiFileDialog.scss" lang="scss" />
<style src="./SkuiShareDialog.scss" lang="scss" />
