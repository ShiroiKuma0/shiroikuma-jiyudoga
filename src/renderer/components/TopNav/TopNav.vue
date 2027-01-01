<template>
  <nav
    class="topNav"
    :class="{ topNavBarColor: barColor, collapsedSearch: collapseSearchBar }"
  >
    <div class="side">
      <button
        class="menuButton navButton"
        :aria-label="expandCollapseSideBarLabel"
        :title="expandCollapseSideBarLabel"
        @click="toggleSideNav"
        @pointerdown="startMenuLongPress"
        @pointerup="cancelMenuLongPress"
        @pointerleave="cancelMenuLongPress"
        @pointercancel="cancelMenuLongPress"
        @contextmenu.prevent="openUiSettings"
      >
        <FontAwesomeIcon
          class="navIcon"
          :icon="['fas', 'bars']"
        />
      </button>
      <FtIconButton
        class="navIconButton"
        :disabled="isArrowBackwardDisabled"
        :class="{ arrowDisabled: isArrowBackwardDisabled }"
        :icon="['fas', 'arrow-left']"
        :theme="null"
        :size="20"
        :use-shadow="false"
        dropdown-position-x="right"
        :dropdown-options="navigationHistoryDropdownOptions"
        open-on-right-or-long-click
        :title="backwardText"
        @click="historyBack"
      />
      <FtIconButton
        class="navIconButton"
        :disabled="isArrowForwardDisabled"
        :class="{ arrowDisabled: isArrowForwardDisabled }"
        :icon="['fas', 'arrow-right']"
        :theme="null"
        :size="20"
        :use-shadow="false"
        dropdown-position-x="right"
        :dropdown-options="navigationHistoryDropdownOptions"
        open-on-right-or-long-click
        :title="forwardText"
        @click="historyForward"
      />
      <button
        v-if="!hideSearchBar"
        class="navSearchButton navButton"
        :aria-label="t('Search Bar.Open Search Container')"
        :title="t('Search Bar.Open Search Container')"
        @click="toggleSearchContainer"
      >
        <FontAwesomeIcon
          class="navIcon"
          :icon="['fas', 'search']"
        />
      </button>
      <button
        class="navNewWindowButton navButton"
        :aria-label="t('Open New Window')"
        :title="newWindowText"
        @click="createNewWindow"
      >
        <FontAwesomeIcon
          class="navIcon"
          :icon="['fas', 'clone']"
        />
      </button>
      <RouterLink
        v-if="!hideHeaderLogo"
        class="logo"
        dir="ltr"
        :title="headerLogoTitle"
        :to="landingPage"
      >
        <div
          class="logoIcon"
        />
        <div
          class="logoText"
        />
      </RouterLink>
      <div
        class="appVersion"
        :title="appVersion"
      >
        <span
          v-for="part in appVersionParts"
          :key="part"
          class="appVersionPart"
        >{{ part }}</span>
      </div>
      <!-- desktop: Diagnostics is recording (the phone has its notification for this) -->
      <span
        v-if="showDiagDot"
        class="diagRecordingDot"
        :title="$t('SKUI.Diag.Recording indicator')"
        role="img"
        :aria-label="$t('SKUI.Diag.Recording indicator')"
      />
    </div>
    <div class="middle">
      <div
        v-if="!hideSearchBar"
        v-show="showSearchContainer"
        ref="searchContainer"
        class="searchContainer"
      >
        <FtInput
          ref="searchInput"
          :placeholder="t('Search / Go to URL')"
          class="searchInput"
          is-search
          :action-button-label="t('Search Bar.Search')"
          :data-list="activeDataList"
          :data-list-properties="activeDataListProperties"
          show-clear-text-button
          show-data-when-empty
          @input="getSearchSuggestionsDebounce"
          @click="goToSearch"
          @clear="clearLastSuggestionQuery"
          @remove="removeSearchHistoryEntryInDbAndCache"
        />
        <!-- 白い熊 自由動画: no funnel — the search filters are the results page's own filter
             head now (black-yellow-theme, "Filters") -->
      </div>
    </div>
    <div class="side profiles">
      <SkuiFeedFilter />
      <FtProfileSelector />
      <!-- 白い熊 自由動画: ☰'s mirror — the column beside the video, hidden or brought back -->
      <button
        v-if="tabsState.sideColumn"
        class="sideColumnButton navButton"
        :aria-label="sideColumnLabel"
        :aria-pressed="!sideColumnHidden"
        :title="sideColumnLabel"
        @click="toggleSideColumn"
      >
        <FontAwesomeIcon
          class="navIcon"
          :icon="['fas', 'table-columns']"
        />
      </button>
    </div>
  </nav>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import FtInput from '../FtInput/FtInput.vue'
import FtProfileSelector from '../FtProfileSelector/FtProfileSelector.vue'
import SkuiFeedFilter from '../SkuiFeedFilter/SkuiFeedFilter.vue'
import FtIconButton from '../FtIconButton/FtIconButton.vue'

import store from '../../store/index'

import packageDetails from '../../../../package.json'

import {
  changeWatchLayout,
  goBackInTab,
  goForwardInTab,
  goToTabEntry,
  hasTabHistory,
  lastWatchLayout,
  openUiSettingsTab,
  tabHistoryOptions,
  tabsState
} from '../../helpers/skuiTabs'

import { KeyboardShortcuts, MOBILE_WIDTH_THRESHOLD, SEARCH_RESULTS_DISPLAY_LIMIT } from '../../../constants'
import { debounce, localizeAndAddKeyboardShortcutToActionTitle, openInternalPath } from '../../helpers/utils'
import { translateWindowTitle } from '../../helpers/strings'
import { diagRecording } from '../../helpers/diag'
import { clearLocalSearchSuggestionsSession, getLocalClip, getLocalSearchSuggestions } from '../../helpers/api/local'
import { getClipInvidious, getInvidiousSearchSuggestions } from '../../helpers/api/invidious'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()

// Android collapses the search bar to its magnifying glass at EVERY width and expands it into
// the same fixed overlay the narrow desktop layout uses (白い熊, 2026-08-12). The WebView viewport
// is far wider than MOBILE_WIDTH_THRESHOLD, so the width-driven collapse below never fires there,
// and the 440px search column left no room beside the app name for the version.
const collapseSearchBar = !!process.env.IS_ANDROID

// The running fork version, shown beside the app name in the top bar. It is long — base version,
// one upstream-base pin per upstream, build counter — so it is set small and split on the `+`
// group separators: each group is a nowrap span, and the line breaks may only fall between them.
const appVersion = process.env.FORK_VERSION || packageDetails.version

const showDiagDot = computed(() => !process.env.IS_ANDROID && diagRecording.value)
const appVersionParts = appVersion
  .split('+')
  .filter((part) => part.length > 0)
  .map((part, index) => index === 0 ? part : `+${part}`)

const showSearchContainer = ref(!collapseSearchBar)
/** @type {import('vue').ShallowRef<string[]>} */
const navigationHistoryDropdownOptions = shallowRef([])
/** @type {import('vue').ShallowRef<string[]>} */
const searchSuggestionsDataList = shallowRef([])
const lastSuggestionQuery = ref('')

/** @type {import('vue').ComputedRef<boolean>} */
const hideSearchBar = computed(() => store.getters.getHideSearchBar)
/** @type {import('vue').ComputedRef<boolean>} */
const hideHeaderLogo = computed(() => store.getters.getHideHeaderLogo)
/** @type {import('vue').ComputedRef<boolean>} */
const enableSearchSuggestions = computed(() => store.getters.getEnableSearchSuggestions)
/** @type {import('vue').ComputedRef<string>} */
const barColor = computed(() => store.getters.getBarColor)

const expandCollapseSideBarLabel = computed(() => {
  return store.getters.getExpandSideBar ? t('Compact side navigation') : t('Expand side navigation')
})

const sideColumnHidden = computed(() => (tabsState.shownLayout ?? lastWatchLayout()).sideHidden)

const sideColumnLabel = computed(() => {
  return sideColumnHidden.value ? t('SKUI.Watch.Show side column') : t('SKUI.Watch.Hide side column')
})

function toggleSideColumn() {
  changeWatchLayout(tabsState.shownLayout, { sideHidden: !sideColumnHidden.value })
}

const landingPage = computed(() => '/' + store.getters.getLandingPage)

const headerLogoTitle = computed(() => {
  return t('Go to page', {
    page: translateWindowTitle(
      router.getRoutes()
        .find((route) => route.path === landingPage.value)
        .meta.title)
  })
})

const navigationHistoryAddendum = computed(() => {
  return navigationHistoryDropdownOptions.value.length === 0
    ? ''
    : `\n${t('Right-click or hold to see history')}`
})

const backwardText = computed(() => {
  const shortcuts = process.platform === 'darwin'
    ? [
        KeyboardShortcuts.APP.GENERAL.HISTORY_BACKWARD,
        KeyboardShortcuts.APP.GENERAL.HISTORY_BACKWARD_ALT_MAC
      ]
    : KeyboardShortcuts.APP.GENERAL.HISTORY_BACKWARD

  return localizeAndAddKeyboardShortcutToActionTitle(
    t('Back'),
    shortcuts
  ) + navigationHistoryAddendum.value
})

const forwardText = computed(() => {
  const shortcuts = process.platform === 'darwin'
    ? [
        KeyboardShortcuts.APP.GENERAL.HISTORY_FORWARD,
        KeyboardShortcuts.APP.GENERAL.HISTORY_FORWARD_ALT_MAC
      ]
    : KeyboardShortcuts.APP.GENERAL.HISTORY_FORWARD

  return localizeAndAddKeyboardShortcutToActionTitle(
    t('Forward'),
    shortcuts
  ) + navigationHistoryAddendum.value
})

/*
 * 白い熊 自由動画: the arrows walk the ACTIVE TAB's own pages, never the window's whole history
 * — see the "where back goes" section in helpers/skuiTabs. A click carries nothing and means
 * one step; a pick from the dropdown carries the key of the page to jump straight to.
 */

/**
 * @param {number} offset
 */
function goToOffset(offset) {
  // no point navigating to the current route
  if (offset !== 0) {
    router.go(offset)
  }
}

/**
 * @param {string|number} [entryKey]
 */
function historyBack(entryKey) {
  if (typeof entryKey === 'string') {
    goToTabEntry(entryKey)
  } else if (hasTabHistory) {
    goBackInTab()
  } else if (entryKey != null) {
    goToOffset(entryKey)
  } else {
    router.back()
  }
}

/**
 * @param {string|number} [entryKey]
 */
function historyForward(entryKey) {
  if (typeof entryKey === 'string') {
    goToTabEntry(entryKey)
  } else if (hasTabHistory) {
    goForwardInTab()
  } else if (entryKey != null) {
    goToOffset(entryKey)
  } else {
    router.forward()
  }
}

const newWindowText = computed(() => {
  return localizeAndAddKeyboardShortcutToActionTitle(
    t('Open New Window'),
    KeyboardShortcuts.APP.GENERAL.NEW_WINDOW
  )
})

function createNewWindow() {
  const url = new URL(window.location.href)
  url.hash = landingPage.value

  window.open(url.toString(), '_blank', 'noreferrer')
}

const usingOnlySearchHistoryResults = computed(() => lastSuggestionQuery.value.length === 0)

/** @type {import('vue').ComputedRef<string[]>} */
const latestMatchingSearchHistoryNames = computed(() => {
  return store.getters.getLatestMatchingSearchHistoryNames(lastSuggestionQuery.value)
})

/** @type {import('vue').ComputedRef<string[]>} */
const latestSearchHistoryNames = computed(() => store.getters.getLatestSearchHistoryNames)

const activeDataList = computed(() => {
  // show latest search history when the search bar is empty
  if (usingOnlySearchHistoryResults.value) {
    return latestSearchHistoryNames.value
  }

  const searchResults = [...latestMatchingSearchHistoryNames.value]

  if (enableSearchSuggestions.value) {
    for (const searchSuggestion of searchSuggestionsDataList.value) {
      // prevent duplicate results between search history entries and YT search suggestions
      if (latestMatchingSearchHistoryNames.value.includes(searchSuggestion)) {
        continue
      }

      searchResults.push(searchSuggestion)

      if (searchResults.length === SEARCH_RESULTS_DISPLAY_LIMIT) {
        break
      }
    }
  }

  return searchResults
})

const activeDataListProperties = computed(() => {
  const searchHistoryEntriesCount = usingOnlySearchHistoryResults.value
    ? latestSearchHistoryNames.value.length
    : latestMatchingSearchHistoryNames.value.length

  const properties = []

  for (let i = 0; i < activeDataList.value.length; i++) {
    properties.push(i < searchHistoryEntriesCount
      ? { isRemoveable: true, iconName: 'clock-rotate-left' }
      : { isRemoveable: false, iconName: 'magnifying-glass' }
    )
  }

  return properties
})

const isArrowBackwardDisabled = ref(true)
const isArrowForwardDisabled = ref(true)

/*
 * 白い熊 自由動画: both the arrows' enabled state and the pages behind them come from the active
 * tab, not from the window. Upstream asked Electron for the window's whole entry list, which
 * with tabs open names pages belonging to other tabs and jumps to them when picked — the very
 * thing the arrows must not do.
 */
if (hasTabHistory) {
  watch([() => tabsState.canBack, () => tabsState.canForward, () => tabsState.activeId], () => {
    isArrowBackwardDisabled.value = !tabsState.canBack
    isArrowForwardDisabled.value = !tabsState.canForward
    navigationHistoryDropdownOptions.value = tabHistoryOptions()
  }, { immediate: true })
} else {
  // Without the Navigation API (Firefox and Safari) there is no reading the history per tab,
  // so the arrows stay enabled and walk the window's history as they always did.
  isArrowBackwardDisabled.value = false
  isArrowForwardDisabled.value = false
}

/** @type {import('vue').ComputedRef<string>} */
const appTitle = computed(() => store.getters.getAppTitle)

// a watch page names itself late, once the video has loaded, and the dropdown lists pages by
// name -- so the list is rebuilt when the name it would have shown arrives
watch(appTitle, () => {
  if (hasTabHistory) {
    nextTick(() => {
      navigationHistoryDropdownOptions.value = tabHistoryOptions()
    })
  }
})

// Long press (or right click) on the hamburger opens the 白い熊 UI settings section
// directly — same 500 ms boundary the navigation arrows use for their dropdowns.
const MENU_LONG_PRESS_MS = 500

let menuLongPressTimer = null
let menuLongPressFired = false

/**
 * @param {PointerEvent} event
 */
function startMenuLongPress(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) { return }

  menuLongPressFired = false
  menuLongPressTimer = setTimeout(() => {
    menuLongPressTimer = null
    menuLongPressFired = true
    openUiSettings()
  }, MENU_LONG_PRESS_MS)
}

function cancelMenuLongPress() {
  if (menuLongPressTimer != null) {
    clearTimeout(menuLongPressTimer)
    menuLongPressTimer = null
  }
}

async function openUiSettings() {
  cancelMenuLongPress()
  menuLongPressFired = true

  // in a new tab, so the page being read stays where it was (白い熊, 2026-12-27)
  await openUiSettingsTab()
}

function toggleSideNav() {
  // the click that ends a long press must not toggle the side nav as well
  if (menuLongPressFired) {
    menuLongPressFired = false
    return
  }

  // 白い熊 自由動画: a nav hidden by its divider comes back minimized
  if (store.getters.getSkuiSideNavHidden) {
    store.dispatch('updateSkuiSideNavHidden', false)
    store.dispatch('updateExpandSideBar', false)
    return
  }

  const isExpanded = store.getters.getExpandSideBar
  store.dispatch('updateExpandSideBar', !isExpanded)
}

/** @type {import('vue').ComputedRef<boolean>} */

const searchContainer = useTemplateRef('searchContainer')
const searchInput = useTemplateRef('searchInput')

/** @type {import('vue').ComputedRef<any>} */
const searchSettings = computed(() => store.getters.getSearchSettings)

/**
 * @param {string} queryText
 * @param {object} options
 * @param {MouseEvent} options.event
 */
function goToSearch(queryText, { event }) {
  const doCreateNewWindow = event && event.shiftKey

  if (collapseSearchBar || window.innerWidth <= MOBILE_WIDTH_THRESHOLD) {
    searchContainer.value.blur()
    showSearchContainer.value = false
  } else {
    searchInput.value.blur()
  }

  clearLocalSearchSuggestionsSession()

  store.dispatch('getYoutubeUrlInfo', queryText).then(async (result) => {
    switch (result.urlType) {
      case 'clip':
      case 'video': {
        let videoId, timestamp, playlistId

        if (result.urlType === 'video') {
          videoId = result.videoId
          timestamp = result.timestamp
          playlistId = result.playlistId
        } else if (result.urlType === 'clip') {
          const clipResult = await getClip(result.clipId)
          videoId = clipResult.videoId
          timestamp = clipResult.startTime
        }

        const query = {}
        if (timestamp) {
          query.timestamp = timestamp
        }
        if (playlistId && playlistId.length > 0) {
          query.playlistId = playlistId
        }

        openInternalPath({
          path: `/watch/${videoId}`,
          query,
          doCreateNewWindow,
          searchQueryText: queryText,
        })
        break
      }

      case 'playlist': {
        const { playlistId, query } = result

        openInternalPath({
          path: `/playlist/${playlistId}`,
          query,
          doCreateNewWindow,
          searchQueryText: queryText,
        })
        break
      }

      case 'search': {
        const { searchQuery, query } = result

        openInternalPath({
          path: `/search/${encodeURIComponent(searchQuery)}`,
          query,
          doCreateNewWindow,
          searchQueryText: searchQuery,
        })
        break
      }

      case 'hashtag': {
        const { hashtag } = result
        openInternalPath({
          path: `/hashtag/${encodeURIComponent(hashtag)}`,
          doCreateNewWindow,
          searchQueryText: `#${hashtag}`,
        })

        break
      }

      case 'post': {
        const { postId, query } = result

        openInternalPath({
          path: `/post/${postId}`,
          query,
          doCreateNewWindow,
          searchQueryText: queryText,
        })
        break
      }

      case 'channel': {
        const { channelId, subPath, url } = result

        openInternalPath({
          path: `/channel/${channelId}/${subPath}`,
          doCreateNewWindow,
          query: {
            url,
          },
          searchQueryText: queryText,
        })
        break
      }

      case 'trending':
      case 'subscriptions':
      case 'history':
      case 'userplaylists':
        openInternalPath({
          path: `/${result.urlType}`,
          doCreateNewWindow,
          searchQueryText: queryText
        })
        break

      case 'invalid_url':
      default: {
        openInternalPath({
          path: `/search/${encodeURIComponent(queryText)}`,
          query: {
            prioritize: searchSettings.value.prioritize,
            time: searchSettings.value.time,
            type: searchSettings.value.type,
            duration: searchSettings.value.duration,
            // Array proxy cannot be cloned during IPC call
            features: [...searchSettings.value.features],
          },
          doCreateNewWindow,
          searchQueryText: queryText,
        })
      }
    }

    if (doCreateNewWindow) {
      // Query text copied to new window = can be removed from current window
      updateSearchInputText('')
      clearLastSuggestionQuery()
    }
  })
}

function clearLastSuggestionQuery() {
  lastSuggestionQuery.value = ''
}

/**
 * @param {string} text
 */
function updateSearchInputText(text) {
  searchInput.value?.setText(text)
}

/**
 * @param {string} query
 */
function getSearchSuggestionsDebounce(query) {
  if (query === lastSuggestionQuery.value) {
    return
  }

  lastSuggestionQuery.value = query

  if (enableSearchSuggestions.value) {
    debounceSearchResults(query.trim())
  }
}

/** @type {import('vue').ComputedRef<'local' | 'invidious'>} */
const backendPreference = computed(() => store.getters.getBackendPreference)
/** @type {import('vue').ComputedRef<boolean>} */
const backendFallback = computed(() => store.getters.getBackendFallback)

const debounceSearchResults = debounce(/** @param {string} query */(query) => {
  if (!process.env.SUPPORTS_LOCAL_API || backendPreference.value === 'invidious') {
    getSearchSuggestionsInvidious(query)
  } else {
    getSearchSuggestionsLocal(query)
  }
}, 200)

/**
 * @param {string} query
 */
async function getSearchSuggestionsLocal(query) {
  searchSuggestionsDataList.value = query.length > 0
    ? await getLocalSearchSuggestions(query)
    : []
}

async function getSearchSuggestionsInvidious(query) {
  if (query === '') {
    searchSuggestionsDataList.value = []
    return
  }

  try {
    searchSuggestionsDataList.value = (await getInvidiousSearchSuggestions(query)).suggestions
  } catch (err) {
    console.error(err)

    if (process.env.SUPPORTS_LOCAL_API && backendFallback.value) {
      console.error(
        'Error gettings search suggestions.  Falling back to Local API'
      )
      getSearchSuggestionsLocal(query)
    }
  }
}

/**
 * @param {string} query
 */
function removeSearchHistoryEntryInDbAndCache(query) {
  store.dispatch('removeSearchHistoryEntry', query)
  store.commit('removeFromSessionSearchHistory', query)
}

function toggleSearchContainer() {
  showSearchContainer.value = !showSearchContainer.value

  // tapping the glass on Android is the whole way in to the search field, so put the caret
  // there right away instead of costing a second tap
  if (collapseSearchBar && showSearchContainer.value) {
    nextTick(() => {
      searchInput.value?.focus()
    })
  }
}

function closeSearchContainer() {
  showSearchContainer.value = false
}

// The collapsed panel is a fixed overlay ON TOP of the page, and until now only the glass itself
// or a submitted search ever took it down — so once open it stayed open for the whole life of the
// WebView, across every navigation. MainActivity is `singleTask`: a link opened with the app
// resumes THAT SAME page rather than reloading it, so the watch view was simply drawn underneath
// a panel opened at some earlier point (白い熊, 2026-08-12). Any navigation now closes it.
if (collapseSearchBar) {
  watch(() => route.fullPath, closeSearchContainer)
}

/**
 * @param {KeyboardEvent} event
 */
function handleKeyboardShortcuts(event) {
  const ctrlOrCommandPressed = (process.platform !== 'darwin' && event.ctrlKey) ||
    (process.platform === 'darwin' && event.metaKey)

  if (
    !hideSearchBar.value &&
    (
      (ctrlOrCommandPressed && (event.key === 'L' || event.key === 'l')) ||
      (event.altKey && (event.key === 'D' || event.key === 'd' || (process.platform === 'darwin' && event.key === '∂')))
    )
  ) {
    event.preventDefault()

    // In order to prevent Klipper's "Synchronize contents of the clipboard
    // and the selection" feature from being triggered when running
    // Chromium on KDE Plasma, it seems both focus() focus and
    // select() have to be called asynchronously (see issue #2019).
    setTimeout(() => {
      searchInput.value?.focus()
      searchInput.value?.select()
    }, 0)
  }
}

let previousWindowWidth

function handleWindowResize() {
  // Don't change the status of showSearchContainer if only the height of the window changes
  // Opening the virtual keyboard can trigger this resize event, but it won't change the width
  if (previousWindowWidth !== window.innerWidth) {
    showSearchContainer.value = !collapseSearchBar && window.innerWidth > MOBILE_WIDTH_THRESHOLD
    previousWindowWidth = window.innerWidth
  }
}

async function getClip(clipId) {
  if (!process.env.SUPPORTS_LOCAL_API || backendPreference.value === 'invidious') {
    try {
      return await getClipInvidious(clipId)
    } catch (err) {
      console.error(err)

      if (process.env.SUPPORTS_LOCAL_API && backendFallback.value) {
        console.error(
          'Error resolving clip URL.  Falling back to Local API'
        )
        return await getLocalClip(clipId)
      }
    }
  } else {
    try {
      return await getLocalClip(clipId)
    } catch (err) {
      console.error(err)

      if (backendFallback.value) {
        console.error(
          'Error resolving clip URL.  Falling back to Invidious API'
        )
        return await getClipInvidious(clipId)
      }
    }
  }
}

onMounted(() => {
  previousWindowWidth = window.innerWidth
  if (collapseSearchBar || window.innerWidth <= MOBILE_WIDTH_THRESHOLD) {
    showSearchContainer.value = false
  }

  window.addEventListener('resize', handleWindowResize)

  // a link opened with the app arrives as this event (or as `?intent=` on a cold start, which
  // navigates); it may resolve to the page already on screen, so the route watcher above is not
  // enough on its own — close the panel on the intent itself as well
  if (collapseSearchBar) {
    window.addEventListener('youtube-link', closeSearchContainer)
  }

  if (process.env.IS_ELECTRON) {
    window.addEventListener('keydown', handleKeyboardShortcuts)

    window.ftElectron.handleUpdateSearchInputText((searchQueryText) => {
      if (searchQueryText) {
        updateSearchInputText(searchQueryText)
        getSearchSuggestionsDebounce(searchQueryText)
      }
    })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleWindowResize)

  if (collapseSearchBar) {
    window.removeEventListener('youtube-link', closeSearchContainer)
  }

  if (process.env.IS_ELECTRON) {
    window.removeEventListener('keydown', handleKeyboardShortcuts)

    window.ftElectron.handleUpdateSearchInputText(null)
  }
})
</script>

<style scoped lang="scss" src="./TopNav.scss" />
