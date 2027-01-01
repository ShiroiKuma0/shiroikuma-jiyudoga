import i18n, { loadLocale } from '../../i18n/index'
import allLocales from '../../../../static/locales/activeLocales.json'
import { MAIN_PROFILE_ID, SyncEvents } from '../../../constants'
import { DBSettingHandlers } from '../../../datastores/handlers/index'
import { getSystemLocale, showToast } from '../../helpers/utils'
import android from 'android'

/*
 * Due to the complexity of the settings module in FreeTube, a more
 * in-depth explanation for adding new settings is required.
 *
 * The explanation will be written with the assumption that
 * the reader knows how Vuex works.
 *
 * And no, there's no need to read the entire wall of text.
 * We'll direct you where you need to go as we walk you through it.
 * Additionally, the text actually looks bigger than it truly is.
 * Each line has, at most, 72 characters.
 *
 ****
 * Introduction
 *
 * You can add a new setting in two different methods.
 *
 * The first method benefits from the auto-generation of
 * a getter, a mutation and a few actions related to the setting.
 * This method should be preferred whenever possible:
 * - `state`
 *
 * The last one DOES NOT feature any kind of auto-generation and should
 * only be used in scenarios that don't fall under the other 2 options:
 * - `customState`
 *
 ****
 * ASIDE:
 * The aforementioned "side effects" cover a large area
 * of interactions with other modules
 * A good example would be a setting that utilizes the Electron API
 * when its value changes.
 *
 ****
 * First and foremost, you have to understand what type of setting
 * you intend to add to the app.
 *
 * You'll have to select one of these three scenarios:
 *
 * 1) You just want to add a simple setting that does not actively
 *    interact with the Electron API, `localStorage` or
 *    other parts outside of the settings module.
 * -> Please consult the `state` section.
 *
 * 2) You want to add a more complex setting that interacts
 *    with other parts of the app and tech stack.
 * -> Please consult the `state` and `sideEffectHandlers` sections.
 *
 * 3) You want to add a completely custom state based setting
 *    that does not work like the usual settings.
 * -> Please consult the `state` and `customState` sections.
 *
 ****
 * `state`
 * This object contains settings that have NO SIDE EFFECTS.
 *
 * A getter, mutation and an action function is auto-generated
 * for every setting present in the `state` object.
 * They have the following format (exemplified with setting 'example'):
 *
 * Getter: `getExample` (gets the value from current state)
 * Mutation:
 *   `setExample`
 *     (takes a value
 *      and uses it to update the current state)
 * Action:
 *   `updateExample`
 *     (takes a value,
 *      saves it to the database
 *      and calls `setExample` with it)
 *
 ***
 * `sideEffectHandlers`
 * This object contains the side-effect handlers for settings that have SIDE EFFECTS.
 *
 * Each one of these settings must specify a handler,
 *   which should essentially be a callback of type
 *   `(store, value) => void` (the same as you would use for an `action`)
 *   that deals with the side effects for that setting
 *
 * NOTE: Example implementations of such handlers can be found
 * in the `sideEffectHandlers` object in case
 * the explanation isn't clear enough.
 *
 * All functions auto-generated for settings in `state`
 * (if you haven't read the `state` section, do it now),
 * are also auto-generated for settings in `sideEffectHandlers,
 * with a few key differences (exemplified with setting 'example'):
 *
 * - an additional action is auto-generated:
 *   - `triggerExampleSideEffects`
 *       (triggers the `handler` for that setting;
 *        you'll most likely never call this directly)
 *
 * - the behavior of `updateExample` changes a bit:
 *   - `updateExample`
 *       (saves value to the database,
 *        calls `triggerExampleSideEffects` and calls `setExample`)
 *
 ***
 * `customState`
 * This object contains settings that
 * don't linearly fall under the other two options.
 *
 * No auto-generation of any kind is performed
 * when a setting is added to `customState`
 *
 * You must manually add any getters, mutations and actions to
 * `customGetters`, `customMutations` and `customActions` respectively
 * that you find appropriate for that setting.
 *
 * NOTE:
 * When adding a setting to the `customState`,
 * additional consultation with the FreeTube team is preferred
 * to evaluate if it is truly necessary
 * and to ensure that the implementation works as intended.
 *
 ***
 * `NON_TRANSFERABLE_SETTINGS`
 * This set contains setting keys
 * that should not be exported when a user chooses to "Export settings".
 *
 * When adding a new setting, it should be considered
 * whether this setting can be exported or not. For example, settings
 * that are OS or user specific like paths should not be exported.
 *
 ****
 * ENDING NOTES
 *
 * Only two more things that need mentioning.
 *
 * 1) It's perfectly fine to add extra functionality
 *    to the `customGetters`, `customMutations` and `customActions`,
 *    whether it's related to a setting or just serving as
 *    standalone functionality for the module
 *    (e.g. `grabUserSettings` (standalone action))
 *
 * 2) It's also possible to OVERRIDE auto-generated functionality by
 *    adding functions with the same identifier to
 *    the respective `custom__` object,
 *    but you must have an acceptable reason for doing so.
 ****
 */

// HELPERS
const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1)
const defaultGetterId = settingId => 'get' + capitalize(settingId)
const defaultMutationId = settingId => 'set' + capitalize(settingId)
export const defaultUpdaterId = settingId => 'update' + capitalize(settingId)
const defaultSideEffectsTriggerId = settingId =>
  'trigger' + capitalize(settingId) + 'SideEffects'
/*****/

const state = {
  autoplayPlaylists: true,
  autoplayVideos: true,
  backendFallback: false,
  backendPreference: !process.env.SUPPORTS_LOCAL_API ? 'invidious' : 'local',
  barColor: false,
  checkForUpdates: true,
  baseTheme: 'system',
  mainColor: 'Red',
  secColor: 'Blue',
  defaultAutoplayInterruptionIntervalHours: 3,
  defaultCaptionSettings: '{}',
  defaultInterval: 5,
  defaultPlayback: 1,
  defaultProfile: MAIN_PROFILE_ID,
  defaultQuality: '720',
  defaultSkipInterval: 5,
  defaultViewingMode: 'default',
  defaultVideoFormat: 'dash',
  disableSmoothScrolling: false,
  disableChannelLinks: false,
  displayVideoPlayButton: true,
  enableSearchSuggestions: true,
  enableSubtitlesByDefault: false,
  enterFullscreenOnDisplayRotate: false,
  externalLinkHandling: '',
  externalPlayer: '',
  externalPlayerExecutable: '',
  externalPlayerIgnoreWarnings: false,
  externalPlayerIgnoreDefaultArgs: false,
  externalPlayerCustomArgs: '[]',
  showAddedExternalPlayerCustomArgs: true,
  expandSideBar: false,
  hideActiveSubscriptions: false,
  hideChannelCommunity: false,
  hideChannelHome: false,
  hideChannelPlaylists: false,
  hideChannelReleases: false,
  hideChannelPodcasts: false,
  hideChannelCourses: false,
  hideChannelShows: false,
  hideChannelShorts: false,
  hideChannelSubscriptions: false,
  hideCommentLikes: false,
  hideCommentPhotos: false,
  hideComments: false,
  hideFeaturedChannels: false,
  channelsHidden: '[]',
  forbiddenTitles: '[]',
  showAddedChannelsHidden: true,
  showAddedForbiddenTitles: true,
  hideVideoDescription: false,
  hideLiveChat: false,
  hideLiveStreams: false,
  hideHeaderLogo: false,
  hidePlaylists: false,
  hidePopularVideos: false,
  hideRecommendedVideos: false,
  hideSearchBar: false,
  hideSharingActions: false,
  hideSubscriptionsVideos: false,
  hideSubscriptionsShorts: false,
  hideSubscriptionsLive: false,
  hideSubscriptionsCommunity: false,
  hideTrendingVideos: false,
  hideUnsubscribeButton: false,
  hideUpcomingPremieres: false,
  hideVideoLikesAndDislikes: false,
  hideVideoViews: false,
  hideWatchedSubs: false,
  hideUploader: false,
  unsubscriptionPopupStatus: false,
  hideLabelsSideBar: false,
  hideChapters: false,
  showDistractionFreeTitles: false,
  landingPage: 'subscriptions',
  listType: 'grid',
  maxVideoPlaybackRate: 3,
  onlyShowLatestFromChannel: false,
  onlyShowLatestFromChannelNumber: 1,
  openDeepLinksInNewWindow: false,
  playNextVideo: false,
  proxyHostname: '127.0.0.1',
  proxyPort: '9050',
  proxyUsername: '',
  proxyPassword: '',
  proxyProtocol: 'socks5',
  proxyVideos: !process.env.SUPPORTS_LOCAL_API,
  region: 'US',
  rememberHistory: true,
  rememberSearchHistory: true,
  // 'auto', 'semi-auto', 'never'
  watchedProgressSavingMode: 'auto',
  saveVideoHistoryWithLastViewedPlaylist: true,
  showFamilyFriendlyOnly: false,
  sponsorBlockShowSkippedToast: true,
  sponsorBlockUrl: 'https://sponsor.ajay.app',
  sponsorBlockSponsor: {
    color: 'Red',
    skip: 'autoSkip'
  },
  // fork: self-promotion and interaction are skipped by default, upstream only shows them in the seek bar
  sponsorBlockSelfPromo: {
    color: 'Yellow',
    skip: 'autoSkip'
  },
  sponsorBlockInteraction: {
    color: 'Pink',
    skip: 'autoSkip'
  },
  sponsorBlockIntro: {
    color: 'Cyan',
    skip: 'doNothing'
  },
  sponsorBlockOutro: {
    color: 'Blue',
    skip: 'doNothing'
  },
  sponsorBlockRecap: {
    color: 'Indigo',
    skip: 'doNothing'
  },
  sponsorBlockMusicOffTopic: {
    color: 'Orange',
    skip: 'doNothing'
  },
  sponsorBlockFiller: {
    color: 'Purple',
    skip: 'doNothing'
  },
  tapHighlight: true,
  thumbnailPreference: '',
  blurThumbnails: false,
  useProxy: false,
  userPlaylistSortOrder: 'date_added_descending',
  useRssFeeds: false,
  useSponsorBlock: false,
  videoVolumeMouseScroll: false,
  videoPlaybackRateMouseScroll: false,
  videoSkipMouseScroll: false,
  videoPlaybackRateInterval: 0.25,
  enableScreenshot: false,
  screenshotMode: 'prompt_folder',
  screenshotFormat: 'png',
  screenshotQuality: 95,
  screenshotFolderPath: '',
  screenshotFilenamePattern: '%Y%M%D-%H%N%S',
  settingsSectionSortEnabled: false,
  fetchSubscriptionsAutomatically: true,
  settingsPassword: '',
  // 白い熊 自由動画 UI (skui): theme overrides JSON, shared recent picker
  // colors (max 5), imported external fonts [{name, data(base64), format}]
  skuiTheme: '{}',
  skuiRecentColors: '[]',
  skuiCustomFonts: '[]',
  // grid zoom factor: Ctrl+wheel (desktop) / two-finger pinch (Android)
  skuiGridScale: 1,
  // grid tuning (sliders popup next to the Subscriptions heading):
  // base tile width in px, title font size in px, max title lines
  skuiGridThumbWidth: 262,
  skuiGridTitleSize: 18,
  skuiGridTitleLines: 3,
  // vertical padding of the Profile Select dropdown rows, px
  skuiProfileRowPadding: 2,
  // feed filter (the pill strip in the top bar): set algebra over the profiles,
  // { include: [profileId], exclude: [profileId], caps: { profileId: N }, hideUpcoming,
  // presetId } and the saved presets [{ id, name, include, exclude, caps, hideUpcoming }].
  // View mask only — the active profile stays the write target for subscribing and starring
  skuiFeedFilter: '{}',
  skuiFeedFilterPresets: '[]',
  // what the "All Channels" profile is called in the bubble and the profile lists
  // ('' falls back to the translated name)
  skuiAllChannelsLabel: '全',
  // Similar tab: 'agreement' ranks by how many seeds recommended a video,
  // 'newest' keeps the plain date order; the threshold drops everything below
  // that many agreeing seeds (1 = keep everything)
  skuiSimilarSort: 'agreement',
  skuiSimilarMinAgreement: 1,
  // Device sync (helpers/sync/): history, subscriptions and starred videos merge
  // between the phone and the PC through one published JSON snapshot each. Every
  // value below that names a machine is empty or generic by default — nothing about
  // one particular setup belongs in the repository, and with no host the courier is
  // simply inert.
  skuiSyncEnabled: false,
  // where the phone keeps the two snapshots. A plain path rather than a SAF tree,
  // because ssh has no way to open a document uri
  skuiSyncAndroidDir: '/sdcard/jiyudoga-sync',
  // '' = <electron userData>/sync. Pointing this at a directory something else already
  // synchronises (Syncthing, a mounted share) lets the ssh courier be left switched off
  skuiSyncLocalDir: '',
  // the phone, as the system `ssh` will resolve it — an alias out of ~/.ssh/config,
  // `user@host`, or a bare address. Empty means there is no peer and nothing is sent
  skuiSyncHost: '',
  // 0 = say nothing about the port and let ssh read it from ~/.ssh/config. Passing one
  // unconditionally overrode the config's own Port, and since known_hosts is keyed by
  // host AND port, that turned a familiar phone into an unknown one — "Host key
  // verification failed" under BatchMode, which cannot prompt
  skuiSyncPort: 0,
  // appended to the ssh argv verbatim, e.g. `-i ~/.ssh/id_ed25519`
  skuiSyncSshArgs: '',
  // the phone's directory as the PC must address it; kept apart from
  // skuiSyncAndroidDir because only the phone knows whether its own path still holds
  skuiSyncRemoteDir: '/sdcard/jiyudoga-sync',
  skuiSyncOnStart: true,
  skuiSyncAfterWatch: true,
  // status, written by the sync itself: when it last ran, and how it went
  skuiSyncLastRun: 0,
  skuiSyncLastResult: '',
  // set once the datastores have been copied aside, before the first ever merge
  skuiSyncBackedUp: false,
  // tabs: the open ones as [{ id, path, query, title, scrollY, layout }] and which is active,
  // so closing the app and opening it again lands back on the same set of pages.
  // Only the main window writes this -- a window opened by "Open in a New Window" is a
  // satellite with a single tab and must not overwrite the strip it was opened from
  skuiTabs: '{}',
  // the strip normally appears only once there is a second tab, so one tab looks like
  // the app always did; this pins it open
  skuiTabsAlwaysShow: false,
  // where a tab being opened lands: 'end' at the far right of the strip, so the tabs
  // already open never move, or 'next' immediately after the tab it was opened from
  skuiTabsNewTabPosition: 'end',
  // the 白い熊 UI settings page folds (black-yellow-theme, "Long settings pages"): the section
  // order set by dragging the index chips, and which sections are open — JSON arrays of section
  // keys. Transferable on purpose, so a restore brings the arrangement with the colours
  skuiUiSectionOrder: '[]',
  skuiUiSectionsOpen: '[]',
  // the filter heads (black-yellow-theme, "Filters"): per screen, the order of the group lines
  // and of the chips in each, the pinned filters, and whether the fold-under is open and at
  // which size — see helpers/skuiFilters.js. Transferable like the section order above
  skuiFilterLayout: '{}',
  skuiFilterFold: '{}',
  // the share dialog of the phone: the order of its pills, direct targets, hidden apps and edits,
  // all in one — see helpers/skuiShare.js. Transferable
  skuiShareTargets: '{}',
  // transcripts (白い熊, 2026-12-27): the Anthropic API key and the model that write the
  // readable transcript and summary. The key is in the backup on purpose (白い熊's choice)
  // and never in device sync, which carries no settings
  transcriptApiKey: '',
  transcriptModel: 'claude-opus-5-5',
  // the article reads like a book (白い熊, 2026-12-27): its text size in px, and the ▶ time
  // pills before each paragraph — off unless asked for
  transcriptFontSize: 20,
  // the transcript's line spacing, in per cent of the text size (白い熊, 2026-12-27)
  transcriptLineSpacing: 90,
  transcriptShowTimes: false,
  // The watch page's layout, down to skuiWatchUpNextHeight, belongs to the TAB (`layout` in
  // skuiTabs, 白い熊, 2026-12-30). These hold the one set last in any tab, which a new tab
  // starts with; change them only through `changeWatchLayout` in helpers/skuiTabs.js.
  // the side column: the Transcript fold open, the Up Next fold closed
  skuiWatchTranscriptOpen: true,
  skuiWatchUpNextOpen: false,
  // the side column's width in px when dragged by its handle; 0 = upstream's third
  skuiWatchSideWidth: 0,
  // the side column hidden altogether (白い熊, 2027-01-01): a button at the far right of the
  // top bar brings it back, at the width it had
  skuiWatchSideHidden: false,
  // the watch page keeps the video in place (白い熊, 2026-12-27): its height in px when dragged
  // by the bar under it (0 = upstream's size), the description-and-comments fold, and the
  // height of Up Next's view below the transcript (0 = a third of the column)
  skuiWatchVideoHeight: 0,
  skuiWatchDetailsOpen: true,
  // the bar under the video, dragged up past the top bar, pushes the top bar off the screen so
  // that the video reaches the top (白い熊, 2026-12-27); dragged down, it comes back first
  skuiWatchTopHidden: false,
  skuiWatchUpNextHeight: 0,
  // the side nav's divider (Jami's): its width in px when dragged (0 = upstream's), and
  // whether it is hidden altogether — the ☰ button brings it back, minimized
  skuiSideNavWidth: 0,
  skuiSideNavHidden: false,
  // SAF tree uri of the jisho study-export directory (Android; '' = not chosen yet)
  studyDirectoryTree: '',
  // study-export directory on desktop (set only via the main-process directory picker)
  studyDirectoryPath: '',
  // SAF tree uri of the video download directory (Android; '' = not chosen yet)
  downloadDirectoryTree: '',
  // video download directory on desktop (set only via the main-process directory picker)
  downloadDirectoryPath: '',
  // yt-dlp style output template for downloaded videos
  downloadFilenameTemplate: '%(title)s %(upload_date)s (%(channel)s).%(ext)s',
  // filesystems cap a single path component at 255 bytes
  downloadMaxFilenameBytes: 255,
  // subtitle tracks ticked in the download dialog last time, as comma-separated
  // keys ("ja" manual, "a:ja" auto-generated, "t:ja" auto-translated) — preselected next time
  downloadSubtitleChoice: '',
  useDeArrowTitles: false,
  useDeArrowThumbnails: false,
  deArrowThumbnailGeneratorUrl: 'https://dearrow-thumb.ajay.app',
  sponsorBlockExcludedChannels: '[]',
  sponsorBlockShowExcludedChannels: true,
  // This makes the `favorites` playlist uses as quick bookmark target
  // If the playlist is removed quick bookmark is disabled
  quickBookmarkTargetPlaylistId: 'favorites',
  generalAutoLoadMorePaginatedItemsEnabled: false,
  hideToTrayOnMinimize: false,

  // The settings below have side effects
  currentLocale: 'system',
  defaultInvidiousInstance: '',
  defaultVolume: 1,
  uiScale: 100,
  uiScaleAndroid: 100,
  useUiScale: false,
  userPlaylistsSortBy: 'latest_played_first',
  userHistorySortBy: 'latest_played_first',
}

const sideEffectHandlers = {
  currentLocale: async ({ dispatch }, value) => {
    const fallbackLocale = 'en-US'

    let targetLocale = value
    if (value === 'system') {
      const systemLocaleName = (await getSystemLocale()).replace('_', '-') // ex: en-US
      const systemLocaleSplit = systemLocaleName.split('-') // ex: en
      const targetLocaleOptions = allLocales.filter((locale) => {
        // filter out other languages
        const localeLang = locale.split('-')[0]
        return localeLang.includes(systemLocaleSplit[0])
      }).sort((aLocaleName, bLocaleName) => {
        const aLocale = aLocaleName.split('-') // ex: [en, US]
        const bLocale = bLocaleName.split('-')

        if (aLocaleName === systemLocaleName) { // country & language match, prefer a
          return -1
        } else if (bLocaleName === systemLocaleName) { // country & language match, prefer b
          return 1
        } else if (aLocale.length === 1) { // no country code for a, prefer a
          return -1
        } else if (bLocale.length === 1) { // no country code for b, prefer b
          return 1
        } else { // a & b have different country code from system, sort alphabetically
          return aLocaleName.localeCompare(bLocaleName)
        }
      })

      if (targetLocaleOptions.length > 0) {
        targetLocale = targetLocaleOptions[0]
      } else {
        // Go back to default value if locale is unavailable
        targetLocale = fallbackLocale
        // Translating this string isn't necessary
        // because the user will always see it in the default locale
        // (in this case, English (US))
        showToast(`Locale not found, defaulting to ${fallbackLocale}`)
      }
    }

    const loadPromises = []

    // "es" is used as a fallback for "es-AR" and "es-MX"
    if (targetLocale === 'es-AR' || targetLocale === 'es-MX') {
      loadPromises.push(
        loadLocale('es')
      )
    }

    // "pt" is used as a fallback for "pt-PT" and "pt-BR"
    if (targetLocale === 'pt-PT' || targetLocale === 'pt-BR') {
      loadPromises.push(
        loadLocale('pt')
      )
    }

    loadPromises.push(
      loadLocale(targetLocale)
    )

    await Promise.allSettled(loadPromises)

    i18n.global.locale.value = targetLocale
    await dispatch('getRegionData', targetLocale)
    if (process.env.IS_ANDROID) {
      // shiroikuma: what Kotlin shows by itself (notifications) follows the app's language;
      // empty = "System default", where the native strings follow the device by themselves
      android.setAppLanguage?.(value === 'system' ? '' : targetLocale)
      android.hideSplashScreen()
    }
  },

  defaultInvidiousInstance: ({ commit, rootState }, value) => {
    if (value !== '' && rootState.invidious.currentInvidiousInstance !== value) {
      commit('setCurrentInvidiousInstance', value)
    }
  },

  defaultVolume: (_, value) => {
    sessionStorage.setItem('volume', value)
    value === 0 ? sessionStorage.setItem('muted', 'true') : sessionStorage.setItem('muted', 'false')
    sessionStorage.setItem('defaultVolume', value)
  },

  uiScale: (_, value) => {
    if (process.env.IS_ELECTRON) {
      window.ftElectron.setZoomFactor(value / 100)
    }
  },

  maxVideoPlaybackRate: ({ dispatch, state }, value) => {
    if (state.defaultPlayback > value) {
      dispatch('updateDefaultPlayback', value)
    }
  },

  videoPlaybackRateInterval: ({ dispatch, state }, value) => {
    const correctedDefaultPlaybackRate = value * Math.round(state.defaultPlayback / value)

    if (state.defaultPlayback !== correctedDefaultPlaybackRate) {
      dispatch('updateDefaultPlayback', correctedDefaultPlaybackRate)
    }
  },

  uiScaleAndroid: (_, value) => {
    if (process.env.IS_ANDROID) {
      if (state.useUiScale) {
        android.setScale(value)
      }
    }
  },

  useUiScale: (_, value) => {
    if (process.env.IS_ANDROID) {
      if (value) {
        android.setScale(state.uiScaleAndroid)
      } else {
        android.setScale(0)
      }
    }
  }
}

const settingsWithSideEffects = Object.keys(sideEffectHandlers)

export const NON_TRANSFERABLE_SETTINGS = new Set([
  // study-export and download directories are machine/device specific
  'studyDirectoryTree',
  'studyDirectoryPath',
  'downloadDirectoryTree',
  'downloadDirectoryPath',
  // device sync: every one of these describes THIS machine or its view of the other
  // one, so carrying them into a backup would teach the far device to sync with itself
  'skuiSyncAndroidDir',
  'skuiSyncLocalDir',
  'skuiSyncHost',
  'skuiSyncPort',
  'skuiSyncSshArgs',
  'skuiSyncRemoteDir',
  'skuiSyncLastRun',
  'skuiSyncLastResult',
  'skuiSyncBackedUp',
  // which pages this device happens to have open right now -- session state, not settings
  'skuiTabs',
  /* Depends on process.env.IS_ELECTRON */
  // ProxySettings
  'useProxy',
  'proxyProtocol',
  'proxyHostname',
  'proxyPort',
  'proxyUsername',
  'proxyPassword',
  // ExternalPlayerSettings
  'externalPlayer',
  'externalPlayerExecutable',
  'externalPlayerIgnoreWarnings',
  'externalPlayerIgnoreDefaultArgs',
  'externalPlayerCustomArgs',
  'showAddedExternalPlayerCustomArgs',
  // Others
  'disableSmoothScrolling',
  'hideToTrayOnMinimize',
  'screenshotAskPath',
  'screenshotFolderPath',

  /* Depends on process.env.SUPPORTS_LOCAL_API */
  'backendFallback',
  'backendPreference',
  'proxyVideos',
])

const customState = {
}

const customGetters = {
  getDefaultPlayback(state) {
    return Math.round((state['defaultPlayback'] + Number.EPSILON) * 100) / 100
  },

  getChannelsHiddenIdSet(state) {
    const channelsHidden = JSON.parse(state.channelsHidden)

    /** @type {Set<string>} */
    const set = new Set()

    for (const channel of channelsHidden) {
      // Legacy support
      if (typeof channel === 'string') {
        set.add(channel)
      } else if (typeof channel.name === 'string') {
        set.add(channel.name)
      }
    }

    return set
  }
}

const customMutations = {}

const customActions = {
  grabUserSettings: async ({ commit, dispatch, state }) => {
    try {
      const userSettings = await DBSettingHandlers.find()

      const mutationIds = Object.keys(mutations)

      const alreadyTriggeredSideEffects = []

      for (const { _id, value } of userSettings) {
        if (settingsWithSideEffects.includes(_id)) {
          dispatch(defaultSideEffectsTriggerId(_id), value)
          alreadyTriggeredSideEffects.push(_id)
        }

        if (mutationIds.includes(defaultMutationId(_id))) {
          commit(defaultMutationId(_id), value)
        }
      }

      for (const _id of settingsWithSideEffects) {
        if (!alreadyTriggeredSideEffects.includes(_id)) {
          dispatch(defaultSideEffectsTriggerId(_id), state[_id])
        }
      }
    } catch (errMessage) {
      console.error(errMessage)
    }
  },

  // Should be a root action, but we'll tolerate
  setupListenersToSyncWindows: ({ commit, dispatch }) => {
    if (process.env.IS_ELECTRON) {
      window.ftElectron.handleSyncSettings((event, data) => {
        switch (event) {
          case SyncEvents.GENERAL.UPSERT:
            if (settingsWithSideEffects.includes(data._id)) {
              dispatch(defaultSideEffectsTriggerId(data._id), data.value)
            }

            commit(defaultMutationId(data._id), data.value)
            break

          default:
            console.error('settings: invalid sync event received')
        }
      })

      window.ftElectron.handleSyncHistory((event, data) => {
        switch (event) {
          case SyncEvents.GENERAL.UPSERT:
            commit('upsertToHistoryCache', data)
            break

          case SyncEvents.GENERAL.OVERWRITE: {
            const byId = {}
            data.forEach(video => {
              byId[video.videoId] = video
            })

            // It comes pre-sorted, so we don't have to sort it here
            commit('setHistoryCacheSorted', data)
            commit('setHistoryCacheById', byId)
            break
          }

          case SyncEvents.HISTORY.UPDATE_WATCH_PROGRESS:
            commit('updateRecordWatchProgressInHistoryCache', data)
            break

          case SyncEvents.HISTORY.UPDATE_PLAYLIST:
            commit('updateRecordLastViewedPlaylistIdInHistoryCache', data)
            break

          case SyncEvents.GENERAL.DELETE:
            commit('removeFromHistoryCacheById', data)
            break

          case SyncEvents.GENERAL.DELETE_ALL:
            commit('setHistoryCacheSorted', [])
            commit('setHistoryCacheById', {})
            break

          default:
            console.error('history: invalid sync event received')
        }
      })

      window.ftElectron.handleSyncSearchHistory((event, data) => {
        switch (event) {
          case SyncEvents.GENERAL.UPSERT:
            commit('upsertSearchHistoryEntryToList', data)
            break

          case SyncEvents.GENERAL.OVERWRITE:
            // It comes pre-sorted, so we don't have to sort it here
            commit('setSearchHistoryEntries', data)
            break

          case SyncEvents.GENERAL.DELETE:
            commit('removeSearchHistoryEntryFromList', data)
            break

          case SyncEvents.GENERAL.DELETE_ALL:
            commit('setSearchHistoryEntries', [])
            break

          default:
            console.error('search history: invalid sync event received')
        }
      })

      window.ftElectron.handleSyncProfiles((event, data) => {
        switch (event) {
          case SyncEvents.GENERAL.CREATE:
            commit('addProfileToList', data)
            break

          case SyncEvents.GENERAL.UPSERT:
            commit('upsertProfileToList', data)
            break

          case SyncEvents.PROFILES.ADD_CHANNEL:
            commit('addChannelToProfiles', data)
            break

          case SyncEvents.PROFILES.REMOVE_CHANNEL:
            commit('removeChannelFromProfiles', data)
            break

          case SyncEvents.GENERAL.DELETE:
            commit('removeProfileFromList', data)
            break

          default:
            console.error('profiles: invalid sync event received')
        }
      })

      window.ftElectron.handleSyncPlaylists((event, data) => {
        switch (event) {
          case SyncEvents.GENERAL.CREATE:
            commit('addPlaylists', data)
            break

          case SyncEvents.GENERAL.DELETE:
            commit('removePlaylist', data)
            break

          case SyncEvents.GENERAL.UPSERT:
            commit('upsertPlaylistToList', data)
            break

          case SyncEvents.PLAYLISTS.UPSERT_VIDEO:
            commit('addVideo', data)
            break

          case SyncEvents.PLAYLISTS.UPSERT_VIDEOS:
            commit('addVideos', data)
            break

          case SyncEvents.PLAYLISTS.DELETE_VIDEO:
            commit('removeVideo', data)
            break

          case SyncEvents.PLAYLISTS.DELETE_VIDEOS:
            commit('removeVideos', data)
            break

          default:
            console.error('playlists: invalid sync event received')
        }
      })

      window.ftElectron.handleSyncSubscriptionCache((event, data) => {
        switch (event) {
          case SyncEvents.SUBSCRIPTION_CACHE.UPDATE_VIDEOS_BY_CHANNEL:
            commit('updateVideoCacheByChannel', data)
            break

          case SyncEvents.SUBSCRIPTION_CACHE.UPDATE_LIVE_STREAMS_BY_CHANNEL:
            commit('updateLiveCacheByChannel', data)
            break

          case SyncEvents.SUBSCRIPTION_CACHE.UPDATE_SHORTS_BY_CHANNEL:
            commit('updateShortsCacheByChannel', data)
            break

          case SyncEvents.SUBSCRIPTION_CACHE.UPDATE_SHORTS_WITH_CHANNEL_PAGE_SHORTS_BY_CHANNEL:
            commit('updateShortsCacheWithChannelPageShorts', data)
            break

          case SyncEvents.SUBSCRIPTION_CACHE.UPDATE_COMMUNITY_POSTS_BY_CHANNEL:
            commit('updatePostsCacheByChannel', data)
            break

          case SyncEvents.GENERAL.DELETE_MULTIPLE:
            commit('clearCachesForManyChannels', data)
            break

          case SyncEvents.GENERAL.DELETE_ALL:
            commit('clearCaches', data)
            break

          default:
            console.error('subscription-cache: invalid sync event received')
        }
      })
    }
  }
}

/**********************/
/*
 * DO NOT TOUCH ANYTHING BELOW
 * (unless you plan to change the architecture of this module)
 */

const getters = {}
const mutations = {}
const actions = {}

// Build default getters, mutations and actions for every setting id
for (const settingId of Object.keys(state)) {
  const getterId = defaultGetterId(settingId)
  const mutationId = defaultMutationId(settingId)
  const updaterId = defaultUpdaterId(settingId)

  getters[getterId] = (state) => state[settingId]
  mutations[mutationId] = (state, value) => { state[settingId] = value }

  if (settingsWithSideEffects.includes(settingId)) {
    const triggerId = defaultSideEffectsTriggerId(settingId)

    // If setting has side effects, generate action to handle them
    actions[triggerId] = sideEffectHandlers[settingId]

    actions[updaterId] = async ({ commit, dispatch }, value) => {
      try {
        await DBSettingHandlers.upsert(settingId, value)

        dispatch(triggerId, value)

        commit(mutationId, value)
      } catch (errMessage) {
        console.error(errMessage)
      }
    }
  } else {
    actions[updaterId] = async ({ commit }, value) => {
      try {
        await DBSettingHandlers.upsert(settingId, value)

        commit(mutationId, value)
      } catch (errMessage) {
        console.error(errMessage)
      }
    }
  }
}

// Add all custom data/logic to their respective objects
Object.assign(state, customState)
Object.assign(getters, customGetters)
Object.assign(mutations, customMutations)
Object.assign(actions, customActions)

export default {
  state,
  getters,
  actions,
  mutations
}
