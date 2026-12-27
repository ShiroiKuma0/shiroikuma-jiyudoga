<template>
  <!-- in .app, not in the watch page: a fixed box inside the page is sized by the page -->
  <Teleport to=".app">
    <div
      class="skuiDownloadOverlay"
      role="alertdialog"
      aria-modal="true"
    >
      <div class="skuiDownloadBox">
        <h3 class="skuiDownloadTitle">
          {{ title }}
        </h3>

        <p class="skuiDownloadBody">
          {{ body }}
        </p>

        <div
          v-if="!isFinished"
          class="skuiDownloadTrack"
        >
          <!-- nothing measurable yet: a bar that moves by itself says the dialog is alive -->
          <div
            v-if="isWaiting"
            class="skuiDownloadBar skuiDownloadBarWaiting"
          />
          <div
            v-else
            class="skuiDownloadBar"
            :style="{ inlineSize: `${Math.round(fraction * 100)}%` }"
          />
        </div>

        <div class="skuiDownloadActions">
          <button
            class="skuiPill"
            type="button"
            @click="dismiss"
          >
            {{ isFinished ? t('SKUI.Download.OK') : t('SKUI.Download.Cancel') }}
          </button>
          <button
            v-if="stage === 'failed' && canRetryThroughInvidious"
            class="skuiPill skuiPillPrimary"
            type="button"
            @click="emit('retry-through-invidious')"
          >
            {{ t('SKUI.Download.Fetch Through Invidious') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  /** the failure was Invidious being off: offer this one download through it */
  canRetryThroughInvidious: {
    type: Boolean,
    default: false
  },
  /** @type {'downloading' | 'muxing' | 'writing' | 'done' | 'failed'} */
  stage: {
    type: String,
    required: true
  },
  fraction: {
    type: Number,
    default: 0
  },
  received: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },
  /** @type {'' | 'subtitles' | 'stream' | 'direct' | 'invidious'} what the download is waiting for */
  step: {
    type: String,
    default: ''
  },
  fileName: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['cancel', 'close', 'retry-through-invidious'])

const { t } = useI18n()

// once it is over the only action left is dismissing the outcome; while it runs
// the same button aborts
const isFinished = computed(() => props.stage === 'done' || props.stage === 'failed')

// before the first byte, and while the size is unknown, there is no fraction to draw
const isWaiting = computed(() => props.stage === 'downloading' && !(props.fraction > 0))

function dismiss() {
  if (isFinished.value) {
    emit('close')
  } else {
    emit('cancel')
  }
}

/**
 * @param {number} bytes
 */
function formatBytes(bytes) {
  if (!(bytes > 0)) { return '—' }

  const units = ['B', 'KiB', 'MiB', 'GiB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }

  return `${value >= 100 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`
}

const title = computed(() => {
  switch (props.stage) {
    case 'done': return t('SKUI.Download.Finished')
    case 'failed': return t('SKUI.Download.Failed')
    default: return t('SKUI.Download.Downloading')
  }
})

const body = computed(() => {
  switch (props.stage) {
    case 'done':
      // a note such as a subtitle track that could not be fetched rides below the name
      return props.message === '' ? props.fileName : `${props.fileName}\n\n${props.message}`
    case 'failed':
      return props.message
    case 'muxing':
      return t('SKUI.Download.Muxing')
    case 'writing':
      return t('SKUI.Download.Writing')
    case 'transcript':
      // the video is saved; Claude is writing the transcript that goes beside it
      return t('SKUI.Transcript.Download Making', { percent: Math.round((props.fraction ?? 0) * 100) })
    default: {
      // nothing received yet: say what is being waited for instead of a bare dash
      if (!(props.received > 0)) {
        switch (props.step) {
          case 'subtitles': return t('SKUI.Download.Step subtitles')
          case 'direct': return t('SKUI.Download.Step direct')
          case 'invidious': return t('SKUI.Download.Step invidious')
          default: return t('SKUI.Download.Step stream')
        }
      }

      const bytes = props.total > 0
        ? `${formatBytes(props.received)} / ${formatBytes(props.total)}`
        : formatBytes(props.received)
      const source = props.step === 'direct'
        ? t('SKUI.Download.Step direct receiving')
        : props.step === 'invidious'
          ? t('SKUI.Download.Step invidious receiving')
          : t('SKUI.Download.Step stream receiving')

      return `${source}\n${bytes}`
    }
  }
})
</script>

<style scoped src="./SkuiDownloadProgress.css" />
