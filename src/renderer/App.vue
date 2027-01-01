<template>
  <div
    v-if="dataReady"
    class="app"
    :class="{
      hideOutlines: outlinesHidden,
      isLocaleRightToLeft: isLocaleRightToLeft,
      isSideNavOpen: expandSideBar,
      hideLabelsSideBar: hideLabelsSideBar && !expandSideBar,
      noTapHighlight: !tapHighlight,
      isAndroid: IS_ANDROID
    }"
  >
    <TopNav
      :inert="isAnyPromptOpen"
    />
    <SkuiTabStrip
      :inert="isAnyPromptOpen"
    />
    <SideNav
      :inert="isAnyPromptOpen"
    />
    <FtFlexBox
      class="flexBox routerView"
      role="main"
      :inert="isAnyPromptOpen"
    >
      <div
        v-if="showUpdatesBanner"
        class="banner-wrapper"
      >
        <FtNotificationBanner
          class="banner"
          :message="updateBannerMessage"
          role="link"
          @click="handleUpdateBannerClick"
        />
      </div>
      <RouterView
        v-slot="{ Component }"
        class="routerView"
      >
        <Transition
          mode="out-in"
          name="fade"
        >
          <component :is="Component" />
        </Transition>
      </RouterView>
    </FtFlexBox>
    <FtPrompt
      v-if="showReleaseNotes"
      theme="readable-width"
      :fullscreen="true"
      @click="toggleShowReleaseNotes"
    >
      <template #label="{ labelId }">
        <h1
          :id="labelId"
          class="changeLogTitle"
          dir="ltr"
        >
          {{ changeLogTitle }}
        </h1>
      </template>
      <bdo
        v-safer-html.lenient="updateChangelog"
        class="changeLogText"
        dir="ltr"
        lang="en"
      />
      <FtFlexBox>
        <FtButton
          :label="t('Download From Site')"
          @click="openDownloadsPage"
        />
        <FtButton
          :label="t('Close')"
          :text-color="null"
          :background-color="null"
          @click="toggleShowReleaseNotes"
        />
      </FtFlexBox>
    </FtPrompt>
    <FtPrompt
      v-if="showExternalLinkOpeningPrompt"
      :label="t('Are you sure you want to open this link?')"
      :extra-labels="[lastExternalLinkToBeOpened]"
      :option-names="externalLinkOpeningPromptNames"
      :option-values="EXTERNAL_LINK_OPENING_PROMPT_VALUES"
      @click="handleExternalLinkOpeningPromptAnswer"
    />
    <FtSearchFilters
      v-if="showSearchFilters"
    />
    <FtKeyboardShortcutPrompt
      v-if="isKeyboardShortcutPromptShown"
    />
    <FtPlaylistAddVideoPrompt
      v-if="showAddToPlaylistPrompt"
    />
    <FtCreatePlaylistPrompt
      v-if="showCreatePlaylistPrompt"
    />
    <FtaLogViewer />
    <SkuiContextMenu />
    <SkuiFileDialog
      v-if="fileRequest"
      :request="fileRequest"
    />
    <SkuiShareDialog
      v-if="shareRequest"
      :request="shareRequest"
    />
    <SkuiFilesAccess v-if="filesAccessAsked" />
    <SkuiTitleTooltip />
    <ft-toast />
    <ft-progress-bar
      v-if="showProgressBar"
    />
  </div>
</template>

<script setup>
import { marked } from 'marked'
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import FtFlexBox from './components/ft-flex-box/ft-flex-box.vue'
import TopNav from './components/TopNav/TopNav.vue'
import SideNav from './components/SideNav/SideNav.vue'
import FtNotificationBanner from './components/FtNotificationBanner/FtNotificationBanner.vue'
import FtPrompt from './components/FtPrompt/FtPrompt.vue'
import FtButton from './components/FtButton/FtButton.vue'
import FtToast from './components/FtToast/FtToast.vue'
import FtProgressBar from './components/FtProgressBar/FtProgressBar.vue'
import FtPlaylistAddVideoPrompt from './components/FtPlaylistAddVideoPrompt/FtPlaylistAddVideoPrompt.vue'
import FtCreatePlaylistPrompt from './components/FtCreatePlaylistPrompt/FtCreatePlaylistPrompt.vue'
import FtKeyboardShortcutPrompt from './components/FtKeyboardShortcutPrompt/FtKeyboardShortcutPrompt.vue'
import FtSearchFilters from './components/FtSearchFilters/FtSearchFilters.vue'
import FtaLogViewer from './components/FtaLogViewer/FtaLogViewer.vue'
import SkuiContextMenu from './components/SkuiContextMenu/SkuiContextMenu.vue'
import SkuiTabStrip from './components/SkuiTabStrip/SkuiTabStrip.vue'
import SkuiTitleTooltip from './components/SkuiTitleTooltip/SkuiTitleTooltip.vue'
import { vSaferHtml } from './directives/vSaferHtml.js'

import store from './store/index'
import { fileRequest } from './helpers/android/fileDialog'
import { askFilesAccessAtStart, filesAccessAsked } from './helpers/android/filesAccess'
import { shareRequest } from './helpers/android/shareDialog'

import packageDetails from '../../package.json'
import { debounce, openExternalLink, openInternalPath, showToast } from './helpers/utils'
import { routeNamesItself, translateWindowTitle } from './helpers/strings'
import { loadLocale } from './i18n/index'
import { getLocalClip } from './helpers/api/local.js'
import { getClipInvidious } from './helpers/api/invidious.js'

import android from 'android'
import { getUpdateInfo, updateAndroidTheme } from './helpers/android/system'
import { diagMark, startDiag } from './helpers/diag'
import { applySkuiTheme, parseTheme } from './helpers/skui'
import { registerContextMenuTriggers, unregisterContextMenuTriggers } from './helpers/skuiContextMenu'
import { registerTitleTooltipTriggers, unregisterTitleTooltipTriggers } from './helpers/skuiTitleTooltip'
import { resolveLinkTarget } from './helpers/skuiLinkTargets'
import {
  closeActiveTab,
  cycleTab,
  hydrateTabs,
  openLandingTab,
  openTab,
  registerTabRouting,
  routeForTab
} from './helpers/skuiTabs'
import { registerSyncTriggers } from './helpers/sync/index'

const IS_ANDROID = !!process.env.IS_ANDROID

// The one file dialog of the phone; the desktop keeps the system's dialogs.
const SkuiFileDialog = process.env.IS_ANDROID
  ? defineAsyncComponent(() => import('./components/SkuiFileDialog/SkuiFileDialog.vue'))
  : null
const SkuiFilesAccess = process.env.IS_ANDROID
  ? defineAsyncComponent(() => import('./components/SkuiShareDialog/SkuiFilesAccess.vue'))
  : null
const SkuiShareDialog = process.env.IS_ANDROID
  ? defineAsyncComponent(() => import('./components/SkuiShareDialog/SkuiShareDialog.vue'))
  : null

const route = useRoute()
const router = useRouter()
const { locale, t } = useI18n()

const tapHighlight = computed(() => store.getters.getTapHighlight)

/** @type {import('vue').ComputedRef<'local' | 'invidious'>} */
const backendPreference = computed(() => store.getters.getBackendPreference)

/** @type {import('vue').ComputedRef<boolean>} */
const backendFallback = computed(() => store.getters.getBackendFallback)

/** @type {import('vue').ComputedRef<boolean>} */
const expandSideBar = computed(() => store.getters.getExpandSideBar)

/** @type {import('vue').ComputedRef<boolean>} */
const hideLabelsSideBar = computed(() => store.getters.getHideLabelsSideBar)

/** @type {import('vue').ComputedRef<boolean>} */
const isAnyPromptOpen = computed(() => store.getters.isAnyPromptOpen)

/** @type {import('vue').ComputedRef<boolean>} */
const showSearchFilters = computed(() => store.getters.getShowSearchFilters)

/** @type {import('vue').ComputedRef<boolean>} */
const isKeyboardShortcutPromptShown = computed(() => store.getters.getIsKeyboardShortcutPromptShown)

/** @type {import('vue').ComputedRef<boolean>} */
const showAddToPlaylistPrompt = computed(() => store.getters.getShowAddToPlaylistPrompt)

/** @type {import('vue').ComputedRef<boolean>} */
const showCreatePlaylistPrompt = computed(() => store.getters.getShowCreatePlaylistPrompt)

/** @type {import('vue').ComputedRef<boolean>} */
const showProgressBar = computed(() => store.getters.getShowProgressBar)

const landingPage = computed(() => '/' + store.getters.getLandingPage)

/** @type {import('vue').ComputedRef<string>} */
const defaultInvidiousInstance = computed(() => store.getters.getDefaultInvidiousInstance)

const dataReady = ref(false)

onMounted(async () => {
  await store.dispatch('grabUserSettings')

  // 白い熊 UI settings › Diagnostics: the switches live with the platform; follow them from here
  startDiag()

  updateTheme()
  updateSkui()
  applyGridScale()

  await store.dispatch('fetchInvidiousInstancesFromFile')
  if (defaultInvidiousInstance.value === '') {
    await store.dispatch('setRandomCurrentInvidiousInstance')
  }

  store.dispatch('fetchInvidiousInstances').then(() => {
    if (defaultInvidiousInstance.value === '') {
      store.dispatch('setRandomCurrentInvidiousInstance')
    }
  })

  store.dispatch('grabAllProfiles', t('Profile.All Channels')).then(() => {
    store.dispatch('grabHistory')
    store.dispatch('grabAllPlaylists')
    store.dispatch('grabAllSubscriptions')
    store.dispatch('grabSearchHistoryEntries')

    if (process.env.IS_ELECTRON) {
      store.dispatch('setupListenersToSyncWindows')
      document.addEventListener('click', handleClick)
      document.addEventListener('auxclick', handleAuxClick)
      enableOpenUrl()
      store.dispatch('getExternalPlayerCmdArgumentsData')
    }

    if (process.env.IS_ANDROID) {
      window.addEventListener('youtube-link', ({ link }) => {
        handleYoutubeLink(link)
      })
      if (location.search.indexOf('?intent=') !== -1) {
        const intent = location.search.split('?intent=')[1]
        const uri = decodeURIComponent(intent)
        handleYoutubeLink(uri)
      }
      askFilesAccessAtStart(location.search.includes('?intent='))
      window.addEventListener('enabled-light-mode', updateTheme)
      window.addEventListener('enabled-dark-mode', updateTheme)
    }

    // 白い熊 自由動画: history, subscriptions and starred videos converge with the
    // other device from here. Inert unless the sync is switched on in the 白い熊
    // settings page, and on the phone it never touches the network at all.
    registerSyncTriggers()

    dataReady.value = true

    setTimeout(() => {
      checkForNewUpdates()
    }, 500)
  })

  // 白い熊 自由動画: bring back the tabs this device had open and land on the active one.
  // This replaces upstream's plain jump to the landing page -- with no saved session that is
  // exactly what it still does, only by way of a first tab.
  const restoredTab = await hydrateTabs({
    currentPath: route.path,
    currentQuery: route.query,
    landingPath: landingPage.value
  })

  registerTabRouting()

  if (route.path !== restoredTab.path) {
    router.replace(routeForTab(restoredTab))
  }

  setWindowTitle()

  document.addEventListener('keydown', handleKeyboardShortcuts)
  document.addEventListener('mousedown', handleMouseDown)
  document.addEventListener('dragstart', handleDragStart)

  // 白い熊 自由動画: right-click (desktop) / long press (Android) on any in-app link
  registerContextMenuTriggers()

  // 白い熊 自由動画: hovering a clamped title (desktop) floats it in full
  registerTitleTooltipTriggers()

  window.addEventListener('wheel', handleGridScaleWheel, { passive: false })
  window.addEventListener('touchstart', handleGridScaleTouchStart, { passive: true })
  window.addEventListener('touchmove', handleGridScaleTouchMove, { passive: false })
  window.addEventListener('touchend', handleGridScaleTouchEnd, { passive: true })
  window.addEventListener('touchcancel', handleGridScaleTouchEnd, { passive: true })
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyboardShortcuts)
  document.removeEventListener('mousedown', handleMouseDown)
  document.removeEventListener('dragstart', handleDragStart)
  document.removeEventListener('click', handleClick)
  document.removeEventListener('auxclick', handleAuxClick)

  unregisterContextMenuTriggers()
  unregisterTitleTooltipTriggers()

  window.removeEventListener('wheel', handleGridScaleWheel)
  window.removeEventListener('touchstart', handleGridScaleTouchStart)
  window.removeEventListener('touchmove', handleGridScaleTouchMove)
  window.removeEventListener('touchend', handleGridScaleTouchEnd)
  window.removeEventListener('touchcancel', handleGridScaleTouchEnd)
})

/** @type {import('vue').ComputedRef<string>} */
const baseTheme = computed(() => store.getters.getBaseTheme)

watch(baseTheme, updateTheme)

// 白い熊 自由動画 UI: restyle the whole app live on every skui change
const skuiThemeJson = computed(() => store.getters.getSkuiTheme)
const skuiCustomFontsJson = computed(() => store.getters.getSkuiCustomFonts)

function updateSkui() {
  let customFonts = []
  try {
    const parsed = JSON.parse(skuiCustomFontsJson.value)
    if (Array.isArray(parsed)) { customFonts = parsed }
  } catch { }
  applySkuiTheme(parseTheme(skuiThemeJson.value), customFonts)
}

watch(skuiThemeJson, updateSkui)
watch(skuiCustomFontsJson, updateSkui)

// 白い熊 自由動画 UI: live grid zoom — Ctrl+wheel (desktop, also touchpad pinch,
// which Chromium reports as a ctrlKey wheel) and two-finger pinch (Android)
const GRID_SCALE_MIN = 0.4
const GRID_SCALE_MAX = 3

const skuiGridScale = computed(() => store.getters.getSkuiGridScale)
const skuiGridThumbWidth = computed(() => store.getters.getSkuiGridThumbWidth)
const skuiGridTitleSize = computed(() => store.getters.getSkuiGridTitleSize)
const skuiGridTitleLines = computed(() => store.getters.getSkuiGridTitleLines)
const skuiProfileRowPadding = computed(() => store.getters.getSkuiProfileRowPadding)

function applyGridScale() {
  const style = document.body.style
  style.setProperty('--sk-grid-scale', skuiGridScale.value)
  style.setProperty('--sk-grid-thumb-base', `${skuiGridThumbWidth.value}px`)
  style.setProperty('--sk-grid-title-base', `${skuiGridTitleSize.value}px`)
  style.setProperty('--sk-grid-title-lines', skuiGridTitleLines.value)
  style.setProperty('--sk-profile-row-pad', `${skuiProfileRowPadding.value}px`)
}

watch([skuiGridScale, skuiGridThumbWidth, skuiGridTitleSize, skuiGridTitleLines, skuiProfileRowPadding], applyGridScale)

// commit instantly for a smooth gesture, persist to the DB only once it settles
const persistGridScale = debounce((value) => store.dispatch('updateSkuiGridScale', value), 500)

function setGridScale(scale) {
  const clamped = Math.round(Math.min(GRID_SCALE_MAX, Math.max(GRID_SCALE_MIN, scale)) * 100) / 100
  store.commit('setSkuiGridScale', clamped)
  persistGridScale(clamped)
}

// over a transcript the same gestures set the transcript's text size instead (白い熊,
// 2026-12-27), the value of 白い熊 UI › Transcripts › Text size
const transcriptFontSize = computed(() => store.getters.getTranscriptFontSize || 20)
const persistTranscriptFontSize = debounce((value) => store.dispatch('updateTranscriptFontSize', value), 500)

function setTranscriptFontSize(size) {
  const clamped = Math.round(Math.min(40, Math.max(12, size)) * 2) / 2
  if (clamped === transcriptFontSize.value) { return }
  store.commit('setTranscriptFontSize', clamped)
  persistTranscriptFontSize(clamped)
}

/**
 * @param {EventTarget | null} target
 */
function isOverTranscript(target) {
  return target instanceof Element && target.closest('.skuiTranscript') !== null
}

function handleGridScaleWheel(event) {
  if (!event.ctrlKey) { return }
  // the player claims Ctrl+wheel for its playback-rate control
  if (event.target instanceof Element && event.target.closest('.ftVideoPlayer')) { return }
  event.preventDefault()
  const factor = event.deltaY < 0 ? 1.05 : 1 / 1.05
  if (isOverTranscript(event.target)) {
    setTranscriptFontSize(transcriptFontSize.value * factor)
    return
  }
  setGridScale(skuiGridScale.value * factor)
}

let pinchStartDistance = 0
let pinchStartScale = 1
let pinchTranscript = false

/**
 * @param {TouchList} touches
 */
function touchDistance(touches) {
  return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY)
}

function handleGridScaleTouchStart(event) {
  if (event.touches.length === 2) {
    pinchStartDistance = touchDistance(event.touches)
    pinchTranscript = isOverTranscript(event.touches[0].target) || isOverTranscript(event.touches[1].target)
    pinchStartScale = pinchTranscript ? transcriptFontSize.value : skuiGridScale.value
  }
}

function handleGridScaleTouchMove(event) {
  if (event.touches.length === 2 && pinchStartDistance > 0) {
    event.preventDefault()
    const scale = pinchStartScale * (touchDistance(event.touches) / pinchStartDistance)
    if (pinchTranscript) {
      setTranscriptFontSize(scale)
    } else {
      setGridScale(scale)
    }
  }
}

function handleGridScaleTouchEnd(event) {
  if (event.touches.length < 2) {
    pinchStartDistance = 0
  }
}

/** @type {import('vue').ComputedRef<string>} */
const mainColor = computed(() => store.getters.getMainColor)

watch(mainColor, updateTheme)

/** @type {import('vue').ComputedRef<string>} */
const secColor = computed(() => store.getters.getSecColor)

watch(secColor, updateTheme)

function updateTheme() {
  if (process.env.IS_ANDROID) {
    const theme = {
      baseTheme: baseTheme.value || 'dark',
      mainColor: mainColor.value || 'mainRed',
      secColor: secColor.value || 'secBlue'
    }
    if (theme.baseTheme === 'system') {
      // get a more precise theme with this
      theme.baseTheme = android.getSystemTheme()
    }
    setTimeout(() => {
      // 0 ms timeout to allow the css to update
      updateAndroidTheme(store.getters.getBarColor)
    })
  }

  document.body.className = `${baseTheme.value || 'system'} main${mainColor.value || 'Red'} sec${secColor.value || 'Blue'}`
  document.body.dataset.systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

updateTheme()

const showUpdatesBanner = ref(false)
const latestVersionNumber = ref('')
const showReleaseNotes = ref(false)
const changeLogTitle = ref('')
const updateChangelog = ref('')

/** @type {import('vue').ComputedRef<boolean>} */
const checkForUpdates = computed(() => store.getters.getCheckForUpdates)

const updateBannerMessage = computed(() => {
  return t('Version {versionNumber} is now available!  Click for more details', {
    versionNumber: latestVersionNumber.value
  })
})

async function checkForNewUpdates() {
  if (!checkForUpdates.value) {
    return
  }

  const info = await getUpdateInfo()
  if (info.updateAvailable) {
    updateChangelog.value = info.changeLog.body
    changeLogTitle.value = info.changeLog.title
    latestVersionNumber.value = info.version
    showUpdatesBanner.value = true
    updateLink.value = info.downloadLink
  }
}

function toggleShowReleaseNotes() {
  showReleaseNotes.value = !showReleaseNotes.value
}

/**
 * @param {boolean} response
 */
function handleUpdateBannerClick(response) {
  if (response) {
    showReleaseNotes.value = true
  } else {
    showUpdatesBanner.value = false
  }
}

function openDownloadsPage() {
  const url = updateLink.value
  openExternalLink(url)
  showReleaseNotes.value = false
  showUpdatesBanner.value = false
}

/** @type {import('vue').ComputedRef<boolean>} */
const outlinesHidden = computed(() => store.getters.getOutlinesHidden)

/**
 * @param {KeyboardEvent} event
 */
function handleKeyboardShortcuts(event) {
  // ignore user typing in HTML `input` elements
  if (event.shiftKey && event.key === '?' && event.target.tagName !== 'INPUT') {
    store.commit('setIsKeyboardShortcutPromptShown', !isKeyboardShortcutPromptShown.value)
  }

  // 白い熊 自由動画 tabs. Ctrl+W is deliberately absent -- see the note in src/constants.js.
  if (event.ctrlKey && !event.altKey) {
    switch (event.key.toLowerCase()) {
      case 'm':
        // Diagnostics › Mark, from anywhere — the desktop's stand-in for the phone's notification
        if (event.shiftKey) {
          event.preventDefault()
          diagMark().then(number => {
            showToast(number > 0 ? t('SKUI.Diag.Marked', { number }) : t('SKUI.Diag.Nothing recording'))
          })
          return
        }
        break
      case 't':
        if (!event.shiftKey) {
          event.preventDefault()
          openLandingTab()
          return
        }
        break
      case 'w':
        if (event.shiftKey) {
          event.preventDefault()
          closeActiveTab()
          return
        }
        break
      case 'tab':
        event.preventDefault()
        cycleTab(event.shiftKey ? -1 : 1)
        return
    }
  }

  if (event.key === 'Tab') {
    store.dispatch('showOutlines')
  }
}

function handleMouseDown() {
  store.dispatch('hideOutlines')
}

const lastExternalLinkToBeOpened = ref('')
const showExternalLinkOpeningPrompt = ref(false)
const EXTERNAL_LINK_OPENING_PROMPT_VALUES = ['yes', 'no']

const externalLinkOpeningPromptNames = computed(() => [
  t('Yes, Open Link'),
  t('No')
])

const updateLink = ref('')

/** @type {import('vue').ComputedRef<'' | 'openLinkAfterPrompt' | 'doNothing'>} */
const externalLinkHandling = computed(() => store.getters.getExternalLinkHandling)

/**
 * @param {'yes' | 'no' | null} option
 */
function handleExternalLinkOpeningPromptAnswer(option) {
  showExternalLinkOpeningPrompt.value = false

  if (option === 'yes' && lastExternalLinkToBeOpened.value.length > 0) {
    // Maybe user should be notified
    // if `lastExternalLinkToBeOpened` is empty

    // Open links externally
    openExternalLink(lastExternalLinkToBeOpened.value)
  }
}

/**
 * @param {PointerEvent} event
 */
function isExternalLink(event) {
  return event.target.tagName === 'A' && !event.target.href.startsWith(window.location.origin)
}

/**
 * @param {PointerEvent} event
 */
function handleClick(event) {
  // 白い熊 自由動画: Ctrl+click (⌘+click on a Mac) on an in-app link opens it in a background
  // tab, as a middle click does and as it does in a browser; with Shift the new tab comes to
  // the front. The router ignores a modified click, so without this the default action runs
  // and the main process answers it with a whole new window.
  const ctrlOrCommand = process.platform === 'darwin' ? event.metaKey : event.ctrlKey

  if (ctrlOrCommand && event.button === 0 && !event.altKey) {
    const tabTarget = resolveLinkTarget(event.target)

    if (tabTarget !== null) {
      event.preventDefault()
      openTab(
        { path: tabTarget.path, query: tabTarget.query, title: tabTarget.title },
        { activate: event.shiftKey }
      )
      return
    }
  }

  if (isExternalLink(event)) {
    handleLinkClick(event)
  }
}

/**
 * @param {PointerEvent} event
 */
function handleAuxClick(event) {
  // auxclick fires for all clicks not performed with the primary button
  // only handle the link click if it was the middle button,
  // otherwise the context menu breaks
  if (event.button !== 1) {
    return
  }

  // 白い熊 自由動画: middle-clicking an in-app link opens it in a background tab, as it does
  // in a browser -- the same thing the context menu's "Open in a New Tab" does
  const tabTarget = resolveLinkTarget(event.target)

  if (tabTarget !== null) {
    event.preventDefault()
    openTab({ path: tabTarget.path, query: tabTarget.query, title: tabTarget.title })
    return
  }

  if (isExternalLink(event)) {
    handleLinkClick(event)
  }
}

/**
 * @param {PointerEvent} event
 */
function handleLinkClick(event) {
  const href = event.target.href
  event.preventDefault()

  // Check if it's a YouTube link, but exclude live chat pop out
  const youtubeUrlPattern = /^https?:\/\/((www\.)?youtube\.com(\/embed)?|youtu\.be)\/(?!.*live_chat).*$/
  const isYoutubeLink = youtubeUrlPattern.test(href)

  if (isYoutubeLink) {
    // `auxclick` is the event type for non-left click
    // https://developer.mozilla.org/en-US/docs/Web/API/Element/auxclick_event
    handleYoutubeLink(href, {
      doCreateNewWindow: event.type === 'auxclick'
    })
  } else if (externalLinkHandling.value === 'doNothing') {
    // Let user know opening external link is disabled via setting
    showToast(t('External link opening has been disabled in the general settings'))
  } else if (externalLinkHandling.value === 'openLinkAfterPrompt') {
    // Storing the URL is necessary as
    // there is no other way to pass the URL to click callback
    lastExternalLinkToBeOpened.value = href
    showExternalLinkOpeningPrompt.value = true
  } else {
    // Open links externally
    openExternalLink(href)
  }
}

async function handleYoutubeLink(href, { doCreateNewWindow = false } = {}) {
  const result = await store.dispatch('getYoutubeUrlInfo', href)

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
        doCreateNewWindow
      })
      break
    }

    case 'playlist': {
      const { playlistId, query } = result

      openInternalPath({
        path: `/playlist/${playlistId}`,
        query,
        doCreateNewWindow
      })
      break
    }

    case 'search': {
      const { searchQuery, query } = result

      openInternalPath({
        path: `/search/${encodeURIComponent(searchQuery)}`,
        query,
        doCreateNewWindow,
        searchQueryText: searchQuery
      })
      break
    }

    case 'hashtag': {
      const { hashtag } = result
      openInternalPath({
        path: `/hashtag/${encodeURIComponent(hashtag)}`,
        doCreateNewWindow
      })
      break
    }

    case 'post': {
      const { postId, query } = result

      openInternalPath({
        path: `/post/${postId}`,
        query,
        doCreateNewWindow
      })
      break
    }

    case 'channel': {
      const { channelId, subPath, url } = result

      openInternalPath({
        path: `/channel/${channelId}/${subPath}`,
        doCreateNewWindow,
        query: {
          url
        }
      })
      break
    }

    case 'trending':
    case 'subscriptions':
    case 'history':
    case 'userplaylists':
      openInternalPath({
        path: `/${result.urlType}`,
        doCreateNewWindow
      })
      break

    case 'invalid_url': {
      // Do nothing
      break
    }

    default: {
      // Unknown URL type
      showToast(t('Unknown YouTube url type, cannot be opened in app'))
    }
  }
}

function enableOpenUrl() {
  window.ftElectron.handleOpenUrl((url) => {
    if (url) {
      handleYoutubeLink(url)
    }
  })
}

const windowTitle = computed(() => {
  // the list of pages named by their own content lives in helpers/strings.js now, because the
  // tab strip has to make exactly the same distinction
  if (routeNamesItself(route.path)) {
    return translateWindowTitle(route.meta.title) ?? ''
  } else {
    return null
  }
})

/** @type {import('vue').ComputedRef<string>} */
const appTitle = computed(() => store.getters.getAppTitle)

watch(appTitle, (value) => {
  if (value.length > 0) {
    document.title = `${value} - ${packageDetails.productName}`
  } else {
    document.title = packageDetails.productName
  }
})

watch(windowTitle, setWindowTitle)

function setWindowTitle() {
  if (windowTitle.value !== null) {
    store.commit('setAppTitle', windowTitle.value)
  }
}

const isLocaleRightToLeft = computed(() => {
  const locale_ = locale.value

  return locale_ === 'ar' || locale_ === 'fa' || locale_ === 'he' ||
  locale_ === 'ur' || locale_ === 'yi' || locale_ === 'ku'
})

watch(locale, (value) => {
  document.documentElement.lang = value

  document.body.dir = isLocaleRightToLeft.value ? 'rtl' : 'ltr'
}, { immediate: true })

// en-US is the fallback locale, which means we always need it
// regardless of the user's settings so we can already start start loading it now
loadLocale('en-US')

/** @type {import('vue').ComputedRef<string>} */
const currentInvidiousInstanceUrl = computed(() => store.getters.getCurrentInvidiousInstanceUrl)

/**
 * Transforms dragged in-app URLs into YouTube ones, so they they can be dragged into other applications.
 * Cancels the drag operation if the URL is FreeTube specific and cannot be transformed e.g. user playlist URLs
 * @param {DragEvent} event
 */
function handleDragStart(event) {
  if (!event.dataTransfer.types.includes('text/uri-list')) {
    return
  }

  const originalUrlString = event.dataTransfer.getData('text/uri-list')
  const originalUrl = new URL(originalUrlString)

  // Check if this is an in-app URL
  if (originalUrl.origin !== window.location.origin || originalUrl.pathname !== window.location.pathname) {
    return
  }

  const [path, query] = originalUrl.hash.slice(2).split('?')
  const pathParts = path.split('/')
  const params = new URLSearchParams(query)

  let transformed = false
  let transformedURL = new URL('https://www.youtube.com')

  switch (pathParts[0]) {
    case 'watch':
      transformedURL.pathname = '/watch'
      transformedURL.searchParams.set('v', pathParts[1])

      if (params.has('timestamp')) {
        transformedURL.searchParams.set('t', params.get('timestamp') + 's')
      }

      if (params.has('playlistId') && params.get('playlistType') !== 'user') {
        transformedURL.searchParams.set('list', params.get('playlistId'))
      }

      transformed = true
      break
    case 'playlist':
      if (params.get('playlistType') !== 'user') {
        transformedURL.pathname = '/playlist'
        transformedURL.searchParams.set('list', pathParts[1])

        transformed = true
      }
      break
    case 'channel':
      transformedURL.pathname = `/channel/${pathParts[1]}`

      if (pathParts[2]) {
        switch (pathParts[2]) {
          case 'community':
            transformedURL.pathname += '/posts'
            break
          case 'search':
            transformedURL.pathname += '/search'
            if (params.has('searchQueryText')) {
              transformedURL.searchParams.set('query', params.get('searchQueryText'))
            }
            break
          case 'videos':
          case 'shorts':
          case 'releases':
          case 'podcasts':
          case 'courses':
          case 'shows':
          case 'playlists':
          case 'about':
            transformedURL.pathname += `/${pathParts[2]}`
            break
        }
      }

      transformed = true
      break
    case 'search':
      transformedURL.pathname = '/results'
      transformedURL.searchParams.set('search_query', decodeURIComponent(pathParts[1]))
      transformed = true
      break
    case 'hashtag':
    case 'post':
      transformedURL.pathname = `/${pathParts[0]}/${pathParts[1]}`
      transformed = true
      break
    case 'subscriptions':
    case 'history':
      transformedURL.pathname = `/feed/${pathParts[1]}`
      transformed = true
      break
    case 'userplaylists':
      transformedURL.pathname = '/feed/playlists'
      transformed = true
      break
    case 'settings':
      transformedURL.pathname = '/account'
      transformed = true
      break
    case 'about':
      transformedURL.pathname = '/about'
      transformed = true
      break
    case 'popular':
      transformedURL = new URL(`${currentInvidiousInstanceUrl.value}/feed/popular`)
      transformed = true
      break
  }

  if (transformed) {
    const transformedURLString = transformedURL.toString()

    event.dataTransfer.setData('text/uri-list', transformedURLString)

    const plainText = event.dataTransfer.getData('text/plain')
    if (plainText.length > 0) {
      event.dataTransfer.setData('text/plain', plainText.replaceAll(originalUrlString, transformedURLString))
    }

    const html = event.dataTransfer.getData('text/html')
    if (html.length > 0) {
      const originalUrlStringEncoded = originalUrlString.replaceAll('&', '&amp;')
      const transformedURLStringEncoded = transformedURLString.replaceAll('&', '&amp;')

      event.dataTransfer.setData('text/html', html.replaceAll(originalUrlStringEncoded, transformedURLStringEncoded))
    }
  } else {
    // Cancel the drag operation for FreeTube specific URLs that cannot be transformed such as user playlist URLs
    event.preventDefault()
    event.stopPropagation()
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

</script>

<style src="./themes.css" />
<style scoped src="./App.css" />
