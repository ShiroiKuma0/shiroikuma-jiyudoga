<!--
  The App language picker (black-yellow-theme, "App language", the dialog of 2026-11-27).
  Top to bottom: the title with the globe; 日本語 then English as two full-width pills that never
  scroll; ONE framed box that scrolls by itself, with "System default" first and every other
  listed language by its own name; one Cancel pill. Choosing applies at once and closes.

  Not an FtPrompt: that one focuses the first `.btn` it finds and would also let the whole card
  scroll, pinned pair included.
-->
<template>
  <Teleport to=".app">
    <div
      class="skuiLangScrim"
      tabindex="-1"
      @click.self="emit('close')"
      @keydown.enter.self="emit('close')"
    >
      <div
        ref="card"
        class="skuiLangCard"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="id"
      >
        <h2
          :id="id"
          class="skuiLangTitle"
        >
          <FontAwesomeIcon
            :icon="['fas', 'globe']"
            class="skuiLangTitleIcon"
          />
          {{ $t('SKUI.Language.Section') }}
        </h2>

        <button
          v-for="entry in rows.pinned"
          :key="entry.locale"
          class="skuiLangRow skuiLangPill"
          :class="{ skuiLangCurrent: entry.locale === current }"
          type="button"
          :lang="entry.locale"
          @click="choose(entry.locale)"
        >
          <span class="skuiLangMark" />
          <img
            class="skuiLangFlag"
            :src="entry.flag"
            alt=""
          >
          <span class="skuiLangText">
            <span class="skuiLangName">{{ entry.name }}</span>
            <span class="skuiLangRegion">{{ entry.region }}</span>
          </span>
          <span class="skuiLangTag">{{ entry.tag }}</span>
        </button>

        <div class="skuiLangBox">
          <button
            class="skuiLangRow"
            :class="{ skuiLangPill: current === 'system', skuiLangCurrent: current === 'system' }"
            type="button"
            @click="choose('system')"
          >
            <span class="skuiLangMark" />
            <FontAwesomeIcon
              :icon="['fas', 'globe']"
              class="skuiLangFlag skuiLangGlobe"
            />
            <span class="skuiLangText">
              <span class="skuiLangName">{{ $t('SKUI.Language.System default') }}</span>
            </span>
          </button>
          <button
            v-for="entry in rows.others"
            :key="entry.locale"
            class="skuiLangRow"
            :class="{ skuiLangPill: entry.locale === current, skuiLangCurrent: entry.locale === current }"
            type="button"
            :lang="entry.locale"
            @click="choose(entry.locale)"
          >
            <span class="skuiLangMark" />
            <img
              v-if="entry.flag"
              class="skuiLangFlag"
              :src="entry.flag"
              alt=""
            >
            <FontAwesomeIcon
              v-else
              :icon="['fas', 'globe']"
              class="skuiLangFlag skuiLangGlobe"
            />
            <span
              class="skuiLangText"
              dir="auto"
            >
              <span class="skuiLangName">{{ entry.name }}</span>
              <span
                v-if="entry.region"
                class="skuiLangRegion"
              >{{ entry.region }}</span>
            </span>
            <span
              class="skuiLangTag"
              dir="ltr"
            >{{ entry.tag }}</span>
          </button>
        </div>

        <div class="skuiLangActions">
          <button
            class="skuiLangCancel"
            type="button"
            @click="emit('close')"
          >
            {{ $t('Cancel') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import android from 'android'

import store from '../../store/index'
import allLocales from '../../../../static/locales/activeLocales.json'
import { skuiLanguageRows } from '../../helpers/skuiLanguage'

const emit = defineEmits(['close'])

const id = useId()
const card = useTemplateRef('card')

/** @type {import('vue').ComputedRef<string>} */
const current = computed(() => store.getters.getCurrentLocale)

const rows = computed(() => skuiLanguageRows(current.value, allLocales))

/** @param {string} locale */
function choose(locale) {
  if (locale !== current.value) {
    store.dispatch('updateCurrentLocale', locale)
  }

  emit('close')
}

/** @param {KeyboardEvent} event */
function handleEscape(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    emit('close')
  }
}

function exitPrompt() {
  emit('close')
}

let lastActiveElement = null

onMounted(() => {
  lastActiveElement = document.activeElement
  document.addEventListener('keydown', handleEscape, true)
  store.commit('addOpenPrompt', id)

  if (process.env.IS_ANDROID) {
    android.enterPromptMode()
    window.addEventListener('exit-prompt', exitPrompt)
  }

  // the dialog opens with the current row in view, and the keyboard on it
  nextTick(() => {
    const row = card.value?.querySelector('.skuiLangCurrent')
    row?.scrollIntoView({ block: 'center' })
    row?.focus({ preventScroll: true })
  })
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEscape, true)
  store.commit('removeOpenPrompt', id)
  nextTick(() => lastActiveElement?.focus())

  if (process.env.IS_ANDROID) {
    android.exitPromptMode()
    window.removeEventListener('exit-prompt', exitPrompt)
  }
})
</script>

<style scoped src="./SkuiLanguageDialog.css" />
