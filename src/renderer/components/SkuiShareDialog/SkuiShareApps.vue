<!--
  "App icon…" of the pill editor: the installed apps, each with its icon and name, by name, under
  the house search field (every word in the name or the app ID) and 族, which shows the sister apps only.
-->
<template>
  <div
    class="skshPanel skshApps"
    role="dialog"
    aria-modal="true"
    :aria-label="t('SKUI.Share.App icon')"
  >
    <div class="skshTitle">
      <FontAwesomeIcon :icon="['fas', 'mobile-screen']" />
      {{ t('SKUI.Share.App icon') }}
    </div>
    <div class="skshAppsHead">
      <div class="skshSearch">
        <FontAwesomeIcon :icon="['fas', 'search']" />
        <input
          v-model="query"
          type="text"
          enterkeyhint="search"
          :placeholder="t('SKUI.Share.Name or app ID')"
          :aria-label="t('SKUI.Share.Name or app ID')"
          @keydown.enter="$event.target.blur()"
        >
        <span
          v-if="apps"
          class="skshFound"
        ><b>{{ shown.length }}</b> / {{ apps.length }}</span>
        <button
          v-if="query !== ''"
          type="button"
          class="skshClear"
          :aria-label="t('SKUI.Filters.Clear text')"
          @click="query = ''"
        >
          <FontAwesomeIcon :icon="['fas', 'xmark']" />
        </button>
      </div>
      <button
        type="button"
        class="skshFamily"
        :class="{ skshFamilyOn: family }"
        :aria-pressed="family"
        :aria-label="t('SKUI.Share.Sister apps')"
        @click="family = !family"
      >
        {{ FAMILY }}
      </button>
    </div>
    <div class="skshAppsList">
      <button
        v-for="app in shown"
        :key="app.app"
        type="button"
        class="skshPill"
        @click="take(app)"
      >
        <SkuiShareAppIcon :app="app.app" />
        <span class="skshAppText">
          <span class="skshName">{{ app.name }}</span>
          <span class="skshAppId">{{ app.app }}</span>
        </span>
      </button>
      <p
        v-if="apps && shown.length === 0"
        class="skshNothing"
      >
        {{ t('SKUI.Share.No app found') }}
      </p>
    </div>
    <div class="skshFoot">
      <span class="skshFootEnd">
        <button
          type="button"
          class="skfdPill skshFootPill"
          @click="emit('close')"
        >
          {{ t('Cancel') }}
        </button>
      </span>
    </div>
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import SkuiShareAppIcon from './SkuiShareAppIcon.vue'

import { awaitAsyncResult } from '../../helpers/android/jsinterface'
import { share } from '../../helpers/android/shareDialog'

const emit = defineEmits(['close', 'take'])

const { t } = useI18n()

/** the sign of the sister apps, the same in every language */
const FAMILY = '族'

/** @type {import('vue').ShallowRef<{ app: string, name: string, sister: boolean, words: string }[] | null>} null while they are read */
const apps = shallowRef(null)
awaitAsyncResult(share().installed()).then((list) => {
  apps.value = JSON.parse(list).map(app => ({ ...app, words: fold(`${app.name}\n${app.app}`) }))
}, () => { apps.value = [] })

/** without the marks over letters, and small. @param {string} text */
function fold(text) {
  return text.normalize('NFD').replaceAll(/[\u0300-\u036F]/g, '').normalize('NFKC').toLowerCase()
}

const query = ref('')
const family = ref(false)

const shown = computed(() => {
  const wanted = fold(query.value).split(/\s+/).filter(Boolean)
  return (apps.value ?? []).filter(({ sister, words }) => {
    return (!family.value || sister) && wanted.every(word => words.includes(word))
  })
})

async function take({ app }) {
  const icon = await awaitAsyncResult(share().loadIcon(app)).catch(() => '')
  if (icon !== '') emit('take', icon)
}
</script>
