<template>
  <!-- in .app, not in the watch page: a fixed box inside the page is sized by the page -->
  <Teleport to=".app">
    <div
      class="skuiDownloadOverlay"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      @click.self="emit('cancel')"
      @keydown.esc="emit('cancel')"
    >
      <div class="skuiDownloadBox">
        <h3 class="skuiDownloadTitle">
          {{ t('SKUI.Download.Options Title') }}
        </h3>

        <div class="skuiOptionsScroll">
          <section
            v-if="qualities.length > 0"
            class="skuiOptionsGroup"
          >
            <h4 class="skuiOptionsHeading">
              {{ t('SKUI.Download.Quality Heading') }}
            </h4>
            <label
              v-for="quality in qualities"
              :key="quality.key"
              class="skuiCheck"
            >
              <input
                v-model="maxHeight"
                type="radio"
                name="skuiDownloadQuality"
                :value="quality.value"
              >
              <span>{{ quality.label }}</span>
            </label>
          </section>

          <section
            v-if="!audioOnly"
            class="skuiOptionsGroup"
          >
            <h4 class="skuiOptionsHeading">
              {{ t('SKUI.Download.Audio Heading') }}
            </h4>
            <p
              v-if="audioTracks.length <= 1"
              class="skuiDownloadBody"
            >
              {{ spokenLanguageLabel }}
            </p>
            <label
              v-for="track in audioTracks.length > 1 ? audioTracks : []"
              :key="track.id"
              class="skuiCheck"
            >
              <input
                v-model="audioTrackId"
                type="radio"
                name="skuiDownloadAudio"
                :value="track.id"
              >
              <span>{{ track.label }}</span>
            </label>
          </section>

          <section
            v-if="!audioOnly"
            class="skuiOptionsGroup"
          >
            <h4 class="skuiOptionsHeading">
              {{ t('SKUI.Download.Subtitles Heading') }}
            </h4>
            <p class="skuiDownloadBody">
              {{ rows.length > 0 ? t('SKUI.Download.Subtitles Body') : t('SKUI.Download.Subtitles None') }}
            </p>
            <label
              v-for="track in rows"
              :key="track.key"
              class="skuiCheck"
            >
              <input
                type="checkbox"
                :checked="selected.has(track.key)"
                @change="toggle(track.key, $event.target.checked)"
              >
              <span>{{ track.label }}</span>
            </label>
          </section>

          <!-- the transcript and summary as a Markdown file beside the video — off by default -->
          <section
            v-if="!audioOnly && transcriptState !== 'none'"
            class="skuiOptionsGroup"
          >
            <h4 class="skuiOptionsHeading">
              {{ t('SKUI.Transcript.Download Heading') }}
            </h4>
            <label class="skuiCheck">
              <input
                v-model="withTranscript"
                type="checkbox"
                :disabled="transcriptState === 'no-key'"
              >
              <span>{{ t('SKUI.Transcript.Download Tick') }}</span>
            </label>
            <p class="skuiDownloadBody">
              {{ transcriptState === 'saved'
                ? t('SKUI.Transcript.Download Saved')
                : transcriptState === 'no-key'
                  ? t('SKUI.Transcript.Download No Key')
                  : t('SKUI.Transcript.Download Will Make') }}
            </p>
          </section>
        </div>

        <div class="skuiDirectoryRow">
          <span class="skuiOptionsHeading">{{ t('SKUI.Download.Directory Heading') }}</span>
          <span
            class="skuiDirectoryPath"
            :class="{ skuiWarn: directoryLabel === null }"
          >
            {{ directoryLabel ?? t('SKUI.Download.No download directory set') }}
          </span>
          <button
            class="skuiPill"
            type="button"
            @click="chooseDirectory"
          >
            {{ t('SKUI.Download.Directory Change') }}
          </button>
        </div>

        <div class="skuiDownloadActions">
          <button
            class="skuiPill"
            type="button"
            @click="emit('cancel')"
          >
            {{ t('SKUI.Download.Cancel') }}
          </button>
          <span class="skuiActionSpacer" />
          <button
            class="skuiPill skuiPillPrimary"
            type="button"
            @click="start"
          >
            {{ t('SKUI.Download.Start') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import android from 'android'

import store from '../store/index'
import { codecFamily, pickSabrAudio } from '../helpers/download-sabr'

const props = defineProps({
  /** @type {import('../helpers/download-subtitles').SubtitleTrackChoice[]} */
  tracks: {
    type: Array,
    default: () => []
  },
  /**
   * the transcript tick: 'saved' (a transcript exists), 'make' (one can be made),
   * 'no-key' (captions, but no API key set), 'none' (no captions — no tick at all)
   */
  transcriptState: {
    type: String,
    default: 'none'
  },
  /** the SABR formats, the adaptive ones and the progressive ones the page holds */
  sabrFormats: {
    type: Array,
    default: () => []
  },
  adaptiveFormats: {
    type: Array,
    default: () => []
  },
  legacyFormats: {
    type: Array,
    default: () => []
  },
  /** the spoken language's code, from the auto-generated captions, where the video has any */
  spokenLanguage: {
    type: String,
    default: ''
  },
  /** a music track is saved as audio alone: only the save directory is left to choose */
  audioOnly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['start', 'cancel'])

const { t, locale } = useI18n()

// ---- quality ----

// every height the video offers, each with the codecs it comes in — the same height in VP9 and
// in H.264 are two different files (the VP9 one is smaller, the H.264 one plays everywhere)
const FAMILY_ORDER = { VP9: 0, 'H.264': 1, AV1: 2, '': 3 }

const qualityEntries = computed(() => {
  if (props.audioOnly) { return [] }

  const entries = new Map()
  for (const format of props.sabrFormats) {
    const height = Number(format.height) || 0
    const family = codecFamily(format.mimeType ?? '')
    if ((format.mimeType ?? '').startsWith('video/') && height > 0 && family !== '') {
      entries.set(`${height}:${family}`, { key: `${height}:${family}`, height, family })
    }
  }

  // no SABR list (the direct sources): heights only, without a codec to name
  if (entries.size === 0) {
    for (const format of [...props.adaptiveFormats, ...props.legacyFormats]) {
      const mimeType = format.mimeType ?? format.type ?? ''
      const height = Number(format.height) || 0
      if (mimeType.startsWith('video/') && height > 0) {
        entries.set(`${height}:`, { key: `${height}:`, height, family: '' })
      }
    }
  }

  return [...entries.values()].sort((a, b) => b.height - a.height || FAMILY_ORDER[a.family] - FAMILY_ORDER[b.family])
})

const entryLabel = (entry) => entry.family === '' ? `${entry.height}p` : `${entry.height}p · ${entry.family}`

// Maximum first and the default: the download then takes what it always took
const qualities = computed(() => qualityEntries.value.length === 0
  ? []
  : [
      { key: 'max', value: null, label: t('SKUI.Download.Quality Maximum', { height: entryLabel(qualityEntries.value[0]) }) },
      ...qualityEntries.value.slice(1).map((entry) => ({ key: entry.key, value: entry.key, label: entryLabel(entry) }))
    ])

const maxHeight = ref(null)

// ---- audio languages (SABR only: the direct sources carry no track names) ----

const audioTracks = computed(() => {
  if (props.audioOnly) { return [] }

  const seen = new Map()
  for (const format of props.sabrFormats) {
    if (!(format.mimeType ?? '').startsWith('audio/') || format.isDrc || !format.audioTrackId) { continue }
    if (!seen.has(format.audioTrackId)) { seen.set(format.audioTrackId, format) }
  }

  return [...seen.values()].map((format) => {
    const name = format.audioTrackName || format.language || format.audioTrackId
    return {
      id: format.audioTrackId,
      label: format.isOriginal ? t('SKUI.Download.Audio Original', { name }) : name
    }
  })
})

// a video with one audio track names no language of its own: the auto-generated captions do
const spokenLanguageLabel = computed(() => {
  const only = audioTracks.value[0]
  if (only) { return only.label }
  if (props.spokenLanguage === '') { return t('SKUI.Download.Audio Unknown') }

  let name = props.spokenLanguage
  try {
    name = new Intl.DisplayNames([locale.value], { type: 'language' }).of(props.spokenLanguage) ?? name
  } catch {}
  return t('SKUI.Download.Audio Spoken', { name })
})

// what the download would take on its own: the original track
const audioTrackId = ref(pickSabrAudio(props.sabrFormats)?.audioTrackId ?? null)

// ---- subtitles ----

/**
 * Stable across videos, so last time's ticks can be offered again: the same
 * language means the same choice, kept apart by where the track came from.
 * @param {import('../helpers/download-subtitles').SubtitleTrackChoice} track
 */
function trackKey(track) {
  if (track.isAutotranslated) { return `t:${track.language}` }
  // Invidious tracks carry no vss_id — only the label gives ASR away
  if (track.id?.startsWith('a.') || (!track.id && /auto-generated/i.test(track.label))) {
    return `a:${track.language}`
  }
  return track.language
}

const rows = computed(() => {
  if (props.audioOnly) { return [] }

  const seen = new Set()
  return props.tracks
    .map((track) => ({ ...track, key: trackKey(track) }))
    .filter((track) => {
      if (seen.has(track.key)) { return false }
      seen.add(track.key)
      return true
    })
})

const remembered = new Set(store.getters.getDownloadSubtitleChoice.split(',').filter((key) => key !== ''))

const selected = ref(new Set(rows.value.filter((track) => remembered.has(track.key)).map((track) => track.key)))

/**
 * @param {string} key
 * @param {boolean} checked
 */
function toggle(key, checked) {
  const next = new Set(selected.value)
  if (checked) {
    next.add(key)
  } else {
    next.delete(key)
  }
  selected.value = next
}

// ---- save directory ----

const directoryLabel = computed(() => {
  if (!process.env.IS_ANDROID) {
    return store.getters.getDownloadDirectoryPath || null
  }

  const tree = store.getters.getDownloadDirectoryTree
  if (!tree) { return null }

  // a device directory resolves to a real path; anything else (cloud providers)
  // has only the tree uri to show
  return android.treeUriToPath(tree) || decodeURIComponent(tree)
})

async function chooseDirectory() {
  if (process.env.IS_ANDROID) {
    const { askDirectory, USER_CANCELED } = await import('../helpers/android/fileDialog')
    const response = await askDirectory(t('SKUI.Files.Purposes.Downloads'), store.getters.getDownloadDirectoryTree)

    if (response === USER_CANCELED) { return }

    store.dispatch('updateDownloadDirectoryTree', response)
  } else {
    // the main process stores the path and tells every window, so the label follows
    await window.ftElectron.chooseDownloadDirectory()
  }
}

const chosen = computed(() => qualityEntries.value.find((entry) => entry.key === maxHeight.value))

// not remembered: every download starts with the tick off (白い熊, 2026-12-27)
const withTranscript = ref(false)

function start() {
  if (rows.value.length > 0) {
    store.dispatch('updateDownloadSubtitleChoice', [...selected.value].join(','))
  }

  emit('start', {
    // emitted in list order, which is the order the tracks land in the file
    subtitleTracks: rows.value
      .filter((track) => selected.value.has(track.key))
      .map(({ key, ...track }) => track),
    ...(chosen.value === undefined
      ? {}
      : { maxHeight: chosen.value.height, videoChoice: chosen.value.family === '' ? undefined : { height: chosen.value.height, family: chosen.value.family } }),
    // only a deliberate change of language: the default stays "whatever the download picks"
    audioTrackId: audioTracks.value.length > 1 ? audioTrackId.value ?? undefined : undefined,
    withTranscript: withTranscript.value && props.transcriptState !== 'no-key' && props.transcriptState !== 'none'
  })
}
</script>

<style scoped src="./SkuiDownloadProgress.css" />
<style scoped>
.skuiOptionsScroll {
  flex: 1 1 auto;
  min-block-size: 0;
  overflow-y: auto;
}

.skuiOptionsGroup {
  margin-block-start: 12px;
}

.skuiOptionsHeading {
  color: var(--primary-color);
  font-size: 0.95em;
  font-weight: 700;
  margin-block: 0 2px;
  margin-inline: 0;
}

.skuiCheck {
  align-items: center;
  color: var(--primary-color);
  cursor: pointer;
  display: flex;
  gap: 0.55em;
  padding-block: 0.28em;
}

.skuiCheck input {
  accent-color: var(--primary-color);
  block-size: 1.05em;
  flex: 0 0 auto;
  inline-size: 1.05em;
  margin: 0;
}

.skuiDirectoryRow {
  align-items: center;
  border-block-start: 1px solid var(--primary-color);
  display: flex;
  flex-wrap: wrap;
  gap: 0.4em 0.8em;
  margin-block-start: 12px;
  padding-block-start: 10px;
}

.skuiDirectoryPath {
  color: var(--primary-color);
  flex: 1 1 10em;
  font-size: 0.9em;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}

.skuiWarn {
  color: var(--skui-warning, #ff5555);
}

.skuiActionSpacer {
  flex: 1 1 auto;
}

.skuiPillPrimary {
  font-weight: 700;
}
</style>
