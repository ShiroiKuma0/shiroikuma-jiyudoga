<!--
  The watch page's transcript (白い熊, 2026-12-27): the video's captions as an article to
  skim — summary first, then sections of paragraphs. Every sentence plays from where it is
  spoken, every paragraph has a ▶ with its time, and the sentence being spoken is marked.
  Made only on request ("Make transcript"), by Claude, and kept: opening the video again
  costs nothing. "Translate" adds an English (Czech, when the app speaks Czech) version.
-->
<template>
  <div
    class="skuiTranscript"
    :style="{ '--skui-transcript-size': `${fontSize}px`, '--skui-transcript-leading': lineSpacing / 100 }"
  >
    <p
      v-if="!hasCaptions && doc === null"
      class="skuiTranscriptNote"
    >
      {{ t('SKUI.Transcript.No captions') }}
    </p>

    <template v-else-if="doc === null && job === undefined">
      <p class="skuiTranscriptNote">
        {{ t('SKUI.Transcript.Make description') }}
      </p>
      <div class="skuiTranscriptActions">
        <button
          class="skuiTranscriptPill skuiTranscriptPillMain"
          type="button"
          :disabled="!hasKey"
          @click="make"
        >
          <FontAwesomeIcon :icon="['fas', 'file-lines']" />
          {{ t('SKUI.Transcript.Make') }}
        </button>
      </div>
      <p
        v-if="!hasKey"
        class="skuiTranscriptNote skuiTranscriptWarn"
      >
        {{ t('SKUI.Transcript.No key') }}
        <button
          class="skuiTranscriptPill"
          type="button"
          @click="openSettings"
        >
          {{ t('SKUI.Transcript.Open settings') }}
        </button>
      </p>
    </template>

    <!-- a request on its way -->
    <div
      v-if="job !== undefined"
      class="skuiTranscriptBusy"
    >
      <span>{{ busyText }}</span>
      <button
        class="skuiTranscriptPill"
        type="button"
        @click="cancel"
      >
        {{ t('SKUI.Transcript.Cancel') }}
      </button>
    </div>

    <p
      v-if="errorText !== ''"
      class="skuiTranscriptNote skuiTranscriptWarn"
    >
      {{ errorText }}
    </p>

    <template v-if="shown !== null">
      <div class="skuiTranscriptActions">
        <template v-if="translation !== null">
          <button
            class="skuiTranscriptPill"
            :class="{ skuiTranscriptPillMain: !showTranslation }"
            type="button"
            @click="showTranslation = false"
          >
            {{ languageLabel(doc.language) }}
          </button>
          <button
            class="skuiTranscriptPill"
            :class="{ skuiTranscriptPillMain: showTranslation }"
            type="button"
            @click="showTranslation = true"
          >
            {{ languageLabel(translation.language) }}
          </button>
        </template>
        <button
          v-else-if="canTranslate"
          class="skuiTranscriptPill"
          type="button"
          :disabled="job !== undefined || !hasKey"
          @click="translate"
        >
          <FontAwesomeIcon :icon="['fas', 'language']" />
          {{ t('SKUI.Transcript.Translate', { language: languageLabel(target) }) }}
        </button>
      </div>

      <h4 class="skuiTranscriptHeading">
        {{ t('SKUI.Transcript.Summary') }}
      </h4>
      <ul class="skuiTranscriptSummary">
        <li
          v-for="(point, index) in shown.summary"
          :key="index"
        >
          {{ point }}
        </li>
      </ul>

      <section
        v-for="(section, sectionIndex) in shown.sections"
        :key="sectionIndex"
        class="skuiTranscriptSection"
      >
        <h4
          v-if="section.heading"
          class="skuiTranscriptHeading"
        >
          {{ section.heading }}
        </h4>
        <p
          v-for="(paragraph, paragraphIndex) in section.paragraphs"
          :key="paragraphIndex"
          class="skuiTranscriptParagraph"
        >
          <button
            v-if="showTimes"
            class="skuiTranscriptTime"
            type="button"
            :title="t('SKUI.Transcript.Play from', { time: formatTimestamp(paragraph[0].s) })"
            @click="emit('seek', paragraph[0].s)"
          >
            {{ formatTimestamp(paragraph[0].s) }}
          </button>
          <template
            v-for="(sentence, sentenceIndex) in paragraph"
            :key="sentenceIndex"
          >
            <span
              class="skuiTranscriptSentence"
              :class="{ skuiTranscriptActive: activeKey === `${sectionIndex}.${paragraphIndex}.${sentenceIndex}` }"
              role="button"
              tabindex="0"
              @click="emit('seek', sentence.s)"
              @keydown.enter="emit('seek', sentence.s)"
            >{{ sentence.t }}</span>{{ joiner(sentence.t) }}
          </template>
        </p>
      </section>

      <div class="skuiTranscriptFooter">
        <span class="skuiTranscriptNote">
          {{ t('SKUI.Transcript.Made by', { model: doc.model, date: new Date(doc.createdAt).toLocaleDateString(locale) }) }}
        </span>
        <button
          class="skuiTranscriptPill"
          type="button"
          :disabled="job !== undefined || !hasKey || !hasCaptions"
          @click="make"
        >
          {{ t('SKUI.Transcript.Make again') }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

import store from '../../store/index'
import { openUiSettingsTab } from '../../helpers/skuiTabs'
import {
  formatTimestamp,
  loadTranscript,
  makeTranscript,
  needsTranslation,
  transcriptJobs as jobs,
  translateTranscript,
  translationTarget
} from '../../helpers/transcript'

const props = defineProps({
  videoId: { type: String, required: true },
  title: { type: String, default: '' },
  captions: { type: Array, default: () => [] },
  chapters: { type: Array, default: () => [] },
  /** seconds into the video, as the player reports it */
  currentTime: { type: Number, default: 0 }
})

const emit = defineEmits(['seek'])

const { t, locale } = useI18n()

/** @type {import('vue').Ref<import('../../helpers/transcript').TranscriptDoc | null>} */
const doc = ref(null)
const showTranslation = ref(false)
const errorText = ref('')

const fontSize = computed(() => store.getters.getTranscriptFontSize || 20)
const lineSpacing = computed(() => store.getters.getTranscriptLineSpacing || 90)
const showTimes = computed(() => store.getters.getTranscriptShowTimes === true)
const hasKey = computed(() => (store.getters.getTranscriptApiKey ?? '') !== '')
const hasCaptions = computed(() => props.captions.some((track) => !track.isAutotranslated))
const job = computed(() => jobs.get(props.videoId))
const target = computed(() => translationTarget())
const translation = computed(() => doc.value?.translations?.[target.value] ?? null)
const canTranslate = computed(() => doc.value !== null && needsTranslation(doc.value))
const shown = computed(() => (showTranslation.value && translation.value !== null) ? translation.value : doc.value)

async function load() {
  errorText.value = ''
  showTranslation.value = false
  doc.value = await loadTranscript(props.videoId)
}

watch(() => props.videoId, load, { immediate: true })

// a request that finished while the video was away, or in another window
watch(job, (current, previous) => {
  if (current === undefined && previous !== undefined) {
    load()
  }
})

const busyText = computed(() => {
  const current = job.value
  if (current === undefined) { return '' }
  const percent = Math.round(current.fraction * 100)
  if (current.kind === 'translate') { return t('SKUI.Transcript.Translating', { percent }) }
  return current.stage === 'captions' ? t('SKUI.Transcript.Fetching captions') : t('SKUI.Transcript.Writing', { percent })
})

/**
 * @param {any} error
 */
function describeError(error) {
  const known = ['no-key', 'no-captions', 'captions-fetch-failed', 'bad-key', 'no-credit', 'rate-limited', 'network', 'refused', 'too-long', 'bad-answer', 'api']
  if (known.includes(error?.code)) {
    // eslint-disable-next-line @intlify/vue-i18n/no-dynamic-keys
    const text = t(`SKUI.Transcript.Errors.${error.code}`)
    return error.code === 'api' && error.detail ? `${text}\n${error.detail}` : text
  }
  return `${t('SKUI.Transcript.Errors.api')}\n${error?.message ?? error}`
}

/**
 * @param {'make' | 'translate'} kind
 * @param {(job: object) => Promise<any>} run
 */
async function runJob(kind, run) {
  const videoId = props.videoId
  if (jobs.has(videoId)) { return }

  errorText.value = ''
  const entry = reactive({ kind, stage: kind === 'make' ? 'captions' : 'writing', fraction: 0, controller: new AbortController() })
  jobs.set(videoId, entry)

  try {
    const result = await run(entry)
    if (props.videoId === videoId) {
      doc.value = result
      showTranslation.value = kind === 'translate'
    }
  } catch (error) {
    if (error?.code !== 'canceled' && props.videoId === videoId) {
      console.error('transcript failed', error)
      errorText.value = describeError(error)
    }
  } finally {
    jobs.delete(videoId)
  }
}

function make() {
  runJob('make', (entry) => makeTranscript({
    videoId: props.videoId,
    title: props.title,
    captions: props.captions,
    chapters: props.chapters,
    signal: entry.controller.signal,
    onProgress: (stage, fraction) => {
      entry.stage = stage
      entry.fraction = fraction
    }
  }))
}

function translate() {
  const current = doc.value
  if (current === null) { return }
  runJob('translate', (entry) => translateTranscript(current, {
    signal: entry.controller.signal,
    onProgress: (fraction) => { entry.fraction = fraction }
  }))
}

function cancel() {
  job.value?.controller.abort()
}

function openSettings() {
  openUiSettingsTab()
}

/**
 * @param {string} code
 */
function languageLabel(code) {
  try {
    return new Intl.DisplayNames([locale.value], { type: 'language' }).of(code) ?? code
  } catch {
    return code
  }
}

/** no space between sentences in Japanese and Chinese */
function joiner(text) {
  return /[\u3000-\u9fff\uff00-\uffef]$/.test(text) ? '' : ' '
}

/** the sentence being spoken: the last one that has started */
const activeKey = computed(() => {
  const content = shown.value
  if (content === null) { return '' }
  const now = props.currentTime
  let key = ''
  content.sections.forEach((section, sectionIndex) => {
    section.paragraphs.forEach((paragraph, paragraphIndex) => {
      paragraph.forEach((sentence, sentenceIndex) => {
        if (sentence.s <= now + 0.15) {
          key = `${sectionIndex}.${paragraphIndex}.${sentenceIndex}`
        }
      })
    })
  })
  return now > 0 ? key : ''
})
</script>

<style scoped>
/* set like a book (白い熊, 2026-12-27): single-spaced, paragraphs indented, no gaps */

/* the line spacing is the article's; notes, actions and the footer keep their own */
.skuiTranscriptNote,
.skuiTranscriptActions,
.skuiTranscriptBusy,
.skuiTranscriptFooter {
  line-height: 1.3;
}

.skuiTranscript {
  font-size: var(--skui-transcript-size, 20px);
  line-height: var(--skui-transcript-leading, 0.9);

  /* the phone's WebView would otherwise inflate the text of a wide block ("font boosting"),
     which made it larger than set and its lines far apart */
  /* stylelint-disable-next-line property-no-vendor-prefix */
  -webkit-text-size-adjust: none;
  text-size-adjust: none;
  padding-block: 0 0.75em;
  padding-inline: 0.6em;
}

.skuiTranscriptNote {
  color: var(--skui-note, var(--tertiary-text-color));
  font-size: max(0.7em, 14px);
  margin-block: 0.4em;
  white-space: pre-line;
}

.skuiTranscriptWarn {
  color: var(--skui-warning, #ff5555);
}

.skuiTranscriptActions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5em;
  font-size: max(0.7em, 14px);
  margin-block: 0.5em;
}

.skuiTranscriptPill {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  background: none;
  border: 1.25px solid var(--skui-button-frame, var(--primary-color));
  border-radius: 100px;
  color: var(--skui-button-text, var(--primary-color));
  cursor: pointer;
  font: inherit;
  padding-block: 6px;
  padding-inline: 1em;
}

.skuiTranscriptPill:hover,
.skuiTranscriptPill:focus-visible {
  background-color: var(--skui-menu-hover, transparent);
}

.skuiTranscriptPill:disabled {
  cursor: default;
  opacity: 0.38;
}

.skuiTranscriptPillMain {
  border-color: var(--skui-button-main-frame, var(--primary-color));
  border-width: 3px;
  color: var(--skui-button-main-text, var(--primary-color));
  font-weight: 700;
}

.skuiTranscriptBusy {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75em;
  font-size: max(0.7em, 14px);
  margin-block: 0.5em;
}

.skuiTranscriptHeading {
  color: var(--primary-color);
  font-size: 1.1em;
  font-weight: 700;
  margin-block: 0.8em 0.3em;
}

.skuiTranscriptSummary {
  margin-block: 0.2em 0.4em;
  padding-inline-start: 1.2em;
}

.skuiTranscriptSummary li {
  margin-block: 0.15em;
}

.skuiTranscriptParagraph {
  margin-block: 0.3em 0;
  text-indent: 2em;
}

.skuiTranscriptTime {
  background: none;
  border: 1px solid var(--skui-button-frame, var(--primary-color));
  border-radius: 100px;
  color: var(--primary-color);
  cursor: pointer;
  font: inherit;
  font-size: 0.7em;
  margin-inline-end: 0.4em;
  padding-block: 0;
  padding-inline: 0.5em;
  text-indent: 0;
  vertical-align: 0.1em;
  white-space: nowrap;
}

.skuiTranscriptTime::before {
  content: '▶ ';
}

.skuiTranscriptSentence {
  border-radius: 3px;
  cursor: pointer;
}

.skuiTranscriptSentence:hover,
.skuiTranscriptSentence:focus-visible {
  background-color: var(--skui-menu-hover, rgb(255 255 0 / 15%));
  outline: none;
}

.skuiTranscriptActive {
  box-shadow: inset 0 -2px 0 var(--primary-color);
  color: var(--primary-color);
}

.skuiTranscriptFooter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75em;
  justify-content: space-between;
  font-size: max(0.7em, 14px);
  margin-block-start: 1em;
}
</style>
