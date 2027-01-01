import { defineComponent, shallowRef } from 'vue'
import { isNavigationFailure, NavigationFailureType } from 'vue-router'
import { mapActions, mapMutations } from 'vuex'
import shaka from 'shaka-player'
import { Utils, YTNodes } from 'youtubei.js'
import FtLoader from '../../components/FtLoader/FtLoader.vue'
import FtShakaVideoPlayer from '../../components/FtShakaVideoPlayer/FtShakaVideoPlayer.vue'
import WatchVideoInfo from '../../components/WatchVideoInfo/WatchVideoInfo.vue'
import WatchVideoChapters from '../../components/WatchVideoChapters/WatchVideoChapters.vue'
import WatchVideoDescription from '../../components/WatchVideoDescription/WatchVideoDescription.vue'
import CommentSection from '../../components/CommentSection/CommentSection.vue'
import WatchVideoLiveChat from '../../components/WatchVideoLiveChat/WatchVideoLiveChat.vue'
import WatchVideoPlaylist from '../../components/WatchVideoPlaylist/WatchVideoPlaylist.vue'
import WatchVideoRecommendations from '../../components/WatchVideoRecommendations/WatchVideoRecommendations.vue'
import FtAgeRestricted from '../../components/FtAgeRestricted/FtAgeRestricted.vue'
import SkuiDownloadProgress from '../../components/SkuiDownloadProgress.vue'
import SkuiAccountCookies from '../../components/SkuiAccountCookies.vue'
import SkuiDownloadOptions from '../../components/SkuiDownloadOptions.vue'
import SkuiTranscript from '../../components/SkuiTranscript/SkuiTranscript.vue'
import SkuiWatchFold from '../../components/SkuiTranscript/SkuiWatchFold.vue'
import { calculateColorLuminance } from '../../helpers/colors'
import {
  buildChaptersVttFile,
  buildVTTFileLocally,
  copyToClipboard,
  extractNumberFromString,
  formatDurationAsTimestamp,
  formatNumber,
  formatSubscriberCount,
  throttle,
  getLocalesWithFallback,
  showToast
} from '../../helpers/utils'
import {
  generateFreshContentPoToken,
  getLocalVideoInfo,
  mapLocalLegacyFormat,
  parseLocalSubscriberCount,
  parseLocalTextRuns,
  parseLocalWatchNextVideo
} from '../../helpers/api/local'
import {
  convertInvidiousToLocalFormat,
  generateInvidiousDashManifestLocally,
  getProxyUrl,
  invidiousGetVideoInformation,
  mapInvidiousLegacyFormat,
  youtubeImageUrlToInvidious
} from '../../helpers/api/invidious'
import { getOriginalTitle } from '../../helpers/originalTitles'
import { scheduleSync } from '../../helpers/sync/index'
import { changeWatchLayout, lastWatchLayout, tabsState } from '../../helpers/skuiTabs'
import { sortCaptions } from '../../helpers/player/utils'
import { MANIFEST_TYPE_SABR } from '../../helpers/player/SabrManifestParser'
import { createUnplayableFormatFilter, isPlayableMimeType } from '../../helpers/player/codecSupport'
import { useI18n } from 'vue-i18n'
import { isMusicTrack, parseMusicTags } from '../../helpers/download-music'
import { diagError } from '../../helpers/diag'
import { TranscriptError, loadTranscript, makeTranscript, transcriptToMarkdown } from '../../helpers/transcript'

/**
 * @typedef {{
 *   url: string,
 *   poToken: string,
 *   refreshPoToken?: () => Promise<string>,
 *   ustreamerConfig: string,
 *   clientInfo: {
 *     clientName: number,
 *     clientVersion: string,
 *     osName: string,
 *     osVersion: string
 *   }
 * }} SabrData
 */
import {
  createMediaSession
} from '../../helpers/android/media-session'
import android from 'android'

const MANIFEST_TYPE_DASH = 'application/dash+xml'
const MANIFEST_TYPE_HLS = 'application/x-mpegurl'
const UNAVAILABLE_VIDEO_THUMBNAILS = {
  light: 'https://www.youtube.com/img/desktop/unavailable/unavailable_video.png',
  dark: 'https://www.youtube.com/img/desktop/unavailable/unavailable_video_dark_theme.png'
}

/** px, what always stays of the side column while it is not hidden: its handle */
const SIDE_HANDLE_WIDTH = 10

/** px, the bar under the video with its margins: what always stays in view below the video */
const VIDEO_BAR_HEIGHT = 18

export default defineComponent({
  name: 'Watch',
  components: {
    'ft-loader': FtLoader,
    'ft-shaka-video-player': FtShakaVideoPlayer,
    'watch-video-info': WatchVideoInfo,
    'watch-video-chapters': WatchVideoChapters,
    'watch-video-description': WatchVideoDescription,
    CommentSection,
    'watch-video-live-chat': WatchVideoLiveChat,
    'watch-video-playlist': WatchVideoPlaylist,
    'watch-video-recommendations': WatchVideoRecommendations,
    'ft-age-restricted': FtAgeRestricted,
    SkuiAccountCookies,
    SkuiDownloadProgress,
    SkuiDownloadOptions,
    SkuiTranscript,
    SkuiWatchFold
  },
  beforeRouteLeave: async function (to, from, next) {
    this.handleRouteChange()
    window.removeEventListener('beforeunload', this.handleWatchProgressAutoSave)
    document.removeEventListener('keydown', this.resetAutoplayInterruptionTimeout)
    document.removeEventListener('click', this.resetAutoplayInterruptionTimeout)

    if (this.$refs.player) {
      await this.destroyPlayer()
    }

    next()
  },
  setup: function () {
    const { t, locale } = useI18n()

    const liveChat = shallowRef(null)

    return { t, currentLocale: locale, liveChat }
  },
  data: function () {
    return {
      startNextVideoInFullscreen: false,
      previousHistoryOffset: 1,
      startNextVideoInFullwindow: false,
      startNextVideoInPip: false,
      isLoading: true,
      isPlaylistDragging: false,
      firstLoad: true,
      /*
       * Which load of this page is the live one.
       *
       * Loading a video is a long walk of awaits, and a second one can be asked for while the
       * first is still walking: close the tab that is playing and the tab beside it starts
       * loading, then click another tab and that one starts loading too -- both into this one
       * component, which owns one player, one media session and one set of page state. The
       * loser used to finish last and win, so the video that played was the tab 白い熊 had just
       * left (白い熊, 2026-09-26).
       *
       * Every reload takes the next number and carries it through its awaits; a load that finds
       * the number has moved on hands over instead of writing a video nobody asked for into the
       * page that replaced it.
       */
      loadGeneration: 0,
      /** the teardown of the current player while it is in flight; see `destroyPlayer` */
      playerTeardown: null,
      useTheatreMode: false,
      videoPlayerLoaded: false,
      isFamilyFriendly: false,
      isLive: false,
      isLiveContent: false,
      isUpcoming: false,
      isPostLiveDvr: false,
      isUnlisted: false,
      upcomingTimestamp: null,
      upcomingTimeLeft: null,
      /** @type {'dash' | 'audio' | 'legacy'} */
      activeFormat: 'legacy',
      /** Last position the player reported while it was healthy. See `onPlayerTimeUpdate`. */
      lastKnownPlaybackPosition: 0,
      thumbnail: '',
      videoId: '',
      videoTitle: '',
      videoDescription: '',
      videoDescriptionHtml: '',
      // raw plain description (basic_info/Invidious) for the jisho study export
      plainVideoDescription: '',
      // `videoDetails.musicVideoType` (local API only): MUSIC_VIDEO_TYPE_ATV is a YouTube Music track
      musicVideoType: null,
      studyExportRunning: false,
      // the player's position, for the sentence the transcript marks
      transcriptTime: 0,
      /**
       * The layout of the tab this page is shown in. Held here, not read from the active tab,
       * so that a page being left keeps its own sizes until it is gone.
       * @type {import('../../helpers/skuiTabs').WatchLayout | null}
       */
      tabLayout: tabsState.shownLayout,
      // the side column's width while its handle is being dragged
      sideWidthDrag: null,
      videoHeightDrag: null,
      upNextHeightDrag: null,
      // where the page starts below the top bar and the tab strip: it fills the rest of the
      // window and scrolls inside itself, so the video can stay in place
      watchTop: 96,
      watchBaseTop: 96,
      // how far the top bar is pushed off the screen while the bar under the video is dragged
      topHiddenDrag: null,
      appliedTopHidden: 0,
      watchBottom: 36,
      // the download dialog's transcript tick: 'saved' | 'make' | 'no-key' | 'none'
      downloadTranscriptState: 'none',
      /** @type {{ stage: string, fraction: number, received: number, total: number, fileName: string, message: string } | null} */
      downloadState: null,
      // the dialog shown before every download: quality, languages, subtitles, save directory
      downloadOptionsPicker: false,
      /** @type {'missing' | 'expired' | null} */
      accountCookiesDialog: null,
      /** @type {AbortController | null} */
      downloadAbort: null,
      license: '',
      videoViewCount: 0,
      videoLikeCount: 0,
      videoDislikeCount: 0,
      videoLengthSeconds: 0,
      videoChapters: [],
      videoCurrentChapterIndex: 0,
      /** @type {'chapters' | 'keyMoments'} */
      videoChaptersKind: 'chapters',
      channelName: '',
      channelThumbnail: '',
      channelId: '',
      channelSubscriptionCountText: '',
      videoPublished: 0,
      premiereDate: undefined,
      videoStoryboardSrc: '',
      /** @type {string|null} */
      manifestSrc: null,
      /** @type {(MANIFEST_TYPE_DASH|MANIFEST_TYPE_HLS|MANIFEST_TYPE_SABR)} */
      manifestMimeType: MANIFEST_TYPE_DASH,
      /** @type {SabrData | null} */
      sabrData: null,
      // the SABR session's adaptive formats, for the download button (frozen, not reactive)
      sabrFormats: [],
      legacyFormats: [],
      // adaptive (video-only / audio-only) formats, kept for the download
      // button; empty when the session serves playback over SABR, which hands
      // out no directly fetchable URLs
      adaptiveFormats: [],
      captions: [],
      /** @type {import('youtubei.js').Misc.Format[]} */
      hlsAudioMetadata: [],
      /** @type {'EQUIRECTANGULAR' | 'EQUIRECTANGULAR_THREED_TOP_BOTTOM' | 'MESH'| null} */
      vrProjection: null,
      autoplayNextRecommendedVideo: false,
      autoplayNextPlaylistVideo: false,
      recommendedVideos: [],
      watchingPlaylist: false,
      playlistId: '',
      playlistType: '',
      playlistItemId: null,
      /** @type {number|null} */
      timestamp: null,
      // This should never be saved into history
      /** @type {number|null} */
      oneTimeTimestamp: null,
      playNextTimeout: null,
      playNextCountDownIntervalId: null,
      blockVideoAutoplay: false,
      autoplayInterruptionTimeout: null,
      playabilityStatus: '',
      totalAdTimeSeconds: 0,
      adEndTimeUnixMs: 0,

      onMountedRun: false,

      // error handling/messages
      /** @type {string|null} */
      errorMessage: null,
      /** @type {string[]|null} */
      customErrorIcon: null,
      thumbnailOnly: false,
      videoGenreIsMusic: false,
      contentDisclosures: null,
      /** @type {Date|null} */
      streamingDataExpiryDate: null,
      // The video whose refused streaming session (HTTP 401) we have already rebuilt once.
      // Held as an id rather than a flag because the rebuild goes through `reloadView`, which
      // resets the state of the video it is reloading: a flag would either be wiped by the
      // very reload it guards, or survive into the next video and suppress its first rebuild.
      /** @type {string|null} */
      unauthorizedReloadVideoId: null,
      currentPlaybackRate: null,
    }
  },
  computed: {
    /** the tab's own layout; the one set last while there are no tabs yet */
    layout: function () {
      return this.tabLayout ?? lastWatchLayout()
    },

    transcriptOpen: function () {
      return this.layout.transcriptOpen
    },

    /** px the top bar is pushed off the screen */
    topHidden: function () {
      if (this.topHiddenDrag !== null) { return this.topHiddenDrag }
      return this.layout.topHidden ? this.watchBaseTop : 0
    },

    videoHeight: function () {
      return this.videoHeightDrag ?? this.layout.videoHeight
    },

    detailsOpen: function () {
      return this.layout.detailsOpen
    },

    upNextHeight: function () {
      return this.upNextHeightDrag ?? this.layout.upNextHeight
    },

    /** the page's own measures, as CSS variables on the layout */
    layoutStyle: function () {
      const style = {
        '--skui-watch-top': `${this.watchTop}px`,
        '--skui-watch-bottom': `${this.watchBottom}px`
      }
      if (this.sideSized) { style['--skui-side-width'] = `${this.sideWidth}px` }
      if (this.videoHeight > 0) {
        // never so tall that the bar under it leaves the window, however low that is
        style['--skui-video-height'] = `min(${this.videoHeight}px, calc(100dvb - var(--skui-watch-top) - var(--skui-watch-bottom) - ${VIDEO_BAR_HEIGHT}px))`
      }
      if (this.upNextHeight > 0) { style['--skui-upnext-height'] = `${this.upNextHeight}px` }
      return style
    },

    sideWidth: function () {
      if (this.sideWidthDrag !== null) { return this.sideWidthDrag }
      return this.layout.sideWidth
    },

    /** the column has a width of its own, not upstream's third */
    sideSized: function () {
      return this.sideWidth > 0
    },

    /** there is a column beside the video, for the top bar's button */
    hasSideColumn: function () {
      return this.theatrePossible && !this.useTheatreMode
    },

    upNextOpen: function () {
      return this.layout.upNextOpen
    },

    // a YouTube Music track: the download saves the song alone, as Ogg Opus (.opus)
    isMusicTrack: function () {
      return isMusicTrack({ musicVideoType: this.musicVideoType, channel: this.channelName, description: this.plainVideoDescription })
    },
    historyEntry: function () {
      return this.$store.getters.getHistoryCacheById[this.videoId]
    },
    historyEntryExists: function () {
      return typeof this.historyEntry !== 'undefined'
    },
    rememberHistory: function () {
      return this.$store.getters.getRememberHistory
    },
    watchedProgressSavingEnabled: function () {
      return this.$store.getters.getWatchedProgressSavingMode !== 'never'
    },
    autosaveWatchedProgress: function () {
      return this.$store.getters.getWatchedProgressSavingMode === 'auto'
    },
    saveVideoHistoryWithLastViewedPlaylist: function () {
      return this.$store.getters.getSaveVideoHistoryWithLastViewedPlaylist
    },
    backendPreference: function () {
      return this.$store.getters.getBackendPreference
    },
    backendFallback: function () {
      return this.$store.getters.getBackendFallback
    },
    currentInvidiousInstanceUrl: function () {
      return this.$store.getters.getCurrentInvidiousInstanceUrl
    },
    proxyVideos: function () {
      return this.$store.getters.getProxyVideos
    },
    defaultAutoplayInterruptionIntervalHours: function () {
      return this.$store.getters.getDefaultAutoplayInterruptionIntervalHours
    },
    defaultInterval: function () {
      return this.$store.getters.getDefaultInterval
    },
    defaultViewingMode: function () {
      return this.$store.getters.getDefaultViewingMode
    },
    defaultVideoFormat: function () {
      return this.$store.getters.getDefaultVideoFormat
    },
    autoplayEnabled: function () {
      return this.watchingPlaylist ? this.autoplayNextPlaylistVideo : this.autoplayNextRecommendedVideo
    },
    thumbnailPreference: function () {
      return this.$store.getters.getThumbnailPreference
    },
    autoplayNextRecommendedVideoByDefault: function () {
      return this.$store.getters.getPlayNextVideo
    },
    autoplayNextPlaylistVideoByDefault: function () {
      return this.$store.getters.getAutoplayPlaylists
    },
    hideRecommendedVideos: function () {
      return this.$store.getters.getHideRecommendedVideos
    },
    hideLiveChat: function () {
      return this.$store.getters.getHideLiveChat
    },
    hideComments: function () {
      return this.$store.getters.getHideComments
    },
    hideVideoDescription: function () {
      return this.$store.getters.getHideVideoDescription
    },
    showFamilyFriendlyOnly: function () {
      return this.$store.getters.getShowFamilyFriendlyOnly
    },
    hideChannelSubscriptions: function () {
      return this.$store.getters.getHideChannelSubscriptions
    },
    hideVideoLikesAndDislikes: function () {
      return this.$store.getters.getHideVideoLikesAndDislikes
    },
    theatrePossible: function () {
      return !this.hideRecommendedVideos || (!this.hideLiveChat && this.isLive) || this.watchingPlaylist
    },
    autoplayPossible: function () {
      return (!this.watchingPlaylist && !this.hideRecommendedVideos && !!this.nextRecommendedVideo) ||
      (this.watchingPlaylist && !this.$refs.watchVideoPlaylist?.shouldStopDueToPlaylistEnd)
    },
    hideChapters: function () {
      return this.$store.getters.getHideChapters
    },
    channelsHiddenIdSet() {
      return this.$store.getters.getChannelsHiddenIdSet
    },
    forbiddenTitles() {
      return JSON.parse(this.$store.getters.getForbiddenTitles.toLowerCase())
    },
    isUserPlaylistRequested: function () {
      return this.$route.query.playlistType === 'user'
    },
    userPlaylistsReady: function () {
      return this.$store.getters.getPlaylistsReady
    },
    selectedUserPlaylist: function () {
      if (this.playlistId == null || this.playlistId === '') { return null }
      if (!this.isUserPlaylistRequested) { return null }

      return this.$store.getters.getPlaylist(this.playlistId)
    },
    nextRecommendedVideo: function () {
      return this.recommendedVideos.find((video) =>
        !this.isHiddenVideo(this.forbiddenTitles, this.channelsHiddenIdSet, video)
      )
    },
    startTimeSeconds: function () {
      if (this.isLoading || this.isLive) {
        return null
      }

      if (this.oneTimeTimestamp !== null && this.oneTimeTimestamp < this.videoLengthSeconds) {
        return this.oneTimeTimestamp
      } else if (this.timestamp !== null && this.timestamp < this.videoLengthSeconds) {
        return this.timestamp
      } else if (this.watchedProgressSavingEnabled && this.historyEntryExists) {
        // For UX consistency, no progress reading if writing disabled

        /** @type {number} */
        const watchProgress = this.historyEntry.watchProgress

        if (watchProgress > 0 && watchProgress < this.videoLengthSeconds - 2) {
          return watchProgress
        }
      }

      return null
    },

    canSaveWatchProgress() {
      if (this.isUpcoming || this.isLive) { return false }

      // `this.$refs.player?.hasLoaded` cannot be used in computed property
      return !this.isLoading
    },

    chaptersSrc() {
      if (this.videoChapters.length > 0) {
        const vttText = buildChaptersVttFile(this.videoChapters)

        return `data:text/vtt,${encodeURIComponent(vttText)}`
      } else {
        return ''
      }
    }
  },
  watch: {
    async $route() {
      // a new video starts at the top of the page's own scroll view
      if (this.$refs.videoLayout) {
        this.$refs.videoLayout.scrollTop = 0
      }
      await this.reloadView()
      this.$nextTick(this.measureWatchTop)
    },

    isLoading() {
      this.$nextTick(this.measureWatchTop)
    },

    topHidden: {
      handler: 'applyTopHidden',
      immediate: true
    },
    userPlaylistsReady() {
      this.onMountedDependOnLocalStateLoading()
    },
    async thumbnail() {
      if (process.env.IS_ANDROID) {
        createMediaSession(this.videoTitle, this.channelName, this.videoLengthSeconds * 1000, this.thumbnail)
      }
    }
  },
  created: function () {
    this.$watch(() => tabsState.shownLayout, this.adoptTabLayout)
    this.$watch('hasSideColumn', (has) => { tabsState.sideColumn = has }, { immediate: true })
    this.videoId = this.$route.params.id
    this.activeFormat = this.defaultVideoFormat
    // So that the value for this session remains unchanged even if setting changed
    this.autoplayNextRecommendedVideo = this.autoplayNextRecommendedVideoByDefault
    this.autoplayNextPlaylistVideo = this.autoplayNextPlaylistVideoByDefault

    this.checkIfTimestamp()
    this.currentPlaybackRate = this.$store.getters.getDefaultPlayback
  },
  mounted: function () {
    this.$nextTick(this.measureWatchTop)
    window.addEventListener('resize', this.measureWatchTop)
    window.addEventListener('media-next', this.mediaNext)
    window.addEventListener('media-previous', this.mediaPrevious)
    window.addEventListener('media-seek', this.mediaSeek)
    this.onMountedDependOnLocalStateLoading()
  },
  beforeUnmount() {
    tabsState.sideColumn = false
    // the top bar belongs to every other page
    document.body.classList.remove('skuiTopHiding')
    document.body.style.removeProperty('--skui-top-hidden')
    window.removeEventListener('resize', this.measureWatchTop)
    if (process.env.IS_ANDROID) {
      window.removeEventListener('media-next', this.mediaNext)
      window.removeEventListener('media-previous', this.mediaPrevious)
      window.removeEventListener('media-seek', this.mediaSeek)
      android.cancelMediaNotification()
    }
  },
  methods: {
    async reloadView() {
      // Upstream guards this with an `isReloadingView` flag that DROPS a reload arriving while
      // one is running (#10131). Ours hands over to the newer one instead, which also ends the
      // double load that fix is for -- the first call stops after tearing the player down.
      const generation = ++this.loadGeneration

      await this.handleRouteChange()

      if (this.$refs.player) {
        await this.destroyPlayer()
      }

      // tearing the player down is a wait of its own, and another route change can arrive
      // inside it -- the newer one is the one that was asked for last, so hand over to it
      if (this.loadGeneration !== generation) { return }

      // react to route changes...
      this.videoId = this.$route.params.id
      this.resetVideoState()

      this.firstLoad = true
      this.videoPlayerLoaded = false
      this.activeFormat = this.defaultVideoFormat

      this.checkIfTimestamp()
      this.checkIfPlaylist()
      this.setViewingModeOnRouteChange()

      switch (this.backendPreference) {
        case 'local':
          await this.getVideoInformationLocal()
          break
        case 'invidious':
          this.getVideoInformationInvidious()
          break
      }
    },

    resetVideoState: function () {
      this.isLoading = true
      this.isFamilyFriendly = false
      this.isLive = false
      this.liveChat = null
      this.isLiveContent = false
      this.isUpcoming = false
      this.isPostLiveDvr = false
      this.isUnlisted = false
      this.upcomingTimestamp = null
      this.upcomingTimeLeft = null
      this.thumbnail = ''
      this.videoTitle = ''
      this.videoDescription = ''
      this.videoDescriptionHtml = ''
      this.license = ''
      this.contentDisclosures = null
      this.videoViewCount = 0
      this.videoLikeCount = 0
      this.videoDislikeCount = 0
      this.videoLengthSeconds = 0
      this.videoChapters = []
      this.videoCurrentChapterIndex = 0
      this.videoChaptersKind = 'chapters'
      this.channelName = ''
      this.channelThumbnail = ''
      this.channelId = ''
      this.channelSubscriptionCountText = ''
      this.videoPublished = 0
      this.premiereDate = undefined
      this.videoStoryboardSrc = ''
      this.manifestSrc = null
      this.manifestMimeType = MANIFEST_TYPE_DASH
      this.sabrData = null
      this.sabrFormats = []
      this.musicVideoType = null
      this.accountCookiesDialog = null
      this.legacyFormats = []
      this.adaptiveFormats = []
      this.captions = []
      this.vrProjection = null
      this.recommendedVideos = []
      this.playabilityStatus = ''
      this.adEndTimeUnixMs = 0
      this.errorMessage = null
      this.thumbnailOnly = false
      this.customErrorIcon = null
      this.videoGenreIsMusic = false
      this.streamingDataExpiryDate = null
      this.updateTitle()
    },

    mediaSeek({ position }) {
      this.$refs.player.setCurrentTime(position / 1000)
    },
    mediaNext() {
      this.previousHistoryOffset = 1
      if (this.playlistId != null) {
        // Let `watchVideoPlaylist` handle end of playlist, no countdown needed
        this.$refs.watchVideoPlaylist.playNextVideo()
        return
      }
      let nextVideoId = null
      if (!this.watchingPlaylist) {
        const forbiddenTitles = this.forbiddenTitles
        const channelsHidden = this.channelsHidden
        nextVideoId = this.recommendedVideos.find((video) =>
          !this.isHiddenVideo(forbiddenTitles, channelsHidden, video)
        )?.videoId
        if (!nextVideoId) {
          return
        }
      }
      this.$router.push({
        path: `/watch/${nextVideoId}`
      })
    },
    mediaPrevious() {
      if (this.playlistId != null) {
        if (this.$refs.watchVideoPlaylist.videoIndexInPlaylistItems === 0) {
          // don't do anything
          return
        }
        // Let `watchVideoPlaylist` handle end of playlist, no countdown needed
        this.$refs.watchVideoPlaylist.playPreviousVideo()
        return
      }
      this.$router.push({
        path: `/watch/${this.$store.getters.getHistoryCacheSorted[this.previousHistoryOffset].videoId}`
      })
      this.previousHistoryOffset++
    },
    onMountedDependOnLocalStateLoading() {
      // Prevent running twice
      if (this.onMountedRun) { return }
      // Stuff that require user playlists to be ready
      if (this.isUserPlaylistRequested && !this.userPlaylistsReady) { return }

      this.onMountedRun = true

      this.checkIfPlaylist()

      // this has to be below checkIfPlaylist() as theatrePossible needs to know if there is a playlist or not
      this.setViewingModeOnFirstLoad()

      if (!process.env.SUPPORTS_LOCAL_API || this.backendPreference === 'invidious') {
        this.getVideoInformationInvidious()
      } else {
        this.getVideoInformationLocal()
      }

      document.removeEventListener('keydown', this.resetAutoplayInterruptionTimeout)
      document.removeEventListener('click', this.resetAutoplayInterruptionTimeout)
      document.addEventListener('keydown', this.resetAutoplayInterruptionTimeout)
      document.addEventListener('click', this.resetAutoplayInterruptionTimeout)

      window.addEventListener('beforeunload', this.handleWatchProgressAutoSave)
      this.resetAutoplayInterruptionTimeout()
    },

    setViewingModeOnFirstLoad: function () {
      switch (this.defaultViewingMode) {
        case 'theatre':
          this.useTheatreMode = this.theatrePossible
          break
        case 'fullscreen':
        case 'fullscreen_always_on':
          this.startNextVideoInFullscreen = true
          break
        case 'fullwindow':
        case 'fullwindow_always_on':
          this.startNextVideoInFullwindow = true
          break
        case 'pip':
          this.startNextVideoInPip = true
      }
    },

    setViewingModeOnRouteChange: function () {
      switch (this.defaultViewingMode) {
        case 'fullscreen_always_on':
          this.startNextVideoInFullscreen = true
          break
        case 'fullwindow_always_on':
          this.startNextVideoInFullwindow = true
          break
      }
    },

    /**
     * Sizes and folds belong to the tab (白い熊, 2026-12-30).
     * @param {Partial<import('../../helpers/skuiTabs').WatchLayout>} changes
     */
    changeLayout: function (changes) {
      changeWatchLayout(this.tabLayout, changes)
    },

    /** another tab's video is now shown in this page: take on that tab's layout */
    adoptTabLayout: function () {
      if (this.$route.path.startsWith('/watch/')) {
        this.tabLayout = tabsState.shownLayout
      }
    },

    /**
     * The side column's handle: dragging left widens the column, right narrows it. The
     * width is shown live and stored when the pointer lets go. It stays wherever it is let go,
     * from one edge of the page to the other (白い熊, 2027-01-01): a drag never hides the
     * column. Only a click on the grip does, and the column keeps the width it had.
     * @param {PointerEvent} event
     */
    startSideResize: function (event) {
      const sidebar = this.$refs.sidebarArea
      const layout = this.$refs.videoLayout
      if (!sidebar || !layout) { return }

      event.preventDefault()
      const onGrip = event.target.classList.contains('skuiSideGrip')
      const startX = event.clientX
      let moved = false
      const startWidth = sidebar.getBoundingClientRect().width
      const layoutWidth = layout.getBoundingClientRect().width
      const rtl = getComputedStyle(layout).direction === 'rtl'

      const move = (moveEvent) => {
        const delta = (moveEvent.clientX - startX) * (rtl ? 1 : -1)
        if (!moved && Math.abs(delta) < 4) { return }
        moved = true
        this.sideWidthDrag = Math.round(Math.min(layoutWidth, Math.max(SIDE_HANDLE_WIDTH, startWidth + delta)))
      }
      const up = (upEvent) => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        document.body.classList.remove('skuiSideResizing')
        const width = this.sideWidthDrag
        this.sideWidthDrag = null
        if (width === null) {
          if (onGrip && upEvent.type === 'pointerup') { this.changeLayout({ sideHidden: true }) }
        } else {
          this.changeLayout({ sideWidth: width })
        }
      }

      document.body.classList.add('skuiSideResizing')
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    },

    /** where the page begins in the window — everything below it is the page's own view */
    measureWatchTop: function () {
      const layout = this.$refs.videoLayout
      if (!layout) { return }
      const rect = layout.getBoundingClientRect()
      const top = Math.round(rect.top + window.scrollY)
      // where the page would begin with the top bar in place: the most it can be pushed away
      this.watchBaseTop = top + this.appliedTopHidden
      // what the margins of the page and of what holds it leave below it, so that the window
      // itself never scrolls — summed from the styles, since the window's own height is no
      // measure once the top bar is pushed away
      let bottom = 0
      for (let element = layout; element && element !== document.body; element = element.parentElement) {
        const style = getComputedStyle(element)
        bottom += parseFloat(style.marginBlockEnd) || 0
        if (element !== layout) { bottom += parseFloat(style.paddingBlockEnd) || 0 }
      }
      bottom = Math.max(0, Math.round(bottom))
      if (top >= 0 && top !== this.watchTop) {
        this.watchTop = top
      }
      if (bottom !== this.watchBottom) {
        this.watchBottom = bottom
      }
    },

    /**
     * A vertical drag on one of the page's bars, reported as the distance moved.
     * @param {PointerEvent} event
     * @param {(dy: number) => void} onMove
     * @param {() => void} onEnd
     */
    trackVerticalDrag: function (event, onMove, onEnd) {
      event.preventDefault()
      const startY = event.clientY
      const move = (moveEvent) => onMove(moveEvent.clientY - startY)
      const up = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        document.body.classList.remove('skuiRowResizing')
        onEnd()
      }
      document.body.classList.add('skuiRowResizing')
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    },

    /**
     * The bar under the video. Up, it first pushes the top bar off the screen until the video
     * touches the top, and only then makes the video smaller; down, it first brings the top bar
     * back, and then makes the video larger. It stays wherever it is let go, from the top of the
     * window to the bottom.
     */
    startVideoResize: function (event) {
      const player = this.$refs.videoLayout?.querySelector('.videoPlayer')
      if (!player) { return }
      const startHeight = player.getBoundingClientRect().height
      const startHidden = this.topHidden
      const maxHidden = this.watchBaseTop
      // all the way down: the page's own view, as tall as the top bar leaves it, less the bar
      const pageHeight = this.$refs.videoLayout.getBoundingClientRect().height - startHidden
      const clampHeight = (height, hidden) => Math.round(Math.min(pageHeight + hidden - VIDEO_BAR_HEIGHT, Math.max(1, height)))
      let heightMoved = false

      this.trackVerticalDrag(event, (dy) => {
        const hidden = dy < 0
          ? Math.min(maxHidden, startHidden - dy)
          : Math.max(0, startHidden - dy)
        // what the top bar did not take goes to the video
        const rest = dy + (hidden - startHidden)
        this.topHiddenDrag = hidden
        if (rest !== 0 || heightMoved) {
          heightMoved = true
          this.videoHeightDrag = clampHeight(startHeight + rest, hidden)
        }
      }, () => {
        if (this.topHiddenDrag !== null) {
          // the top bar is either there or gone: it snaps to the nearer, and the video takes up
          // the difference, so that the bar under it stays where it was let go
          const hide = this.topHiddenDrag > maxHidden / 2
          const snapped = (hide ? maxHidden : 0) - this.topHiddenDrag
          if (snapped !== 0) {
            this.videoHeightDrag = clampHeight((this.videoHeightDrag ?? startHeight) + snapped, hide ? maxHidden : 0)
          }
          this.topHiddenDrag = null
          this.changeLayout({ topHidden: hide })
        }
        if (this.videoHeightDrag !== null) {
          this.changeLayout({ videoHeight: this.videoHeightDrag })
          this.videoHeightDrag = null
        }
      })
    },

    resetVideoHeight: function () {
      this.videoHeightDrag = null
      this.changeLayout({ videoHeight: 0, topHidden: false })
    },

    /** the top bar pushed off the screen by `topHidden` px — the whole app moves up with it */
    applyTopHidden: function () {
      const hidden = Math.max(0, Math.round(this.topHidden))
      const body = document.body
      if (hidden > 0) {
        body.classList.add('skuiTopHiding')
        body.style.setProperty('--skui-top-hidden', `${hidden}px`)
      } else {
        body.classList.remove('skuiTopHiding')
        body.style.removeProperty('--skui-top-hidden')
      }
      this.appliedTopHidden = hidden
      this.$nextTick(this.measureWatchTop)
    },

    /**
     * The bar between the transcript and Up Next: up shows more of Up Next. It stays wherever it
     * is let go, until either of the two has nothing left.
     */
    startUpNextResize: function (event) {
      const fold = this.$refs.videoLayout?.querySelector('.skuiUpNextFold')
      const transcript = this.$refs.videoLayout?.querySelector('.skuiTranscriptSideFold')
      if (!fold || !transcript) { return }
      const startHeight = fold.getBoundingClientRect().height
      const maxHeight = startHeight + (this.transcriptOpen ? transcript.getBoundingClientRect().height : 0)

      this.trackVerticalDrag(event, (dy) => {
        this.upNextHeightDrag = Math.round(Math.max(1, Math.min(maxHeight, startHeight - dy)))
      }, () => {
        if (this.upNextHeightDrag === null) { return }
        const height = this.upNextHeightDrag
        this.upNextHeightDrag = null
        this.changeLayout({ upNextHeight: height, upNextOpen: true })
      })
    },

    resetSideWidth: function () {
      this.sideWidthDrag = null
      this.changeLayout({ sideWidth: 0 })
    },

    // a sentence or paragraph of the transcript: play from there, also when paused
    playFromTranscript: function (seconds) {
      const player = this.$refs.player

      if (!this.isLoading && player?.hasLoaded) {
        player.setCurrentTime(seconds)
        if (player.isPaused()) {
          player.play()?.catch?.(() => {})
        }
      }
    },

    changeTimestamp: function (timestamp) {
      const player = this.$refs.player

      if (!this.isLoading && player?.hasLoaded) {
        player.setCurrentTime(timestamp)
      }
    },

    getVideoInformationLocal: async function () {
      const generation = this.loadGeneration

      if (this.firstLoad) {
        this.isLoading = true
      }

      try {
        const videoInfo = await getLocalVideoInfo(this.videoId)

        // this page is loading something else now: see `loadGeneration`
        if (this.loadGeneration !== generation) { return }

        const { info: result, poToken, clientInfo, adEndTimeUnixMs, accountState, musicVideoType, contentDisclosures } = videoInfo

        const playabilityStatus = result.playability_status
        this.playabilityStatus = playabilityStatus.status

        if (playabilityStatus.status === 'LOGIN_REQUIRED' &&
            (playabilityStatus.error_screen?.reason?.text === 'Private video' || playabilityStatus.reason === 'Private video')) {
          // Private videos cannot be played in FreeTube, as they require to be logged as the owner of the video
          // so there is no point continuing or trying any other backends as it will always fail
          this.errorMessage = this.t('Video.Private')
          this.thumbnailOnly = true
          this.thumbnail = this.getUnavailableVideoThumbnail()
          this.isLoading = false
          this.updateTitle()
          return
        }

        // The apostrophe is intentionally that one (char code 8217), because that is the one YouTube uses
        const BOT_MESSAGE = 'Sign in to confirm you’re not a bot'

        if (playabilityStatus.status === 'LOGIN_REQUIRED' && !result.primary_info && playabilityStatus.reason === BOT_MESSAGE) {
          // Full captcha page, nothing usable was returned
          throw new Error(this.t('Video.IP block'))
        }

        this.contentDisclosures = contentDisclosures || null

        this.adEndTimeUnixMs = adEndTimeUnixMs
        this.musicVideoType = musicVideoType

        this.isFamilyFriendly = result.basic_info.is_family_safe

        this.recommendedVideos = result.watch_next_feed
          ?.filter((item) => {
            return item.type === 'CompactVideo' || item.type === 'CompactMovie' ||
              (item.type === 'LockupView' && (item.content_type === 'VIDEO' || item.content_type === 'STATION' || item.content_type === 'MOVIE'))
          })
          .map(parseLocalWatchNextVideo).filter(_ => _)
          // place watched recommended videos last
          .sort(this.sortWatchedVideosLast) ?? []

        if (this.showFamilyFriendlyOnly && !this.isFamilyFriendly) {
          this.isLoading = false
          this.handleVideoEnded()
          return
        }

        // basic_info (player videoDetails) always carries the original untranslated title,
        // whereas primary_info (next endpoint) carries YouTube's auto-translation
        this.videoTitle = result.basic_info.title?.trim() || result.primary_info?.title.text?.trim()
        this.videoViewCount = result.basic_info.view_count ?? (result.primary_info.view_count ? extractNumberFromString(result.primary_info.view_count.text) : null)
        this.license = result.secondary_info?.metadata?.rows?.find(element => element.title?.text === 'License')?.contents[0]?.text

        this.channelId = result.basic_info.channel_id ?? result.secondary_info?.owner?.author.id
        this.channelName = result.basic_info.author ?? result.secondary_info?.owner?.author.name

        if (result.secondary_info?.owner?.author) {
          this.channelThumbnail = result.secondary_info.owner.author.best_thumbnail?.url ?? ''
        } else {
          this.channelThumbnail = ''
        }

        this.videoGenreIsMusic = result.basic_info.category === 'Music'

        this.updateSubscriptionDetails({
          channelThumbnailUrl: this.channelThumbnail.length === 0 ? null : this.channelThumbnail,
          channelName: this.channelName,
          channelId: this.channelId
        })

        if (result.page[0].microformat?.publish_date) {
          // `result.page[0].microformat.publish_date` example value: `2023-08-12T08:59:59-07:00`
          this.videoPublished = Date.parse(result.page[0].microformat.publish_date)
        } else {
          // text date Jan 1, 2000, not as accurate but better than nothing
          this.videoPublished = Date.parse(result.primary_info.published)
        }

        this.plainVideoDescription = result.basic_info.short_description ?? ''

        // When YouTube auto-translates the metadata, the next endpoint
        // (primary_info/secondary_info) carries the translated title AND
        // description, while the player data (basic_info) stays in the
        // original language. A title mismatch therefore signals that the
        // secondary_info description is a translation too — in that case use
        // the original plain-text description from the player data (it loses
        // channel/hashtag links, but URLs and timestamps stay clickable).
        const metadataIsTranslated = !!result.basic_info.title?.trim() &&
          !!result.primary_info?.title.text?.trim() &&
          result.basic_info.title.trim() !== result.primary_info.title.text.trim()

        if (result.secondary_info?.description.runs && !metadataIsTranslated) {
          try {
            this.videoDescription = parseLocalTextRuns(result.secondary_info.description.runs, undefined, { looseChannelNameDetection: true })
          } catch (error) {
            console.error('Failed to extract the localised description, falling back to the standard one.', error, JSON.stringify(result.secondary_info.description.runs))
            this.videoDescription = result.basic_info.short_description
          }
        } else {
          this.videoDescription = result.basic_info.short_description ?? ''
        }

        switch (this.thumbnailPreference) {
          case 'start':
            this.thumbnail = `https://i.ytimg.com/vi/${this.videoId}/maxres1.jpg`
            break
          case 'middle':
            this.thumbnail = `https://i.ytimg.com/vi/${this.videoId}/maxres2.jpg`
            break
          case 'end':
            this.thumbnail = `https://i.ytimg.com/vi/${this.videoId}/maxres3.jpg`
            break
          default:
            this.thumbnail = result.basic_info.thumbnail?.[0].url ?? `https://i.ytimg.com/vi/${this.videoId}/maxresdefault.jpg`
            break
        }

        if (this.hideVideoLikesAndDislikes) {
          this.videoLikeCount = null
          this.videoDislikeCount = null
        } else {
          this.videoLikeCount = isNaN(result.basic_info.like_count) ? 0 : result.basic_info.like_count

          // YouTube doesn't return dislikes anymore
          this.videoDislikeCount = 0
        }

        this.isLive = !!result.basic_info.is_live
        this.isUpcoming = !!result.basic_info.is_upcoming
        this.isLiveContent = !!result.basic_info.is_live_content
        this.isPostLiveDvr = !!result.basic_info.is_post_live_dvr
        this.isUnlisted = !!result.basic_info.is_unlisted

        const subscriberCount = result.secondary_info?.owner?.subscriber_count
        const subCount = (subscriberCount != null && !subscriberCount.isEmpty()) ? parseLocalSubscriberCount(subscriberCount.text) : NaN

        if (!isNaN(subCount)) {
          this.channelSubscriptionCountText = subCount >= 10000 ? formatNumber(subCount, { notation: 'compact' }) : formatSubscriberCount(subCount)
        } else {
          this.channelSubscriptionCountText = ''
        }

        let chapters = []
        let chaptersKind = 'chapters'
        if (!this.hideChapters) {
          const rawChapters = result.player_overlays?.decorated_player_bar?.player_bar?.markers_map
            ?.find(marker => marker.marker_key === 'DESCRIPTION_CHAPTERS')?.value.chapters

          if (rawChapters) {
            for (const chapter of rawChapters) {
              const start = chapter.time_range_start_millis / 1000

              chapters.push({
                title: chapter.title.text,
                timestamp: formatDurationAsTimestamp(start),
                startSeconds: start,
                endSeconds: 0,
                thumbnail: chapter.thumbnail[0]
              })
            }
          } else {
            /** @type {import('youtubei.js').YTNodes.MacroMarkersList | null | undefined} */
            const macroMarkersList = result.page[1]?.engagement_panels
              ?.find(pannel => pannel.panel_identifier === 'engagement-panel-macro-markers-auto-chapters')?.content

            if (macroMarkersList) {
              for (const item of macroMarkersList.contents) {
                if (item instanceof YTNodes.MacroMarkersListItem) {
                  chapters.push({
                    title: item.title.text,
                    timestamp: item.time_description.text,
                    startSeconds: Utils.timeToSeconds(item.time_description.text),
                    endSeconds: 0,
                    thumbnail: item.thumbnail[0]
                  })
                }
              }
              chaptersKind = 'keyMoments'
            } else {
              chapters = this.extractChaptersFromDescription(result.basic_info.short_description ?? result.secondary_info?.description?.text)
            }
          }

          if (chapters.length > 0) {
            this.addChaptersEndSeconds(chapters, result.basic_info.duration)

            // prevent vue from adding reactivity which isn't needed
            // as the chapter objects are read-only after this anyway
            // the chapters are checked for every timeupdate event that the player emits
            // this should lessen the performance and memory impact of the chapters
            chapters.forEach(Object.freeze)
          }
        }

        this.videoChapters = chapters
        this.videoChaptersKind = chaptersKind
        this.hlsAudioMetadata = []

        const isDrmProtected = result.streaming_data?.adaptive_formats.some(format => format.drm_families || format.drm_track_type)

        if (playabilityStatus.status === 'UNPLAYABLE' || playabilityStatus.status === 'LOGIN_REQUIRED' || isDrmProtected) {
          if (playabilityStatus.error_screen?.offer_id === 'sponsors_only_video') {
            // Members-only videos can only be watched while logged into a Google account that is a paid channel member
            // so there is no point trying any other backends as it will always fail
            this.errorMessage = this.t('Video.MembersOnly')
            this.customErrorIcon = ['fas', 'money-check-dollar']
            this.isLoading = false
            this.updateTitle()
            return
          } else if (playabilityStatus.reason === 'Sign in to confirm your age' || (result.has_trailer && result.getTrailerInfo() === null)) {
            // Age-restricted videos can only be watched while logged into a Google account that is age-verified
            // so there is no point trying any other backends as it will always fail.
            // 白い熊 自由動画: unless an imported account got it — then say why that did not work
            this.errorMessage = {
              'signed-out': () => this.t('SKUI.Account.Signed out'),
              refused: () => this.t('SKUI.Account.Refused'),
              failed: () => this.t('SKUI.Account.Failed')
            }[accountState]?.() ?? `${this.t('Video.AgeRestricted')} ${this.t('SKUI.Account.Hint')}`
            // no cookies, or a dead session: walk through getting them right here
            if (accountState === 'none' || accountState === 'signed-out') {
              this.accountCookiesDialog = accountState === 'none' ? 'missing' : 'expired'
            }
            this.isLoading = false
            this.updateTitle()
            return
          } else if (isDrmProtected) {
            // DRM protected videos (e.g. movies) cannot be played in FreeTube,
            // as they require the proprietary and closed source Wideview CDM which is understandably not included in standard Electron builds
            this.errorMessage = this.t('Video.DRMProtected')
            this.isLoading = false
            this.updateTitle()
            return
          }

          let errorText

          if (playabilityStatus.reason === BOT_MESSAGE || playabilityStatus.reason === 'Please sign in') {
            errorText = this.t('Video.IP block')
          } else {
            errorText = `[${playabilityStatus.status}] ${playabilityStatus.reason}`

            const subreason = playabilityStatus.error_screen?.subreason?.text
            if (subreason) {
              errorText += `: ${subreason}`
            }
          }

          throw new Error(errorText)
        }

        if (!this.hideLiveChat && (this.isLive || this.isUpcoming) && result.livechat) {
          this.liveChat = result.getLiveChat()
        } else {
          this.liveChat = null
        }

        if ((this.isLive || this.isPostLiveDvr) && !this.isUpcoming) {
          if (result.streaming_data.dash_manifest_url) {
            this.manifestSrc = result.streaming_data.dash_manifest_url
            this.manifestMimeType = MANIFEST_TYPE_DASH
          } else {
            this.manifestSrc = result.streaming_data.hls_manifest_url
            this.manifestMimeType = MANIFEST_TYPE_HLS

            this.hlsAudioMetadata = result.streaming_data.adaptive_formats
              .filter((format) => format.mime_type.startsWith('audio/mp4'))
          }

          this.streamingDataExpiryDate = result.streaming_data.expires

          if (this.activeFormat === 'legacy') {
            this.activeFormat = 'dash'
          }
        } else if (this.isUpcoming) {
          const upcomingTimestamp = result.basic_info.start_timestamp

          if (upcomingTimestamp) {
            const timestampOptions = {
              month: 'long',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            }
            const now = new Date()
            if (now.getFullYear() < upcomingTimestamp.getFullYear()) {
              Object.defineProperty(timestampOptions, 'year', {
                value: 'numeric'
              })
            }
            const locales = getLocalesWithFallback(this.currentLocale)
            this.upcomingTimestamp = Intl.DateTimeFormat(locales, timestampOptions).format(upcomingTimestamp)

            let upcomingTimeLeft = upcomingTimestamp - now

            // Convert from ms to second to minute
            upcomingTimeLeft = (upcomingTimeLeft / 1000) / 60
            let timeUnit = 'minute'

            // Youtube switches to showing time left in minutes at 120 minutes remaining
            if (upcomingTimeLeft > 120) {
              upcomingTimeLeft /= 60
              timeUnit = 'hour'
            }

            if (timeUnit === 'hour' && upcomingTimeLeft > 24) {
              upcomingTimeLeft /= 24
              timeUnit = 'day'
            }

            // Value after decimal not to be displayed
            // e.g. > 2 days = display as `2 days`
            upcomingTimeLeft = Math.floor(upcomingTimeLeft)

            // Displays when less than a minute remains
            // Looks better than `Premieres in x seconds`
            if (upcomingTimeLeft < 1) {
              this.upcomingTimeLeft = this.t('Video.Published.In less than a minute').toLowerCase()
            } else {
              const locales = getLocalesWithFallback(this.currentLocale)
              // TODO a I18n entry for time format might be needed here
              this.upcomingTimeLeft = new Intl.RelativeTimeFormat(locales).format(upcomingTimeLeft, timeUnit)
            }

            this.premiereDate = upcomingTimestamp
          } else {
            this.upcomingTimestamp = null
            this.upcomingTimeLeft = null
            this.premiereDate = undefined
          }
        }

        if ((!this.isUpcoming && !this.isLive && !this.isPostLiveDvr) || (this.isUpcoming && this.playabilityStatus === 'OK')) {
          this.videoLengthSeconds = result.basic_info.duration
          if (result.streaming_data) {
            this.streamingDataExpiryDate = result.streaming_data.expires

            if (result.streaming_data.formats.length > 0) {
              this.legacyFormats = result.streaming_data.formats.map(mapLocalLegacyFormat)
            }

            // Only useful to the download button, and only when this session
            // isn't on SABR — under SABR these carry no fetchable URL, and the
            // download falls back to Invidious or the progressive stream.
            this.adaptiveFormats = (result.streaming_data.adaptive_formats ?? [])
              .filter((format) => format.url)
              .map((format) => ({
                itag: format.itag,
                url: format.url,
                mimeType: format.mime_type,
                bitrate: format.bitrate,
                height: format.height,
                width: format.width,
                qualityLabel: format.quality_label
              }))

            if (result.captions) {
              const captionTracks = result.captions?.caption_tracks?.map((caption) => {
                const url = new URL(caption.base_url)
                url.searchParams.set('fmt', 'vtt')

                return {
                  id: caption.vss_id,
                  url: url.toString(),
                  label: caption.name.text,
                  language: caption.language_code,
                  mimeType: 'text/vtt'
                }
              }) ?? []

              if (captionTracks.length > 0) {
                const languagesSet = new Set([this.currentLocale, this.currentLocale.split('-')[0]])

                // special cases
                switch (this.currentLocale) {
                  case 'nn':
                  case 'nb-NO':
                    // according to https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes
                    // "no" is the macro language for "nb" and "nn"
                    languagesSet.add('no')
                    break
                  case 'he':
                    // according to https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes
                    // "iw" is the old/original code for Hewbrew, these days it's "he"
                    languagesSet.add('iw')
                    break
                }

                if (!captionTracks.some(captionTrack => languagesSet.has(captionTrack.language))) {
                  const translatedCaptionTrack = this.getTranslatedLocaleCaption(result.captions, languagesSet)

                  if (translatedCaptionTrack) {
                    captionTracks.push(translatedCaptionTrack)
                  }
                }
              }

              this.captions = sortCaptions(captionTracks)
            }
          } else {
            // video might be region locked or something else. This leads to no formats being available
            showToast(
              this.t('This video is unavailable because of missing formats. This can happen due to country unavailability.'),
              7000
            )
            this.handleVideoEnded()
            return
          }

          let storyboard

          if (result.storyboards?.type === 'PlayerStoryboardSpec') {
            /** @type {import('youtubei.js/dist/src/parser/classes/PlayerStoryboardSpec').StoryboardData[]} */
            let source = result.storyboards.boards
            if (window.innerWidth < 500) {
              source = source.filter((board) => board.thumbnail_height <= 90)
            }

            storyboard = source.at(-1)
            this.videoStoryboardSrc = this.createLocalStoryboardUrls(storyboard)
          }

          if (result.streaming_data?.adaptive_formats.length > 0) {
            this.vrProjection = result.streaming_data.adaptive_formats
              .find(format => {
                return format.has_video &&
                  typeof format.projection_type === 'string' &&
                  format.projection_type !== 'RECTANGULAR'
              })
              ?.projection_type ?? null

            if (
              videoInfo.info.streaming_data?.server_abr_streaming_url &&
              videoInfo.info.player_config.media_common_config.media_ustreamer_request_config
            ) {
              const storyboards = storyboard
                ? [{
                    templateUrl: storyboard.template_url,
                    mimeType: 'image/webp',
                    columns: storyboard.columns,
                    rows: storyboard.rows,
                    thumbnailCount: storyboard.thumbnail_count,
                    thumbnailWidth: storyboard.thumbnail_width,
                    thumbnailHeight: storyboard.thumbnail_height,
                    storyboardCount: storyboard.storyboard_count,
                    interval: storyboard.interval > 0 ? storyboard.interval / 1000 : 0
                  }]
                : []

              this.manifestSrc = this.createLocalSabrManifest(result, poToken, clientInfo, storyboards)
              this.manifestMimeType = MANIFEST_TYPE_SABR
            } else if (
              result.streaming_data.adaptive_formats[0]?.url ||
              result.streaming_data.adaptive_formats[0]?.signature_cipher ||
              result.streaming_data.adaptive_formats[0]?.cipher
            ) {
              const manifestSrc = await this.createLocalDashManifest(result)

              if (this.loadGeneration !== generation) { return }

              this.manifestSrc = manifestSrc
              this.manifestMimeType = MANIFEST_TYPE_DASH
            } else {
              this.manifestSrc = null
              this.enableLegacyFormat()
            }
          } else {
            this.manifestSrc = null
            this.enableLegacyFormat()
          }
        }

        if (process.env.IS_ANDROID) {
          this.logCodecSupport(result)
        }

        if (this.activeFormat === 'legacy' && (this.isLive || this.isPostLiveDvr || this.legacyFormats.length === 0)) {
          // Legacy wanted as default but unavailable
          showToast(this.t('Change Format.Legacy formats are not available for this video'))
          this.handleActiveFormatUnavailable()
        }

        this.isLoading = false
        this.updateTitle()
      } catch (err) {
        console.error(err)

        // a video this page has already moved on from is not news, and its fallback would fetch
        // the one now on screen a second time: see `loadGeneration`
        if (this.loadGeneration !== generation) { return }

        if (this.backendPreference === 'local' && this.backendFallback && !err.toString().includes('private') && !err.toString().includes('unavailable')) {
          const errorMessage = this.t('Local API Error (Click to copy)')
          showToast(`${errorMessage}: ${err}`, 10000, () => {
            copyToClipboard(err)
          })
          showToast(this.t('Falling back to Invidious API'))
          this.getVideoInformationInvidious()
        } else {
          this.isLoading = false
          this.updateTitle()

          if (!this.thumbnail) {
            this.thumbnail = this.getUnavailableVideoThumbnail()
          }
          this.errorMessage = err.message || err.toString()
        }
      }
    },

    getVideoInformationInvidious: function () {
      const generation = this.loadGeneration

      if (this.firstLoad) {
        this.isLoading = true
      }

      invidiousGetVideoInformation(this.videoId)
        .then(async result => {
          // this page is loading something else now: see `loadGeneration`
          if (this.loadGeneration !== generation) { return }

          if (result.error) {
            throw new Error(result.error)
          }

          this.videoTitle = result.title
          // Invidious returns titles in the instance's language; restore the original
          const oembedVideoId = this.videoId
          getOriginalTitle(oembedVideoId).then((originalTitle) => {
            if (originalTitle && this.videoId === oembedVideoId) {
              this.videoTitle = originalTitle
            }
          })
          this.videoViewCount = result.viewCount

          const subCount = parseLocalSubscriberCount(result.subCountText)
          if (!isNaN(subCount)) {
            this.channelSubscriptionCountText = subCount >= 10000 ? formatNumber(subCount, { notation: 'compact' }) : formatSubscriberCount(subCount)
          } else {
            this.channelSubscriptionCountText = ''
          }

          if (this.hideVideoLikesAndDislikes) {
            this.videoLikeCount = null
            this.videoDislikeCount = null
          } else {
            this.videoLikeCount = result.likeCount
            this.videoDislikeCount = result.dislikeCount
          }

          this.videoGenreIsMusic = result.genre === 'Music'

          this.channelId = result.authorId
          this.channelName = result.author
          const channelThumb = result.authorThumbnails[1]
          this.channelThumbnail = channelThumb ? youtubeImageUrlToInvidious(channelThumb.url, this.currentInvidiousInstanceUrl) : ''
          this.updateSubscriptionDetails({
            channelThumbnailUrl: channelThumb?.url,
            channelName: result.author,
            channelId: result.authorId
          })

          this.videoPublished = result.published * 1000
          this.videoDescriptionHtml = result.descriptionHtml
          this.plainVideoDescription = result.description ?? ''
          const recommendedVideos = result.recommendedVideos

          // The recommended videos currently use yyyy-mm-ddThh:mm:ss for the published timestamp
          // whereas the rest of the API uses unix timestamps, correct that here
          recommendedVideos.forEach((video) => {
            if (typeof video.published === 'string') {
              video.published = Date.parse(video.published)
            }
          })

          // place watched recommended videos last
          this.recommendedVideos = recommendedVideos.sort(this.sortWatchedVideosLast)

          this.isLive = result.liveNow
          this.isFamilyFriendly = result.isFamilyFriendly
          this.isPostLiveDvr = !!result.isPostLiveDvr
          this.isUnlisted = !result.isListed
          this.contentDisclosures = null

          this.captions = sortCaptions(result.captions.map(caption => {
            return {
              url: this.currentInvidiousInstanceUrl + caption.url,
              label: caption.label,
              language: caption.language_code,
              mimeType: 'text/vtt'
            }
          }))

          if (!this.isLive && !this.isPostLiveDvr) {
            this.videoStoryboardSrc = `${this.currentInvidiousInstanceUrl}/api/v1/storyboards/${this.videoId}?height=90`
          }

          switch (this.thumbnailPreference) {
            case 'start':
              this.thumbnail = `${this.currentInvidiousInstanceUrl}/vi/${this.videoId}/maxres1.jpg`
              break
            case 'middle':
              this.thumbnail = `${this.currentInvidiousInstanceUrl}/vi/${this.videoId}/maxres2.jpg`
              break
            case 'end':
              this.thumbnail = `${this.currentInvidiousInstanceUrl}/vi/${this.videoId}/maxres3.jpg`
              break
            default:
              this.thumbnail = result.videoThumbnails[0].url
              break
          }

          let chapters = []
          if (!this.hideChapters) {
            chapters = this.extractChaptersFromDescription(result.description)

            if (chapters.length > 0) {
              this.addChaptersEndSeconds(chapters, result.lengthSeconds)

              // prevent vue from adding reactivity which isn't needed
              // as the chapter objects are read-only after this anyway
              // the chapters are checked for every timeupdate event that the player emits
              // this should lessen the performance and memory impact of the chapters
              chapters.forEach(Object.freeze)
            }
          }
          this.videoChapters = chapters
          this.videoChaptersKind = 'chapters'
          this.hlsAudioMetadata = []

          if (this.isLive || this.isPostLiveDvr) {
            // The live DASH manifest is currently unusable as it returns 403s after 1 minute of playback
            // so we have to use the HLS one for now.
            // Leaving the code here commented out in case we can use it again in the future
            // const url = `${this.currentInvidiousInstanceUrl}/api/manifest/dash/id/${this.videoId}`

            // // Proxying doesn't work for live or post live DVR DASH, so use HLS instead
            // // https://github.com/iv-org/invidious/pull/4589
            // if (this.proxyVideos) {

            this.streamingDataExpiryDate = this.extractExpiryDateFromStreamingUrl(result.adaptiveFormats[0].url)

            let hlsManifestUrl = result.hlsUrl

            if (this.proxyVideos) {
              const url = new URL(hlsManifestUrl)
              url.searchParams.set('local', 'true')
              hlsManifestUrl = url.toString()
            }

            this.manifestSrc = hlsManifestUrl
            this.manifestMimeType = MANIFEST_TYPE_HLS

            // The HLS manifests only contain combined audio+video streams, so we can't do audio only
            if (this.activeFormat === 'audio') {
              this.activeFormat = 'dash'
            }
            // } else {
            //   this.manifestSrc = url
            //   this.manifestMimeType = MANIFEST_TYPE_DASH
            // }

            this.legacyFormats = []

            if (this.activeFormat === 'legacy') {
              this.activeFormat = 'dash'
            }
          } else {
            this.videoLengthSeconds = result.lengthSeconds

            this.streamingDataExpiryDate = this.extractExpiryDateFromStreamingUrl(result.adaptiveFormats[0].url)

            this.legacyFormats = result.formatStreams.map(mapInvidiousLegacyFormat)

            if (!process.env.SUPPORTS_LOCAL_API || this.proxyVideos) {
              this.legacyFormats.forEach(format => {
                format.url = getProxyUrl(format.url)
              })
            }

            this.vrProjection = result.adaptiveFormats
              .find(stream => {
                return typeof stream.projectionType === 'string' &&
                  stream.projectionType !== 'RECTANGULAR'
              })
              ?.projectionType ?? null

            const manifestSrc = await this.createInvidiousDashManifest(result)

            if (this.loadGeneration !== generation) { return }

            this.manifestSrc = manifestSrc
            this.manifestMimeType = MANIFEST_TYPE_DASH
          }

          this.updateTitle()

          this.isLoading = false
        })
        .catch(err => {
          console.error(err)

          // likewise: see `loadGeneration`
          if (this.loadGeneration !== generation) { return }

          if (process.env.SUPPORTS_LOCAL_API && this.backendPreference === 'invidious' && this.backendFallback) {
            const errorMessage = this.t('Invidious API Error (Click to copy)')
            showToast(`${errorMessage}: ${err}`, 10000, () => {
              copyToClipboard(err)
            })
            showToast(this.t('Falling back to Local API'))
            this.getVideoInformationLocal()
          } else {
            this.isLoading = false

            if (!this.thumbnail) {
              this.thumbnail = this.getUnavailableVideoThumbnail()
            }
            this.errorMessage = err.message || err.toString()
          }
        })
    },

    extractExpiryDateFromStreamingUrl: function (url) {
      const expireString = new URL(url).searchParams.get('expire')

      return new Date(parseInt(expireString) * 1000)
    },

    getUnavailableVideoThumbnail: function () {
      const backgroundColor = window.getComputedStyle(document.body).backgroundColor
      const isLightTheme = calculateColorLuminance(backgroundColor) === '#000000'

      return isLightTheme
        ? UNAVAILABLE_VIDEO_THUMBNAILS.light
        : UNAVAILABLE_VIDEO_THUMBNAILS.dark
    },

    /**
     * @param {string?} description
     */
    extractChaptersFromDescription: function (description) {
      if (description == null) { return [] }

      /** @type {{title: string, timestamp: string, startSeconds: number, endSeconds: number}[]} */
      const chapters = []

      // HH:MM:SS Text
      // MM:SS Text
      // HH:MM:SS - Text // separator is one of '-', '–', '•', '—'
      // MM:SS - Text
      // HH:MM:SS - HH:MM:SS - Text // end timestamp is ignored, separator is one of '-', '–', '—'
      // HH:MM - HH:MM - Text // end timestamp is ignored
      const chapterMatches = description.matchAll(/^(?<timestamp>((?<hours>\d+):)?(?<minutes>\d+):(?<seconds>\d+))(\s*[–—-]\s*(?:\d+:){1,2}\d+)?\s+([–—•-]\s*)?(?<title>.+)$/gm)

      for (const { groups } of chapterMatches) {
        let start = 60 * Number(groups.minutes) + Number(groups.seconds)

        if (groups.hours) {
          start += 3600 * Number(groups.hours)
        }

        // replace previous chapter with current one if they have an identical start time
        if (chapters.length > 0 && chapters[chapters.length - 1].startSeconds === start) {
          chapters.pop()
        }

        chapters.push({
          title: groups.title.trim(),
          timestamp: groups.timestamp,
          startSeconds: start,
          endSeconds: 0
        })
      }

      return chapters
    },

    addChaptersEndSeconds: function (chapters, videoLengthSeconds) {
      for (let i = 0; i < chapters.length - 1; i++) {
        chapters[i].endSeconds = chapters[i + 1].startSeconds
      }
      chapters.at(-1).endSeconds = videoLengthSeconds
    },

    /**
     * `getWatchedProgress` reads the position through `hasLoaded`, and reports 0 the moment that
     * goes false — which is precisely the state the player is in when a SABR reload is requested,
     * since it is falling over that provokes the request. With no timestamp to carry across,
     * `startTimeSeconds` falls back to the stored watch progress and the video resumes wherever
     * it was last left, which can be minutes from where it was actually playing. Remember the
     * live position while it is still readable, so the reload has something honest to use.
     * @param {number} currentSeconds
     */
    onPlayerTimeUpdate: function (currentSeconds) {
      if (currentSeconds > 0) {
        this.lastKnownPlaybackPosition = currentSeconds
      }

      this.transcriptTime = currentSeconds

      this.updateCurrentChapter(currentSeconds)
    },

    /**
     * @param {number} currentSeconds
     */
    updateCurrentChapter: function (currentSeconds) {
      const chapters = this.videoChapters

      if (this.hideChapters || chapters.length === 0) {
        return
      }

      const currentChapterStart = chapters[this.videoCurrentChapterIndex].startSeconds

      if (currentSeconds !== currentChapterStart) {
        let i = currentSeconds < currentChapterStart ? 0 : this.videoCurrentChapterIndex

        for (; i < chapters.length; i++) {
          if (currentSeconds < chapters[i].endSeconds) {
            this.videoCurrentChapterIndex = i
            break
          }
        }
      }
    },

    addToHistory: function (watchProgress) {
      const videoData = {
        videoId: this.videoId,
        title: this.videoTitle,
        author: this.channelName,
        authorId: this.channelId,
        published: this.videoPublished,
        description: this.videoDescription,
        viewCount: this.videoViewCount,
        lengthSeconds: this.videoLengthSeconds,
        watchProgress: watchProgress,
        timeWatched: Date.now(),
        isLive: false,
        type: 'video',
      }

      this.updateHistory(videoData)
    },

    handleWatchProgressManualSave() {
      // Should be called by manual action, settings should be checked in UI
      this._saveWatchProgress()
      showToast(this.t('Video.Watched Progress Saved'))
    },
    handleWatchProgressAutoSave() {
      if (!this.rememberHistory || !this.autosaveWatchedProgress) { return }
      this._saveWatchProgress()
    },
    handleWatchProgressAutoSaveWhenProgressEnabled() {
      if (!this.rememberHistory || !this.watchedProgressSavingEnabled) { return }
      this._saveWatchProgress()
    },
    _saveWatchProgress() {
      if (!this.canSaveWatchProgress) { return }
      if (!this.$refs.player?.hasLoaded) { return }

      const currentTime = this.getWatchedProgress()
      const payload = {
        videoId: this.videoId,
        watchProgress: currentTime
      }
      this.updateWatchProgress(payload)

      // 白い熊 自由動画: debounced, so leaving a video publishes ONE snapshot a few
      // seconds after the last progress write rather than one per write. This is what
      // makes a half-watched video resumable on the other device without waiting for
      // the next launch; on the phone it is a local file write, so it costs no radio.
      scheduleSync('watch')
    },

    handlePlaylistPersisting: function () {
      // Only save playlist ID if enabled, and it's not special video types
      if (!(this.rememberHistory && this.saveVideoHistoryWithLastViewedPlaylist)) { return }
      if (this.isUpcoming || this.isLive) { return }

      this.updateLastViewedPlaylist({
        videoId: this.videoId,
        // Whether there is a playlist ID or not, save it
        lastViewedPlaylistId: this.playlistId,
        lastViewedPlaylistType: this.playlistType,
        lastViewedPlaylistItemId: this.playlistItemId,
      })
    },

    /**
     * @param {{ videoId: string }} a
     * @param {{ videoId: string }} b
     */
    sortWatchedVideosLast: function (a, b) {
      const aWasWatched = this.isRecommendedVideoWatched(a.videoId)
      const bWasWatched = this.isRecommendedVideoWatched(b.videoId)

      if (aWasWatched && !bWasWatched) {
        return 1
      } else if (!aWasWatched && bWasWatched) {
        return -1
      } else {
        return 0
      }
    },

    isRecommendedVideoWatched: function (videoId) {
      return Object.hasOwn(this.$store.getters.getHistoryCacheById, videoId)
    },

    handleVideoLoaded: function () {
      // Only used one time = remove after use
      this.oneTimeTimestamp = null

      // A session that loaded is a session that was not refused, so the next 401 on this video
      // is news and has earned a rebuild of its own — the same reasoning as the error latch the
      // player lowers on `playing`.
      this.unauthorizedReloadVideoId = null

      // will trigger again if you switch formats or change legacy quality
      // Check isUpcoming to avoid marking upcoming videos as watched if the user has only watched the trailer
      if (!this.videoPlayerLoaded && !this.isUpcoming) {
        this.videoPlayerLoaded = true

        if (this.rememberHistory) {
          if (this.timestamp) {
            this.addToHistory(this.timestamp)
          } else if (this.historyEntryExists) {
            this.addToHistory(this.historyEntry.watchProgress)
          } else {
            this.addToHistory(0)
          }

          // Must be called AFTER history entry inserted
          // Otherwise the value is not saved for first time watched videos
          this.handlePlaylistPersisting()
        }

        this.updateLocalPlaylistLastPlayedAtSometimes()
      }
    },

    checkIfPlaylist: function () {
      if (this.$route.query == null) {
        this.watchingPlaylist = false
        return
      }

      this.playlistId = this.$route.query.playlistId
      this.playlistItemId = this.$route.query.playlistItemId

      if (this.playlistId == null || this.playlistId.length === 0) {
        this.playlistType = ''
        this.playlistItemId = null
        this.watchingPlaylist = false
        return
      }

      // `playlistId` present
      if (this.selectedUserPlaylist != null) {
        // If the page is accessed through navigation via router history, 'playlistId' is still specified
        // but the video could have been removed from the playlist in the meantime
        if (!this.selectedUserPlaylist.videos.some((video) => video.videoId === this.videoId)) {
          this.playlistId = ''
          this.playlistType = ''
          this.playlistItemId = null
          this.watchingPlaylist = false
          return
        }

        // If playlist ID matches a user playlist, it must be user playlist
        this.playlistType = 'user'
        this.watchingPlaylist = true
        return
      }

      // Still possible to be a user playlist from history
      // (but user playlist could be already removed)
      this.playlistType = this.$route.query.playlistType
      if (this.playlistType !== 'user') {
        // Remote playlist
        this.playlistItemId = null
        this.watchingPlaylist = true
        return
      }

      // At this point `playlistType === 'user'`
      // But the playlist might be already removed
      if (this.selectedUserPlaylist == null) {
        // Clear playlist data so that watch history will be properly updated
        this.playlistId = ''
        this.playlistType = ''
        this.playlistItemId = null
      }
      this.watchingPlaylist = this.selectedUserPlaylist != null
    },

    checkIfTimestamp: function () {
      const oneTimeTimestamp = parseInt(this.$route.query.oneTimeTimestamp)
      this.oneTimeTimestamp = isNaN(oneTimeTimestamp) || oneTimeTimestamp < 0 ? null : oneTimeTimestamp

      const timestamp = parseInt(this.$route.query.timestamp)
      this.timestamp = isNaN(timestamp) || timestamp < 0 ? null : timestamp
    },

    handleFormatChange: function (format) {
      switch (format) {
        case 'dash':
          this.enableDashFormat()
          break
        case 'legacy':
          this.enableLegacyFormat()
          break
        case 'audio':
          this.enableAudioFormat()
          break
      }
    },

    enableDashFormat: function () {
      if (this.activeFormat === 'dash') {
        return
      }

      if (this.manifestSrc === null) {
        showToast(this.t('Change Format.Dash formats are not available for this video'))
        return
      }

      this.activeFormat = 'dash'
    },

    enableLegacyFormat: function () {
      if (this.activeFormat === 'legacy') {
        return
      }

      if (this.isLive || this.isPostLiveDvr || this.legacyFormats.length === 0) {
        showToast(this.t('Change Format.Legacy formats are not available for this video'))
        return
      }

      this.activeFormat = 'legacy'
    },

    enableAudioFormat: function () {
      if (this.activeFormat === 'audio') {
        return
      }

      if (this.manifestSrc === null ||
        ((this.isLive || this.isPostLiveDvr) &&
        // The WEB HLS manifests only contain combined audio and video files, so we can't do audio only
        // The IOS HLS manifests have audio-only streams
          this.manifestMimeType === MANIFEST_TYPE_HLS && !this.manifestSrc.includes('/demuxed/1'))) {
        showToast(this.t('Change Format.Audio formats are not available for this video'))
        return
      }

      this.activeFormat = 'audio'
    },

    handleVideoEnded: function () {
      this.handleWatchProgressAutoSaveWhenProgressEnabled()
      if (!this.autoplayEnabled) {
        return
      }

      if (this.blockVideoAutoplay) {
        showToast(this.t('Autoplay Interruption Timer',
          this.defaultAutoplayInterruptionIntervalHours,
          {
            autoplayInterruptionIntervalHours: this.defaultAutoplayInterruptionIntervalHours
          }),
        3_600_000
        )
        this.resetAutoplayInterruptionTimeout()
        return
      }

      if (this.watchingPlaylist && this.$refs.watchVideoPlaylist?.shouldStopDueToPlaylistEnd) {
        // Let `watchVideoPlaylist` handle end of playlist, no countdown needed
        this.$refs.watchVideoPlaylist.playNextVideo()
        return
      }

      let nextVideoId = null
      if (!this.watchingPlaylist) {
        nextVideoId = this.nextRecommendedVideo?.videoId
        if (!nextVideoId) {
          return
        }
      }

      const nextVideoInterval = this.defaultInterval
      this.playNextTimeout = setTimeout(() => {
        const player = this.$refs.player

        if (player?.isPaused()) {
          if (this.watchingPlaylist) {
            this.$refs.watchVideoPlaylist.playNextVideo()
          } else {
            this.previousHistoryOffset = 1
            this.$router.push({
              path: `/watch/${nextVideoId}`
            })
            showToast(this.t('Playing Next Video'))
          }
        }
        this.playNextTimeout = null
      }, nextVideoInterval * 1000)

      if (nextVideoInterval > 0) {
        // No countdown for 0s interval
        showToast(
          ({ remainingMs }) => {
            const countDownTimeLeftInSecond = remainingMs / 1000
            return this.t('Playing Next Video Interval', { nextVideoInterval: countDownTimeLeftInSecond }, countDownTimeLeftInSecond)
          },
          // So that we don't see last countdown text like 0/N
          nextVideoInterval * 1000,
          this.abortAutoplayCountdown,
        )
      }
    },

    // Skip to the next video if in a playlist
    // else next recommended video if autoplay enabled
    handleSkipToNext: function () {
      if (this.watchingPlaylist) {
        this.$refs.watchVideoPlaylist?.playNextVideo()
      } else if (!this.hideRecommendedVideos && this.nextRecommendedVideo) {
        this.$router.push({
          path: `/watch/${this.nextRecommendedVideo.videoId}`
        })
        showToast(this.t('Playing Next Video'))
      }
    },

    // Skip to the previous video in a playlist
    handleSkipToPrev: function () {
      this.$refs.watchVideoPlaylist?.playPreviousVideo()
    },

    abortAutoplayCountdown: function (hideToast = false) {
      clearTimeout(this.playNextTimeout)
      clearInterval(this.playNextCountDownIntervalId)
      this.playNextTimeout = null

      if (!hideToast) {
        showToast(this.t('Canceled next video autoplay'))
      }
    },

    handleRouteChange: function () {
      this.abortAutoplayCountdown(true)
      this.handleWatchProgressAutoSave()
    },

    /**
     * @param {import('shaka-player/dist/shaka-player.ui').default.util.Error} error
     */
    handlePlayerError: function (error) {
      // the error is logged to the console inside the player so we don't have to do it here

      const { Code } = shaka.util.Error

      if (error.code === Code.HTTP_ERROR) {
        if (error.data[1]?.message === 'Failed to fetch' && !navigator.onLine) {
          // Internet connection was lost, do nothing on our side as
          // shaka-player will keep trying until the internet connection returns and resume playback automatically when it does
          return
        }
      } else if (error.code === Code.BAD_HTTP_STATUS) {
        switch (error.data[1]) {
          case 429:
            this.handleWatchProgressAutoSaveWhenProgressEnabled()

            this.errorMessage = '[BAD_HTTP_STATUS: 429] Ratelimited'
            return
          case 403:
            this.handleWatchProgressAutoSaveWhenProgressEnabled()

            if (new Date() > this.streamingDataExpiryDate) {
              this.errorMessage = '[BAD_HTTP_STATUS: 403] YouTube watch session expired. Please reopen this video.'
              this.customErrorIcon = ['fas', 'clock']
              return
            }

            if (this.videoGenreIsMusic) {
              this.errorMessage = '[BAD_HTTP_STATUS: 403] Potential causes: IP block, streaming URL deciphering failed or music video geo-block'
            } else {
              this.errorMessage = '[BAD_HTTP_STATUS: 403] Potential causes: IP block or streaming URL deciphering failed'
            }
            return
          case 401:
            // YouTube refuses the streaming session and answers 401 on the media host. Every
            // sample we have caught (renderer.log, 2026-08-15/16) was the *init* segment of a
            // session seconds old, at "loading dash/audio manifest ... in mounted" — so this is
            // a refusal, not the expiry it used to be labelled as, and testing
            // `streamingDataExpiryDate` (still in the future) would only mislabel it further.
            //
            // Falling through is worse than useless — every format is served from the one
            // session that was just refused, so the DASH -> legacy -> audio cycle below burns
            // all three and strands the player on a dead session with a live-looking play
            // button and no message at all. Fresh streaming data is the only cure, and asking
            // 白い熊 to go and get it by hand was never a cure at all: rebuild the session
            // ourselves, which is exactly what SABR's own reload signal already does, keeping
            // the position. Once per video, and re-armed by a successful load, so a refusal
            // that survives its own rebuild reports rather than loops.
            this.handleWatchProgressAutoSaveWhenProgressEnabled()

            if (this.unauthorizedReloadVideoId !== this.videoId) {
              this.unauthorizedReloadVideoId = this.videoId

              this.onSabrReloadRequested('YouTube refused the streaming session, rebuilding it')
                .catch((reloadError) => {
                  console.error('Rebuilding the refused streaming session failed', reloadError)

                  this.errorMessage = '[BAD_HTTP_STATUS: 401] YouTube refused this streaming session. Please reopen this video.'
                })
              return
            }

            this.errorMessage = '[BAD_HTTP_STATUS: 401] YouTube refused this streaming session, and refused the rebuilt one too. Please try again later.'
            return
        }
      } else if (error.code === Code.VIDEO_ERROR) {
        if (this.activeFormat === 'legacy') {
          if (new Date() > this.streamingDataExpiryDate) {
            this.handleWatchProgressAutoSaveWhenProgressEnabled()

            this.errorMessage = '[VIDEO_ERROR] YouTube watch session expired. Please reopen this video.'
            this.customErrorIcon = ['fas', 'clock']
            return
          }
        }
      }

      this.handleActiveFormatUnavailable()
    },

    handleActiveFormatUnavailable: function() {
      if (this.isLive || this.isPostLiveDvr) {
        // live streams don't have legacy formats, so only switch between dash and audio

        if (this.activeFormat === 'dash') {
          console.error('Unable to play DASH formats. Reverting to audio formats...')
          this.enableAudioFormat()
        } else {
          console.error('Unable to play audio formats. Reverting to DASH formats...')
          this.enableDashFormat()
        }
      } else {
        // loop through formats DASH -> legacy -> audio -> DASH

        switch (this.activeFormat) {
          case 'dash':
            console.error('Unable to play DASH formats. Reverting to legacy formats...')
            this.enableLegacyFormat()
            break
          case 'legacy':
            console.error('Unable to play legacy formats. Reverting to audio formats...')
            this.enableAudioFormat()
            break
          case 'audio':
            console.error('Unable to play audio formats. Reverting to DASH formats...')
            this.enableDashFormat()
            break
        }
      }
    },

    /**
     * Android only. The WebView throws out of `addSourceBuffer` for some codec strings that
     * shaka's own filtering already let through, which surfaces as the useless shaka error
     * 3015 (MEDIA_SOURCE_OPERATION_THREW) and drops playback to legacy formats — leaving
     * videos that have none unplayable. Name every codec the manifest offers and say which
     * ones this device's MediaSource actually admits, so the culprit is identifiable from
     * the console log rather than guessed at.
     * @param {import('youtubei.js').YT.VideoInfo} videoInfo
     */
    logCodecSupport: function (videoInfo) {
      try {
        const unplayable = new Set()

        for (const format of videoInfo.streaming_data?.adaptive_formats ?? []) {
          if (format.mime_type && !isPlayableMimeType(format.mime_type)) {
            unplayable.add(format.mime_type)
          }
        }

        if (unplayable.size === 0) {
          // Nothing was dropped, so nothing to explain — stay out of the log.
          return
        }

        // warn, not log: the lint config allows only warn/error, and it stands out in the viewer
        console.warn(
          `[codec-support] manifest=${this.manifestMimeType} legacyFormats=${this.legacyFormats.length}\n` +
          'dropped, unsupported by this platform\'s MediaSource:\n' +
          [...unplayable].sort().join('\n')
        )
      } catch (error) {
        console.error('[codec-support] probe failed', error)
      }
    },

    /**
     * @param {import('youtubei.js').YT.VideoInfo} videoInfo
     * @param {boolean} includeThumbnails
     */
    createLocalDashManifest: async function (videoInfo, includeThumbnails = false) {
      // Same reason as in SabrManifestParser: keep codecs this platform's MediaSource will
      // refuse out of the manifest entirely. `format_filter` rejects the formats it returns
      // true for.
      const isUnplayable = createUnplayableFormatFilter(
        (videoInfo.streaming_data?.adaptive_formats ?? []).map(format => format.mime_type)
      )

      const xmlData = await videoInfo.toDash({
        format_filter: (format) => isUnplayable(format.mime_type),
        manifest_options: {
          include_thumbnails: includeThumbnails,
        },
      })

      return `data:application/dash+xml;charset=UTF-8,${encodeURIComponent(xmlData)}`
    },

    /**
     * @param {import('youtubei.js').IParsedResponse} videoInfo
     * @param {string} poToken
     * @param {SabrData['clientInfo']} clientInfo
     * @param {import('../../helpers/player/SabrManifestParser').SabrManifest['storyboards']} storyboards
     */
    createLocalSabrManifest: function (videoInfo, poToken, clientInfo, storyboards) {
      const url = new URL(videoInfo.streaming_data.server_abr_streaming_url)
      url.searchParams.set('alr', 'yes')
      url.searchParams.set('cpn', videoInfo.cpn)

      const videoId = this.videoId

      this.sabrData = {
        // googlevideo 5's SabrStream (our downloader) drops media whose id is not this one
        videoId,
        url: url.toString(),
        poToken,
        // a token YouTube leaves "pending" streams only the first minute (SabrSchemePlugin)
        refreshPoToken: () => generateFreshContentPoToken(videoId),
        // the player's replacement token, once YouTube accepts it, becomes the session's
        // token: the download button's own SABR session starts from it
        onPoTokenAccepted: (token) => {
          if (this.sabrData?.videoId === videoId) {
            this.sabrData.poToken = token
          }
        },
        ustreamerConfig: videoInfo.player_config.media_common_config.media_ustreamer_request_config.video_playback_ustreamer_config,
        clientInfo
      }

      // what the download button's own SABR session chooses from (googlevideo SabrFormat
      // fields, plus fps and the colour transfer for its picker)
      this.sabrFormats = Object.freeze(videoInfo.streaming_data.adaptive_formats.map((format) => Object.freeze({
        itag: format.itag,
        lastModified: format.last_modified_ms,
        xtags: format.xtags,
        width: format.width,
        height: format.height,
        fps: format.fps,
        mimeType: format.mime_type,
        bitrate: format.bitrate,
        averageBitrate: format.average_bitrate,
        quality: format.quality,
        qualityLabel: format.quality_label,
        audioQuality: format.audio_quality,
        audioTrackId: format.audio_track?.id,
        audioTrackName: format.audio_track?.display_name,
        approxDurationMs: format.approx_duration_ms,
        contentLength: format.content_length,
        isDrc: format.is_drc,
        language: format.language,
        isOriginal: format.is_original,
        isDubbed: format.is_dubbed,
        isAutoDubbed: format.is_auto_dubbed,
        isDescriptive: format.is_descriptive,
        isSecondary: format.is_secondary,
        colorTransfer: format.color_info?.transfer_characteristics
      })))

      /** @type {import('../../helpers/player/SabrManifestParser').SabrManifest} */
      const sabrManifest = {
        // Different formats have different durations and
        // use of slightly longer duration in PresentationTimeline causes player to stuck at the end
        duration: Math.min(...videoInfo.streaming_data.adaptive_formats.map(f => f.approx_duration_ms)) / 1000,
        formats: videoInfo.streaming_data.adaptive_formats.map((format) => ({
          itag: format.itag,
          lastModified: format.last_modified_ms,
          mimeType: format.mime_type,
          xtags: format.xtags,
          bitrate: format.bitrate,
          initRange: format.init_range,
          indexRange: format.index_range,
          width: format.width,
          height: format.height,
          frameRate: format.fps,
          quality: format.quality,
          language: format.language,
          audioSampleRate: format.audio_sample_rate,
          audioChannels: format.audio_channels,
          isDrc: format.is_drc,
          isVoiceBoost: format.is_vb,
          isOriginal: format.is_original,
          isDubbed: format.is_dubbed,
          isAutoDubbed: format.is_auto_dubbed,
          isDescriptive: format.is_descriptive,
          isSecondary: format.is_secondary,
          spatialAudio: !!format.spatial_audio_type,
          label: format.audio_track?.display_name,
          colorTransferCharacteristics: format.color_info?.transfer_characteristics,
          colorPrimaries: format.color_info?.primaries
        })),
        captions: this.captions,
        chapters: this.videoChapters,
        storyboards
      }

      return `data:${MANIFEST_TYPE_SABR},${encodeURIComponent(JSON.stringify(sabrManifest))}`
    },

    createInvidiousDashManifest: async function (result) {
      let url = `${this.currentInvidiousInstanceUrl}/api/manifest/dash/id/${this.videoId}`

      // If we are in Electron,
      // we can use YouTube.js' DASH manifest generator to generate the manifest.
      // Using YouTube.js' gives us support for multiple audio tracks (currently not supported by Invidious)
      if (process.env.SUPPORTS_LOCAL_API) {
        const adaptiveFormats = await this.getAdaptiveFormatsInvidious(result)

        /** @type {import('youtubei.js').Misc.Format[]} */
        const formats = []

        /** @type {import('youtubei.js').Misc.Format[]} */
        const audioFormats = []

        let hasMultipleAudioTracks = false

        for (const format of adaptiveFormats) {
          const localFormat = convertInvidiousToLocalFormat(format)

          if (localFormat.has_audio) {
            audioFormats.push(localFormat)

            if (localFormat.is_dubbed || localFormat.is_descriptive || localFormat.is_secondary || localFormat.is_auto_dubbed) {
              hasMultipleAudioTracks = true
            }
          }

          formats.push(localFormat)
        }

        if (hasMultipleAudioTracks) {
          // match YouTube's local API response with English
          const languageNames = new Intl.DisplayNames('en-US', { type: 'language', languageDisplay: 'standard' })
          for (const format of audioFormats) {
            this.generateAudioTrackFieldInvidious(format, languageNames)
          }
        }

        const manifest = await generateInvidiousDashManifestLocally(formats)

        url = `data:application/dash+xml;charset=UTF-8,${encodeURIComponent(manifest)}`
      } else if (this.proxyVideos) {
        url += '?local=true'
      }

      return url
    },

    /**
     * @param {import('youtubei.js').Misc.Format} format
     * @param {Intl.DisplayNames} languageNames
     */
    generateAudioTrackFieldInvidious: function (format, languageNames) {
      let type

      // use the same id numbers as YouTube (except -1, when we aren't sure what it is)
      let idNumber

      if (format.is_descriptive) {
        type = ' descriptive'
        idNumber = 2
      } else if (format.is_dubbed) {
        type = ''
        idNumber = 3
      } else if (format.is_original) {
        type = ' original'
        idNumber = 4
      } else if (format.is_secondary) {
        type = ' secondary'
        idNumber = 6
      } else if (format.is_auto_dubbed) {
        type = ''
        idNumber = 10
      } else {
        type = ' alternative'
        idNumber = -1
      }

      const languageName = languageNames.of(format.language)

      format.audio_track = {
        audio_is_default: !!format.is_original,
        id: `${format.language}.${idNumber}`,
        display_name: `${languageName}${type}`
      }
    },

    getAdaptiveFormatsInvidious: async function (existingInfoResult = null) {
      let result
      if (existingInfoResult) {
        result = existingInfoResult
      } else {
        result = await invidiousGetVideoInformation(this.videoId)
      }

      result.adaptiveFormats.forEach((format) => {
        format.bitrate = parseInt(format.bitrate)

        // audio streams don't have a size property
        if (typeof format.size === 'string') {
          const [stringWidth, stringHeight] = format.size.split('x')

          format.width = parseInt(stringWidth)
          format.height = parseInt(stringHeight)
        }
      })

      return result.adaptiveFormats
    },

    /**
     * @param {import('youtubei.js/dist/src/parser/classes/PlayerStoryboardSpec').StoryboardData} storyboardInfo
     * @returns {string}
     */
    createLocalStoryboardUrls: function (storyboardInfo) {
      const results = buildVTTFileLocally(storyboardInfo, this.videoLengthSeconds)

      return `data:text/vtt;charset=utf-8,${encodeURIComponent(results)}`
    },

    /**
     * @param {import('youtubei.js').YTNodes.PlayerCaptionsTracklist} captions
     * @param {Set<string>} userLanguages
     * @returns {null|{ url: string, label: string, language: string, mimeType: string, isAutotranslated: boolean }}
     */
    getTranslatedLocaleCaption: function (captions, userLanguages) {
      // check if we can translate to the users language
      const translationLanguage = captions.translation_languages.find(language => userLanguages.has(language.language_code))

      let translationName, translationCode
      // otherwise just fallback to the FreeTube display language and hope that YouTube will be able to handle it
      if (!translationLanguage) {
        translationName = this.t('Locale Name')
        translationCode = userLanguages.values().next().value
      } else {
        translationName = translationLanguage.language_name.text
        translationCode = translationLanguage.language_code
      }

      let trackToTranslate

      const autoGeneratedCaptionTrack = captions.caption_tracks.find(track => track.kind === 'asr')
      if (autoGeneratedCaptionTrack) {
        // Check if there is a user uploaded caption track in the language of the video, as that is more trustworthy than auto-generated captions
        const userUploadedCaptionTrack = captions.caption_tracks.find(track => track.kind !== 'asr' && track.language_code === autoGeneratedCaptionTrack.language_code)

        // Fallback to the auto-generated track if there is no user uploaded one that matches the video language
        trackToTranslate = userUploadedCaptionTrack ?? autoGeneratedCaptionTrack
      } else {
        // if there is no auto-generated track choose the first translatable track
        trackToTranslate = captions.caption_tracks.find(track => track.is_translatable) ?? captions.caption_tracks[0]
      }

      const url = new URL(trackToTranslate.base_url)
      // Requesting fmt=vtt with the tlang parameter set returns HTTP 429 errors, but requesting srt instead seems to work
      url.searchParams.set('fmt', 'srt')
      url.searchParams.set('tlang', translationCode)

      const label = this.t('Video.Player.TranslatedCaptionTemplate', {
        language: translationName,
        originalLanguage: trackToTranslate.name.text
      })

      return {
        id: `${trackToTranslate.vss_id}.${translationCode}`,
        url: url.toString(),
        label,
        language: translationCode,
        mimeType: 'text/srt',
        isAutotranslated: true
      }
    },

    pausePlayer: function () {
      const player = this.$refs.player

      if (player && !player.isPaused()) {
        player.pause()
      }
    },

    handleStudyExport: async function () {
      if ((!process.env.IS_ANDROID && !process.env.IS_ELECTRON) || this.studyExportRunning) { return }
      this.studyExportRunning = true

      try {
        const exportForStudy = process.env.IS_ANDROID
          ? (await import('../../helpers/android/study-export')).exportForStudy
          : (await import('../../helpers/study-export-desktop')).exportForStudyDesktop

        showToast(this.t('Video.Study Export.Preparing'))
        this.$store.commit('setShowProgressBar', true)
        this.$store.commit('setProgressBarPercentage', 0)

        const { aligned } = await exportForStudy({
          captions: this.captions,
          legacyFormats: this.legacyFormats,
          description: this.plainVideoDescription,
          videoId: this.videoId,
          title: this.videoTitle,
          published: this.videoPublished,
          onProgress: (fraction) => {
            this.$store.commit('setProgressBarPercentage', Math.min(100, fraction * 100))
          }
        })

        showToast(aligned
          ? this.t('Video.Study Export.Done Aligned')
          : this.t('Video.Study Export.Done ASR'))
      } catch (error) {
        console.error('study export failed', error)

        if (error?.code !== 'canceled') {
          const messages = {
            'jisho-not-installed': this.t('Video.Study Export.Jisho Missing'),
            'no-study-dir': this.t('Video.Study Export.Bad Directory'),
            'no-captions': this.t('Video.Study Export.No Captions'),
            'captions-fetch-failed': this.t('Video.Study Export.Captions Failed'),
            'no-format': this.t('Video.Study Export.No Format'),
            'download-failed': this.t('Video.Study Export.Download Failed'),
            'video-too-large': this.t('Video.Study Export.Too Large'),
            'yosuga-failed': this.t('Video.Study Export.Yosuga Missing')
          }
          showToast(messages[error?.code] ?? this.t('Video.Study Export.Failed'))
        }
      } finally {
        this.$store.commit('setShowProgressBar', false)
        this.studyExportRunning = false
      }
    },

    openVideoDownload: function () {
      if ((!process.env.IS_ANDROID && !process.env.IS_ELECTRON) || this.downloadState !== null) { return }

      // always asked first (白い熊, 2026-12-13): it shows what the video offers — qualities,
      // audio languages, subtitles — and where the file will go. A music track is saved as
      // audio alone, so only the directory is left in it.
      this.downloadTranscriptState = 'none'
      this.downloadOptionsPicker = true

      // the transcript tick says whether a saved transcript goes along or one is made first
      if (!this.isMusicTrack && this.captions.some((track) => !track.isAutotranslated)) {
        const videoId = this.videoId
        loadTranscript(videoId).then((doc) => {
          if (this.videoId !== videoId) { return }
          this.downloadTranscriptState = doc !== null
            ? 'saved'
            : (this.$store.getters.getTranscriptApiKey ? 'make' : 'no-key')
        })
      }
    },

    onAccountCookiesImported: function () {
      this.accountCookiesDialog = null
      this.reloadView()
    },

    startVideoDownloadWithOptions: function ({ subtitleTracks, maxHeight, audioTrackId, videoChoice, withTranscript }) {
      this.downloadOptionsPicker = false
      this.handleVideoDownload(subtitleTracks, false, { maxHeight, audioTrackId, videoChoice, withTranscript })
    },

    // the pill of the "Invidious is off" failure: the same download once more, with
    // Invidious allowed for it alone — the setting stays as it is
    retryVideoDownloadThroughInvidious: function () {
      const subtitleTracks = this.downloadState?.retryTracks ?? []
      const choices = this.downloadState?.retryChoices ?? {}
      this.downloadState = null
      this.handleVideoDownload(subtitleTracks, true, choices)
    },

    handleVideoDownload: async function (subtitleTracks = [], allowInvidious = false, { maxHeight, audioTrackId, videoChoice, withTranscript = false } = {}) {
      if ((!process.env.IS_ANDROID && !process.env.IS_ELECTRON) || this.downloadState !== null) { return }

      const controller = new AbortController()
      this.downloadAbort = controller
      this.downloadState = {
        stage: 'downloading',
        fraction: 0,
        received: 0,
        total: 0,
        step: '',
        fileName: '',
        message: ''
      }

      try {
        const downloadVideo = process.env.IS_ANDROID
          ? (await import('../../helpers/android/video-download')).downloadVideoAndroid
          : (await import('../../helpers/video-download-desktop')).downloadVideoDesktop

        const musicTags = this.isMusicTrack
          ? parseMusicTags({ title: this.videoTitle, channel: this.channelName, description: this.plainVideoDescription })
          : null

        const { fileName, failedSubtitles, source, subtitlesViaInvidious = [], writeBeside } = await downloadVideo({
          adaptiveFormats: this.adaptiveFormats,
          legacyFormats: this.legacyFormats,
          videoId: this.videoId,
          // plain copies: the SABR request encoder gets no Vue proxies
          sabrData: this.sabrData ? { ...this.sabrData, clientInfo: { ...this.sabrData.clientInfo } } : null,
          sabrFormats: this.sabrFormats,
          // a music track is named after the song and its artist, not the "… - Topic" channel
          title: musicTags?.title ?? this.videoTitle,
          channel: musicTags?.artist ?? this.channelName,
          published: this.videoPublished,
          chapters: this.videoChapters,
          // the spoken language: the auto-generated track is always in it. Without one it is
          // not guessed from the other tracks — the list is sorted for the reader, so its first
          // entry tagged an English film as Japanese; the audio format's own language, where
          // YouTube names it, is used by the download itself
          language: this.captions.find((track) => track.id?.startsWith('a.'))?.language,
          subtitleTracks,
          allowInvidious,
          maxHeight,
          audioTrackId,
          videoChoice,
          musicTags,
          signal: controller.signal,
          onProgress: (stage, fraction, detail) => {
            if (this.downloadState === null) { return }

            this.downloadState = {
              ...this.downloadState,
              stage,
              fraction,
              received: detail?.received ?? this.downloadState.received,
              total: detail?.total ?? this.downloadState.total,
              step: detail?.step ?? this.downloadState.step
            }
          }
        })

        // the transcript and summary beside the video, as Markdown — made first if there is
        // none yet. A failure here does not undo the download; it is said below the name
        let transcriptNote = ''
        if (withTranscript) {
          transcriptNote = await this.writeTranscriptBeside(fileName, writeBeside, controller.signal)
        }

        this.downloadState = {
          stage: 'done',
          fraction: 1,
          received: 0,
          total: 0,
          step: '',
          fileName,
          // what was left out, and whatever a third party was asked for on the way
          message: [
            failedSubtitles.length > 0 ? this.t('SKUI.Download.Subtitles Missing', { tracks: failedSubtitles.join(', ') }) : '',
            (source ?? '').startsWith('Invidious') ? this.t('SKUI.Download.Video Via Invidious') : '',
            subtitlesViaInvidious.length > 0 ? this.t('SKUI.Download.Subtitles Via Invidious', { tracks: subtitlesViaInvidious.join(', ') }) : '',
            transcriptNote
          ].filter((line) => line !== '').join('\n\n')
        }
      } catch (error) {
        diagError('download', 'video download failed', error)

        if (error?.code === 'canceled') {
          this.downloadState = null
        } else {
          const messages = {
            'no-download-dir': this.t('SKUI.Download.Bad Directory'),
            'no-format': this.t('SKUI.Download.No Format'),
            'invidious-off': this.t('SKUI.Download.Invidious Off'),
            'download-failed': this.t('SKUI.Download.Download Failed'),
            'video-too-large': this.t('SKUI.Download.Too Large'),
            'write-failed': this.t('SKUI.Download.Write Failed')
          }

          this.downloadState = {
            stage: 'failed',
            fraction: 0,
            received: 0,
            total: 0,
            step: '',
            fileName: '',
            message: (messages[error?.code] ?? this.t('SKUI.Download.Failed')) +
              (error?.code === 'write-failed' && error.message.includes(': ') ? `\n\n${error.message.slice(error.message.indexOf(': ') + 2)}` : ''),
            canRetryThroughInvidious: error?.code === 'invidious-off',
            retryTracks: subtitleTracks,
            retryChoices: { maxHeight, audioTrackId, videoChoice, withTranscript }
          }
        }
      } finally {
        this.downloadAbort = null
      }
    },

    /**
     * Writes `<video name>.md` beside the download: the saved transcript, or one made now.
     * @param {string} fileName the video's file name
     * @param {(name: string, text: string) => Promise<void>} writeBeside
     * @param {AbortSignal} signal
     * @returns {Promise<string>} a line for the done dialog: '' or what went wrong
     */
    writeTranscriptBeside: async function (fileName, writeBeside, signal) {
      const videoId = this.videoId
      try {
        let doc = await loadTranscript(videoId)

        if (doc === null) {
          this.downloadState = { ...this.downloadState, stage: 'transcript', fraction: 0 }
          doc = await makeTranscript({
            videoId,
            title: this.videoTitle,
            captions: this.captions,
            chapters: this.videoChapters,
            signal,
            onProgress: (stage, fraction) => {
              if (this.downloadState !== null) {
                this.downloadState = { ...this.downloadState, stage: 'transcript', fraction }
              }
            }
          })
        }

        const languageNames = new Intl.DisplayNames([this.currentLocale], { type: 'language' })
        const markdown = transcriptToMarkdown(doc, {
          summary: this.t('SKUI.Transcript.Summary'),
          translation: (language) => this.t('SKUI.Transcript.Translation heading', { language: languageNames.of(language) ?? language })
        })

        const dot = fileName.lastIndexOf('.')
        await writeBeside(`${dot > 0 ? fileName.slice(0, dot) : fileName}.md`, markdown)
        return this.t('SKUI.Transcript.Download Written')
      } catch (error) {
        if (error?.code === 'canceled') { throw error }
        diagError('download', 'transcript beside the download failed', error)
        const reason = error instanceof TranscriptError && error.code !== 'api'
          // eslint-disable-next-line @intlify/vue-i18n/no-dynamic-keys
          ? this.t(`SKUI.Transcript.Errors.${error.code}`)
          : (error?.message ?? String(error))
        return this.t('SKUI.Transcript.Download Failed', { reason })
      }
    },

    cancelVideoDownload: function () {
      this.downloadAbort?.abort()
      this.downloadAbort = null
      this.downloadState = null
    },

    getWatchedProgress: function () {
      const player = this.$refs.player

      if (!this.isLoading && player?.hasLoaded) {
        return player.getCurrentTime()
      }

      return 0
    },

    getTimestamp: function () {
      return Math.floor(this.getWatchedProgress())
    },

    getPlaylistState: function () {
      return this.$refs.watchVideoPlaylist?.getState() ??
        { index: -1, reverse: false, shuffle: false, loop: false }
    },

    updateTitle: function () {
      // 白い熊 自由動画: a video's information can arrive long after its page has been left --
      // switch to a video and back to the feed before it loads and this fires with the feed on
      // screen, naming the window, and the tab strip's active tab, after a video nobody is
      // watching (白い熊, 2026-09-19). The page names itself only while it IS the page.
      if (!this.$route.path.startsWith('/watch/') || this.$route.params.id !== this.videoId) {
        return
      }

      this.setAppTitle(this.videoTitle)
    },

    isHiddenVideo: function (forbiddenTitles, channelsHiddenIdSet, video) {
      return channelsHiddenIdSet.has(video.authorId) ||
      (video.collaborators?.length > 0 && channelsHiddenIdSet.has(video.collaborators[0].id)) ||
        channelsHiddenIdSet.has(video.author) ||
        forbiddenTitles.some((text) => video.title?.toLowerCase().includes(text)) ||
        forbiddenTitles.some((text) => video.author?.toLowerCase().includes(text))
    },

    toggleAutoplay: function() {
      if (this.autoplayEnabled && this.playNextTimeout) {
        this.abortAutoplayCountdown()
      }

      if (this.watchingPlaylist) {
        this.autoplayNextPlaylistVideo = !this.autoplayEnabled
      } else {
        this.autoplayNextRecommendedVideo = !this.autoplayEnabled
      }
    },

    updateLocalPlaylistLastPlayedAtSometimes() {
      if (this.selectedUserPlaylist == null) { return }

      const playlist = this.selectedUserPlaylist
      this.updatePlaylistLastPlayedAt({ _id: playlist._id })
    },

    resetAutoplayInterruptionTimeout() {
      clearTimeout(this.autoplayInterruptionTimeout)
      this.autoplayInterruptionTimeout = setTimeout(() => { this.blockVideoAutoplay = true }, this.defaultAutoplayInterruptionIntervalHours * 3_600_000)
      this.blockVideoAutoplay = false
    },

    updatePlaybackRate(newRate) {
      this.currentPlaybackRate = newRate
    },

    destroyPlayer: async function() {
      // Two teardowns can be asked for at once -- a second tab click starts a navigation whose
      // leave guard asks for this while the first navigation's is still waiting on it -- and the
      // player has to come apart once, not twice. Both callers wait on the one teardown.
      this.playerTeardown ??= this.$refs.player.destroyPlayer()

      try {
        const uiState = await this.playerTeardown

        this.startNextVideoInFullscreen = uiState.startNextVideoInFullscreen
        this.startNextVideoInFullwindow = uiState.startNextVideoInFullwindow
        this.startNextVideoInPip = uiState.startNextVideoInPip
      } finally {
        // including when it threw: a teardown nobody can await again is not the one in flight
        this.playerTeardown = null
      }
    },

    async saveWatchProgressForReload() {
      // Falls back to the last position seen while the player was healthy: `getTimestamp` goes
      // to 0 as soon as `hasLoaded` does, and that is the usual state when a reload is asked for.
      const timestamp = this.getTimestamp() || Math.floor(this.lastKnownPlaybackPosition)
      if (timestamp > 0) {
        // Reload at the middle should restart at current timestamp
        try {
          await this.$router.replace({
            path: this.$route.path,
            query: { ...this.$route.query, oneTimeTimestamp: timestamp },
          })
        } catch (failure) {
          if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
            // Already on route with same timestamp, allow reloadView to run instead
          } else {
            throw failure
          }
        }
      }
    },

    onManualReloadRequested: throttle(async function () {
      await this.saveWatchProgressForReload()
      await this.reloadView()
    }, 1000),

    /**
     * @param {string} [message] what to tell 白い熊 while the player is rebuilt. The player's
     * event carries no payload, so the SABR wording stays the default; the 401 path, which
     * reloads for a reason of its own, passes its own.
     */
    /**
     * The player's rebuild request. `cause` is `sabr:server` (YouTube's own reload part),
     * `sabr:backoff-loop`, `sabr:retry-loop` (our loop guards in SabrSchemePlugin) or
     * `decoder-stall`, which has already shown its own toast. The cause rides in the toast so a
     * reload on the phone, where the log is out of reach, can still be told apart.
     * @param {string} [cause]
     */
    async onPlayerReloadRequested(cause) {
      if (cause === 'decoder-stall') {
        await this.saveWatchProgressForReload()
        await this.reloadView()
        return
      }

      const reason = cause?.startsWith('sabr:') ? cause.slice('sabr:'.length) : cause
      await this.onSabrReloadRequested(`Reloading player according to SABR request${reason ? ` (${reason})` : ''}`)
    },

    async onSabrReloadRequested(message = 'Reloading player according to SABR request') {
      showToast(message)
      await this.saveWatchProgressForReload()
      await this.reloadView()
    },

    ...mapActions([
      'updateHistory',
      'updateWatchProgress',
      'updateLastViewedPlaylist',
      'updatePlaylistLastPlayedAt',
      'updateSubscriptionDetails',
    ]),

    ...mapMutations([
      'setAppTitle'
    ])
  }
})
