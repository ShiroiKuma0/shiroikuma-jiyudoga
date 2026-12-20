<template>
  <div>
    <!-- the YouTube Music search is its own view; the filter head stays above it, so that the
         type can be switched back from there -->
    <FtCard
      v-if="isMusicSearch"
      class="card"
    >
      <SkuiFilterHead
        screen="search"
        :sticky="false"
        v-bind="filterHeadProps"
        @update:query="fieldQuery = $event"
        @submit="submitSearch"
        @set="setSearchFilter"
      />
    </FtCard>
    <SkuiMusicSearch
      v-if="isMusicSearch"
      :query="processedQuery"
    />
    <FtCard
      v-else
      class="card"
    >
      <h2>
        <FontAwesomeIcon
          :icon="['fas', 'search']"
          class="headingIcon"
        />
        {{ t("Search Filters.Search Results") }}
      </h2>
      <SkuiFilterHead
        screen="search"
        v-bind="filterHeadProps"
        @update:query="fieldQuery = $event"
        @submit="submitSearch"
        @set="setSearchFilter"
      />
      <FtLoader
        v-if="isLoading"
      />
      <template v-else>
        <FtElementList
          :data="shownResults"
        />
        <FtFlexBox
          v-if="shownResults.length === 0"
        >
          <p class="message">
            {{ t("Search Filters.No results found") }}
          </p>
        </FtFlexBox>
        <FtAutoLoadNextPageWrapper
          v-if="!isNextPageLoading && nextPagePossible"
          :enabled="lastSearchHasSomeValidResults"
          @load-next-page="nextPage"
        >
          <div
            class="getNextPage"
            role="button"
            tabindex="0"
            @click="nextPage"
            @keydown.enter.space.prevent="nextPage"
          >
            <FontAwesomeIcon :icon="['fas', 'search']" /> {{ t("Search Filters.Fetch more results") }}
          </div>
        </FtAutoLoadNextPageWrapper>
      </template>
    </FtCard>
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import FtLoader from '../../components/FtLoader/FtLoader.vue'
import FtCard from '../../components/ft-card/ft-card.vue'
import FtElementList from '../../components/FtElementList/FtElementList.vue'
import FtAutoLoadNextPageWrapper from '../../components/FtAutoLoadNextPageWrapper.vue'
import SkuiMusicSearch from '../../components/SkuiMusicSearch/SkuiMusicSearch.vue'
import FtFlexBox from '../../components/ft-flex-box/ft-flex-box.vue'
import SkuiFilterHead from '../../components/SkuiFilterHead/SkuiFilterHead.vue'

import store from '../../store'

import {
  copyToClipboard,
  searchFiltersMatch,
  showToast,
} from '../../helpers/utils'
import {
  extractLocalCacheableSearchContinuation,
  getLocalSearchContinuation,
  getLocalSearchResults
} from '../../helpers/api/local'
import { getInvidiousSearchResults } from '../../helpers/api/invidious'
import { SEARCH_CHAR_LIMIT } from '../../../constants'
import {
  applySearchFilter,
  SEARCH_DEFAULT_PINS,
  searchFilterGroups,
  searchFiltersChanged,
  searchSettingsFromRoute
} from '../../helpers/skuiSearchFilters'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const isLoading = ref(false)
const isNextPageLoading = ref(false)
const apiUsed = ref('local')
const searchSettings = ref({})
const searchPage = ref(1)
/** @type {import('vue').ShallowRef<import('youtubei.js').YT.Search | string | null>} */
const nextPageRef = shallowRef(null)
const shownResults = shallowRef([])
const lastSearchHasSomeValidResults = ref(true)
// Only used for Invidious
const lastSearchHasSomeRawResults = ref(true)

const query = ref('')
const processedQuery = computed(() => query.value.trim())

// 白い熊 自由動画: the YouTube Music search (type filter "YouTube Music") is its own view
const isMusicSearch = computed(() => route.query.type === 'music')

/** @type {import('vue').ComputedRef<any[]>} */
const sessionSearchHistory = computed(() => store.getters.getSessionSearchHistory)

/** @type {import('vue').ComputedRef<'local' | 'invidious'>} */
const backendPreference = computed(() => store.getters.getBackendPreference)

/** @type {import('vue').ComputedRef<boolean>} */
const backendFallback = computed(() => store.getters.getBackendFallback)

/** @type {import('vue').ComputedRef<boolean>} */
const showFamilyFriendlyOnly = computed(() => store.getters.getShowFamilyFriendlyOnly)

/** @type {import('vue').ComputedRef<boolean>} */
const rememberSearchHistory = computed(() => store.getters.getRememberSearchHistory)

/** @type {import('vue').ComputedRef<boolean>} */
const nextPagePossible = computed(() => {
  if (apiUsed.value === 'local') { return nextPageRef.value != null }

  return lastSearchHasSomeRawResults.value
})

// ---- the filter head: the query in a field of its own, the filters as a fold-under ----

/** the text in the page's own field — searched on Enter, the shown results stay until then */
const fieldQuery = ref(route.params.query ?? '')

watch(() => route.params.query, (value) => {
  if (value != null) {
    fieldQuery.value = value
  }
})

const routeSearchSettings = computed(() => searchSettingsFromRoute(route.query))

const filterHeadProps = computed(() => ({
  query: fieldQuery.value,
  placeholder: t('Search Bar.Search'),
  groups: searchFilterGroups(t, routeSearchSettings.value),
  defaultPins: SEARCH_DEFAULT_PINS,
}))

/** @param {ReturnType<typeof searchSettingsFromRoute>} settings */
function searchQueryOf(settings) {
  return {
    prioritize: settings.prioritize,
    time: settings.time,
    type: settings.type,
    duration: settings.duration,
    features: settings.features,
  }
}

/**
 * Filtering is live: a chip changes the filters of the next searches too, as upstream's dialog
 * did, and runs this search again with them.
 * @param {string} group
 * @param {string | string[]} value
 */
function setSearchFilter(group, value) {
  const next = applySearchFilter(routeSearchSettings.value, group, value)

  store.commit('setSearchPrioritize', next.prioritize)
  store.commit('setSearchTime', next.time)
  store.commit('setSearchType', next.type)
  store.commit('setSearchDuration', next.duration)
  store.commit('setSearchFeatures', [...next.features])
  store.commit('setSearchFilterValueChanged', searchFiltersChanged(next))

  router.replace({ path: route.path, query: searchQueryOf(next) })
}

/** @param {string} text */
function submitSearch(text) {
  const trimmed = text.trim()
  if (trimmed === '') return

  router.push({
    path: `/search/${encodeURIComponent(trimmed)}`,
    query: searchQueryOf(routeSearchSettings.value),
  })
}

watch(route, () => {
  const query_ = route.params.query.trim()
  let features = route.query.features
  // if page gets refreshed and there's only one feature then it will be a string
  if (typeof features === 'string') {
    features = [features]
  }
  const searchSettings = {
    prioritize: route.query.prioritize,
    time: route.query.time,
    type: route.query.type,
    duration: route.query.duration,
    features: features ?? [],
  }

  const payload = {
    query: query_,
    options: {},
    searchSettings: searchSettings
  }

  query.value = query_

  store.commit('setAppTitle', processedQuery.value)
  checkSearchCache(payload)
}, { deep: true })

onMounted(() => {
  query.value = route.params.query
  store.commit('setAppTitle', processedQuery.value)

  let features = route.query.features
  // if page gets refreshed and there's only one feature then it will be a string
  if (typeof features === 'string') {
    features = [features]
  }

  searchSettings.value = {
    prioritize: route.query.prioritize,
    time: route.query.time,
    type: route.query.type,
    duration: route.query.duration,
    features: features ?? [],
  }

  const payload = {
    query: processedQuery.value,
    options: {},
    searchSettings: searchSettings.value
  }

  checkSearchCache(payload)
})

function updateSearchHistoryEntry() {
  const persistentSearchHistoryPayload = {
    _id: processedQuery.value,
    lastUpdatedAt: Date.now()
  }

  store.dispatch('updateSearchHistoryEntry', persistentSearchHistoryPayload)
}

function checkSearchCache(payload) {
  if (payload.query.length > SEARCH_CHAR_LIMIT) {
    console.warn(`Search character limit is: ${SEARCH_CHAR_LIMIT}`)
    showToast(t('Search character limit', { searchCharacterLimit: SEARCH_CHAR_LIMIT }))
    return
  }

  // SkuiMusicSearch runs and caches its own search
  if (payload.searchSettings.type === 'music') {
    if (rememberSearchHistory.value) {
      updateSearchHistoryEntry()
    }
    return
  }

  const sameSearch = sessionSearchHistory.value.filter((search) => {
    return search.query === payload.query && searchFiltersMatch(payload.searchSettings, search.searchSettings)
  })

  if (sameSearch.length > 0) {
    // No loading effect needed here, only rendered result update
    replaceShownResults(sameSearch[0])
  } else {
    // Show loading effect coz there will be network request(s)
    isLoading.value = true
    searchSettings.value = payload.searchSettings

    switch (backendPreference.value) {
      case 'local':
        performSearchLocal(payload)
        break
      case 'invidious':
        performSearchInvidious(payload, { resetSearchPage: true })
        break
    }
  }

  if (rememberSearchHistory.value) {
    updateSearchHistoryEntry()
  }
}

async function performSearchLocal(payload) {
  isLoading.value = true

  try {
    const { results, continuationData, validResultsCount } = await getLocalSearchResults(
      payload.query,
      payload.searchSettings,
      showFamilyFriendlyOnly.value
    )

    apiUsed.value = 'local'

    shownResults.value = results
    nextPageRef.value = continuationData
    lastSearchHasSomeValidResults.value = validResultsCount > 0
    if (validResultsCount === 0 && shownResults.value.length > 0) {
      showToast(t('Search Filters.There are no more results for this search'))
    }

    isLoading.value = false

    const historyPayload = {
      query: payload.query,
      data: shownResults.value,
      searchSettings: searchSettings.value,
      nextPageRef: nextPageRef.value ? extractLocalCacheableSearchContinuation(nextPageRef.value) : null,
      apiUsed: apiUsed.value,
      lastSearchHasSomeValidResults: lastSearchHasSomeValidResults.value,
    }

    store.commit('addToSessionSearchHistory', historyPayload)

    updateSubscriptionDetails(results)
  } catch (err) {
    console.error(err)

    const errorMessage = t('Local API Error (Click to copy)')
    showToast(`${errorMessage}: ${err}`, 10000, () => {
      copyToClipboard(err)
    })

    if (backendPreference.value === 'local' && backendFallback.value) {
      showToast(t('Falling back to Invidious API'))
      await performSearchInvidious(payload)
    } else {
      isLoading.value = false
    }
  }
}

async function getNextpageLocal(payload) {
  try {
    const { results, continuationData, validResultsCount } = await getLocalSearchContinuation(payload.options.nextPageRef)

    apiUsed.value = 'local'

    shownResults.value = shownResults.value.concat(results)
    nextPageRef.value = continuationData
    lastSearchHasSomeValidResults.value = validResultsCount > 0

    const historyPayload = {
      query: payload.query,
      data: shownResults.value,
      searchSettings: searchSettings.value,
      nextPageRef: nextPageRef.value ? extractLocalCacheableSearchContinuation(nextPageRef.value) : null,
      apiUsed: apiUsed.value,
      lastSearchHasSomeValidResults: lastSearchHasSomeValidResults.value,
    }

    store.commit('addToSessionSearchHistory', historyPayload)

    updateSubscriptionDetails(results)

    if (continuationData == null) {
      showToast(t('Search Filters.There are no more results for this search'))
    }
  } catch (err) {
    console.error(err)

    const errorMessage = t('Local API Error (Click to copy)')
    showToast(`${errorMessage}: ${err}`, 10000, () => {
      copyToClipboard(err)
    })

    if (backendPreference.value === 'local' && backendFallback.value) {
      showToast(t('Falling back to Invidious API'))
      await performSearchInvidious(payload)
    } else {
      isLoading.value = false
    }
  }
}

async function performSearchInvidious(payload, options = { resetSearchPage: false }) {
  if (options.resetSearchPage) {
    searchPage.value = 1
  }

  if (searchPage.value === 1) {
    isLoading.value = true
  }

  try {
    const {
      results,
      validResultsCount,
      rawResultsCount,
    } = await getInvidiousSearchResults(payload.query, searchPage.value, payload.searchSettings)
    if (!results) {
      return
    }

    apiUsed.value = 'invidious'

    if (searchPage.value !== 1) {
      shownResults.value = shownResults.value.concat(results)
    } else {
      shownResults.value = results
    }
    lastSearchHasSomeValidResults.value = validResultsCount > 0
    lastSearchHasSomeRawResults.value = rawResultsCount > 0

    isLoading.value = false

    searchPage.value++

    const historyPayload = {
      query: payload.query,
      data: shownResults.value,
      searchSettings: searchSettings.value,
      searchPage: searchPage.value,
      apiUsed: apiUsed.value,
      lastSearchHasSomeValidResults: lastSearchHasSomeValidResults.value,
    }

    store.commit('addToSessionSearchHistory', historyPayload)

    updateSubscriptionDetails(results)

    if (rawResultsCount === 0 && shownResults.value.length > 0) {
      showToast(t('Search Filters.There are no more results for this search'))
    }
  } catch (err) {
    console.error(err)

    const errorMessage = t('Invidious API Error (Click to copy)')
    showToast(`${errorMessage}: ${err}`, 10000, () => {
      copyToClipboard(err)
    })

    if (process.env.SUPPORTS_LOCAL_API && backendPreference.value === 'invidious' && backendFallback.value) {
      showToast(t('Falling back to Local API'))
      await performSearchLocal(payload)
    } else {
      isLoading.value = false
      // TODO: Show toast with error message
    }
  }
}

async function nextPage() {
  if (isNextPageLoading.value) return

  isNextPageLoading.value = true

  const payload = {
    query: processedQuery.value,
    searchSettings: searchSettings.value,
    options: {
      nextPageRef: nextPageRef.value
    }
  }

  showToast(t('Search Filters["Fetching results. Please wait"]'))
  if (apiUsed.value === 'local') {
    await getNextpageLocal(payload)
  } else {
    await performSearchInvidious(payload)
  }

  isNextPageLoading.value = false
}

function replaceShownResults(history) {
  query.value = history.query
  shownResults.value = history.data
  searchSettings.value = history.searchSettings
  apiUsed.value = history.apiUsed
  lastSearchHasSomeValidResults.value = history.lastSearchHasSomeValidResults

  if (history.nextPageRef != null) {
    nextPageRef.value = history.nextPageRef
  }

  if (typeof (history.searchPage) !== 'undefined') {
    searchPage.value = history.searchPage
  }

  // This is kept in case there is some race condition
  isLoading.value = false
}

/**
 * @param {any[]} results
 */
function updateSubscriptionDetails(results) {
  /** @type {Set<string>} */
  const subscribedChannelIds = store.getters.getSubscribedChannelIdSet

  const channels = []

  for (const result of results) {
    if (result.type !== 'channel' || !subscribedChannelIds.has(result.id ?? result.authorId)) {
      continue
    }

    if (result.dataSource === 'local') {
      channels.push({
        channelId: result.id,
        channelName: result.name,
        channelThumbnailUrl: result.thumbnail.replace(/^\/\//, 'https://')
      })
    } else {
      channels.push({
        channelId: result.authorId,
        channelName: result.author,
        channelThumbnailUrl: result.authorThumbnails[0].url.replace(/^\/\//, 'https://')
      })
    }
  }

  if (channels.length === 1) {
    store.dispatch('updateSubscriptionDetails', channels[0])
  } else if (channels.length > 1) {
    store.dispatch('batchUpdateSubscriptionDetails', channels)
  }
}
</script>

<style scoped src="./SearchPage.css" />
