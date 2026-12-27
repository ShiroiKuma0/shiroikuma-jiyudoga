import { ipcRenderer, webFrame } from 'electron/renderer'
import { IpcChannels } from '../constants.js'

/**
 * Linux fix for dynamically updating theme preference, this works on
 * all systems running the electron app.
 */
ipcRenderer.on(IpcChannels.NATIVE_THEME_UPDATE, (_, shouldUseDarkColors) => {
  document.body.dataset.systemTheme = shouldUseDarkColors ? 'dark' : 'light'
})

let currentUpdateSearchInputTextListener

export default {
  /**
   * @returns {Promise<string>}
   */
  getSystemLocale: () => {
    return ipcRenderer.invoke(IpcChannels.GET_SYSTEM_LOCALE)
  },

  /**
   * @returns {Promise<boolean>}
   */
  isWaylandPlatform: () => {
    return ipcRenderer.invoke(IpcChannels.IS_WAYLAND_PLATFORM)
  },

  /**
   * @param {string} path
   * @param {Record<string, string> | null | undefined} query
   * @param {string | null | undefined} searchQueryText
   */
  openInNewWindow: (path, query, searchQueryText) => {
    ipcRenderer.send(IpcChannels.CREATE_NEW_WINDOW, path, query, searchQueryText)
  },

  /**
   * 白い熊 自由動画: "Save Thumbnail As…" in the in-app context menu, which replaced the native
   * one over in-app links and so has to provide this itself.
   * @param {string} url
   * @returns {Promise<void>}
   */
  saveImageAs: (url) => {
    return ipcRenderer.invoke(IpcChannels.SAVE_IMAGE_AS, url)
  },

  /**
   * 白い熊 自由動画: whether this window is the one that owns the saved tab session.
   * @returns {Promise<boolean>}
   */
  isMainWindow: () => {
    return ipcRenderer.invoke(IpcChannels.IS_MAIN_WINDOW)
  },

  /**
   * @param {string} url
   */
  enableProxy: (url) => {
    ipcRenderer.send(IpcChannels.ENABLE_PROXY, url)
  },

  disableProxy: () => {
    ipcRenderer.send(IpcChannels.DISABLE_PROXY)
  },

  /**
   * @param {string} authorization
   * @param {string} url
   */
  setInvidiousAuthorization: (authorization, url) => {
    ipcRenderer.send(IpcChannels.SET_INVIDIOUS_AUTHORIZATION, authorization, url)
  },

  clearInvidiousAuthorization: () => {
    ipcRenderer.send(IpcChannels.SET_INVIDIOUS_AUTHORIZATION, null)
  },

  startPowerSaveBlocker: () => {
    ipcRenderer.send(IpcChannels.START_POWER_SAVE_BLOCKER)
  },

  stopPowerSaveBlocker: () => {
    ipcRenderer.send(IpcChannels.STOP_POWER_SAVE_BLOCKER)
  },

  /**
   * @returns {Promise<boolean>}
   */
  getReplaceHttpCache: () => {
    return ipcRenderer.invoke(IpcChannels.GET_REPLACE_HTTP_CACHE)
  },

  /**
   * @returns {Promise<boolean>}
   */
  getDisableHardwareAcceleration: () => {
    return ipcRenderer.invoke(IpcChannels.GET_DISABLE_HARDWARE_ACCELERATION)
  },

  toggleReplaceHttpCache: () => {
    ipcRenderer.send(IpcChannels.TOGGLE_REPLACE_HTTP_CACHE)
  },

  toggleDisableHardwareAcceleration: () => {
    ipcRenderer.send(IpcChannels.TOGGLE_DISABLE_HARDWARE_ACCELERATION)
  },

  // Allows programmatic toggling of picture-in-picture mode without accompanying user interaction.
  // See: https://developer.mozilla.org/en-US/docs/Web/Security/User_activation#transient_activation
  requestPiP: () => {
    webFrame.executeJavaScript('document.querySelector("video.player")?.ui.getControls().togglePiP()', true).catch()
  },

  // Allows programmatic toggling of fullscreen without accompanying user interaction.
  // See: https://developer.mozilla.org/en-US/docs/Web/Security/User_activation#transient_activation
  requestFullscreen: () => {
    webFrame.executeJavaScript('document.querySelector("video.player")?.ui.getControls().toggleFullScreen()', true).catch()
  },

  /**
   * @param {string} key
   * @returns {Promise<ArrayBuffer>}
   */
  playerCacheGet: (key) => {
    return ipcRenderer.invoke(IpcChannels.PLAYER_CACHE_GET, key)
  },

  /**
   * @param {string} key
   * @param {ArrayBuffer} value
   */
  playerCacheSet: async (key, value) => {
    await ipcRenderer.invoke(IpcChannels.PLAYER_CACHE_SET, key, value)
  },

  /**
   * @param {string} videoId
   * @param {string} context
   * @param {string} initialAttestationData
   * @param {string} ytConfig
   * @returns {Promise<string>}
   */
  generatePoToken: (videoId, context, initialAttestationData, ytConfig) => {
    return ipcRenderer.invoke(IpcChannels.GENERATE_PO_TOKEN, videoId, context, initialAttestationData, ytConfig)
  },

  chooseDefaultFolder: () => {
    ipcRenderer.send(IpcChannels.CHOOSE_DEFAULT_FOLDER)
  },

  /**
   * @param {string} filename
   * @param {ArrayBuffer} contents
   * @returns {Promise<boolean>}
   */
  writeToDefaultFolder: async (filename, contents) => {
    return await ipcRenderer.invoke(IpcChannels.WRITE_TO_DEFAULT_FOLDER, filename, contents)
  },

  /**
   * Writes a study-export file into the (once-asked) study directory.
   * @param {string} filename
   * @param {ArrayBuffer} contents
   * @returns {Promise<string | null>} the absolute file path, null when the directory prompt was cancelled
   */
  writeToStudyDirectory: async (filename, contents) => {
    return await ipcRenderer.invoke(IpcChannels.WRITE_TO_STUDY_DIRECTORY, filename, contents)
  },

  /**
   * Opens a study-directory file in shiroikuma-yosuga.
   * @param {string} filePath
   * @returns {Promise<boolean>}
   */
  openInYosuga: async (filePath) => {
    return await ipcRenderer.invoke(IpcChannels.OPEN_IN_YOSUGA, filePath)
  },

  /**
   * Desktop console log — the entries main has kept, oldest first, for backfilling the viewer.
   * @returns {Promise<object[]>}
   */
  getRendererLogs: async () => {
    return await ipcRenderer.invoke(IpcChannels.GET_RENDERER_LOGS)
  },

  /**
   * Where the on-disk copy of the console log lives.
   * @returns {Promise<string>}
   */
  getRendererLogPath: async () => {
    return await ipcRenderer.invoke(IpcChannels.GET_RENDERER_LOG_PATH)
  },

  /**
   * Subscribes to console entries as main captures them.
   * @param {(entry: object) => void} listener
   * @returns {() => void} unsubscribe
   */
  onRendererLogMessage: (listener) => {
    const wrapped = (_, entry) => listener(entry)

    ipcRenderer.on(IpcChannels.RENDERER_LOG_MESSAGE, wrapped)

    return () => ipcRenderer.removeListener(IpcChannels.RENDERER_LOG_MESSAGE, wrapped)
  },

  /**
   * Diagnostics (白い熊 UI settings) — the switches and the recorded files, all held by main.
   * @returns {Promise<{ on: Record<string, boolean>, keepDays: number, directory: string }>}
   */
  diagGetState: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_GET_STATE)
  },

  /**
   * @param {string} kind
   * @param {boolean} value
   * @param {string} version
   */
  diagSetKind: async (kind, value, version) => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_SET_KIND, kind, value, version)
  },

  /** @param {number} days */
  diagSetKeepDays: async (days) => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_SET_KEEP_DAYS, days)
  },

  /**
   * Fire and forget: main drops the line when the kind is off.
   * @param {string} kind
   * @param {string} text
   */
  diagAppend: (kind, text) => {
    ipcRenderer.send(IpcChannels.DIAG_APPEND, kind, text)
  },

  /** @returns {Promise<number>} the mark's number, 0 when nothing records */
  diagMark: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_MARK)
  },

  diagSummary: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_SUMMARY)
  },

  diagCleanup: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_CLEANUP)
  },

  diagPurge: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_PURGE)
  },

  /** @returns {Promise<{ path: string, files: number } | null>} */
  diagExport: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_EXPORT)
  },

  diagOpenDirectory: async () => {
    return await ipcRenderer.invoke(IpcChannels.DIAG_OPEN_DIRECTORY)
  },

  /**
   * @param {() => void} listener called whenever a switch changes in any window
   * @returns {() => void} unsubscribe
   */
  onDiagChanged: (listener) => {
    const wrapped = () => listener()

    ipcRenderer.on(IpcChannels.DIAG_CHANGED, wrapped)

    return () => ipcRenderer.removeListener(IpcChannels.DIAG_CHANGED, wrapped)
  },

  /**
   * Device sync — reads a snapshot out of the local sync directory.
   * @param {string} fileName
   * @returns {Promise<string | null>} null when the file does not exist
   */
  deviceSyncReadSnapshot: async (fileName) => {
    return await ipcRenderer.invoke(IpcChannels.DEVICE_SYNC_READ_SNAPSHOT, fileName)
  },

  /**
   * Device sync — publishes this device's snapshot into the local sync directory.
   * @param {string} fileName
   * @param {string} contents
   * @returns {Promise<string | null>} the absolute file path
   */
  deviceSyncWriteSnapshot: async (fileName, contents) => {
    return await ipcRenderer.invoke(IpcChannels.DEVICE_SYNC_WRITE_SNAPSHOT, fileName, contents)
  },

  /**
   * Device sync — fetches the phone's snapshot over ssh into the local directory.
   * The peer settings travel with the call: only the renderer's store knows a setting
   * that is still at its default, since the datastore holds no row until it changes.
   * @param {string} fileName
   * @param {{ host: string, port: number, args: string, remoteDir: string }} config
   * @returns {Promise<'fetched' | 'absent' | 'no-peer'>}
   */
  deviceSyncPullPeer: async (fileName, config) => {
    return await ipcRenderer.invoke(IpcChannels.DEVICE_SYNC_PULL_PEER, fileName, config)
  },

  /**
   * Device sync — delivers this device's snapshot to the phone over ssh.
   * @param {string} fileName
   * @param {string} contents
   * @param {{ host: string, port: number, args: string, remoteDir: string }} config
   * @returns {Promise<'pushed' | 'no-peer'>}
   */
  deviceSyncPushOwn: async (fileName, contents, config) => {
    return await ipcRenderer.invoke(IpcChannels.DEVICE_SYNC_PUSH_OWN, fileName, contents, config)
  },

  /**
   * Device sync — copies the datastores aside before the first ever merge.
   * @param {string} stamp `yyyy-MM-dd_HH-mm-ss`
   * @returns {Promise<string | null>} the backup directory
   */
  deviceSyncBackupDatastores: async (stamp) => {
    return await ipcRenderer.invoke(IpcChannels.DEVICE_SYNC_BACKUP_DATASTORES, stamp)
  },

  /**
   * Opens a downloaded video's file in the (once-asked) download directory; it is
   * written as it is muxed and only appears under its real name on finish.
   * @param {string} filename
   * @returns {Promise<string | null>} a handle id, null when the directory prompt was cancelled
   */
  /**
   * Asks for another download directory with the main process's picker.
   * @returns {Promise<string | null>} the chosen path, null when cancelled
   */
  chooseDownloadDirectory: async () => {
    return await ipcRenderer.invoke(IpcChannels.CHOOSE_DOWNLOAD_DIRECTORY)
  },

  downloadFileOpen: async (filename) => {
    return await ipcRenderer.invoke(IpcChannels.DOWNLOAD_FILE_OPEN, filename)
  },

  /**
   * @param {string} id
   * @param {number} position
   * @param {Uint8Array} data
   * @returns {Promise<void>}
   */
  downloadFileWrite: async (id, position, data) => {
    return await ipcRenderer.invoke(IpcChannels.DOWNLOAD_FILE_WRITE, id, position, data)
  },

  /**
   * @param {string} id
   * @returns {Promise<string>} the absolute path of the finished file
   */
  downloadFileFinish: async (id) => {
    return await ipcRenderer.invoke(IpcChannels.DOWNLOAD_FILE_FINISH, id)
  },

  /**
   * Closes and deletes an unfinished download.
   * @param {string} id
   * @returns {Promise<void>}
   */
  downloadFileAbort: async (id) => {
    return await ipcRenderer.invoke(IpcChannels.DOWNLOAD_FILE_ABORT, id)
  },

  /**
   * @returns {Promise<{ present: boolean, importedAt: number, signedOut: boolean }>}
   */
  youtubeAccountStatus: async () => {
    return await ipcRenderer.invoke(IpcChannels.YOUTUBE_ACCOUNT_STATUS)
  },

  /**
   * Asks for a cookies.txt with the file picker and stores its YouTube login.
   * @returns {Promise<{ present: boolean, importedAt: number, signedOut: boolean } | null>} null when cancelled
   */
  youtubeAccountImport: async () => {
    return await ipcRenderer.invoke(IpcChannels.YOUTUBE_ACCOUNT_IMPORT)
  },

  /**
   * @returns {Promise<void>}
   */
  youtubeAccountForget: async () => {
    return await ipcRenderer.invoke(IpcChannels.YOUTUBE_ACCOUNT_FORGET)
  },

  /**
   * Sends a request to www.youtube.com signed in as the imported account.
   * @param {string} url
   * @param {{ method?: string, headers?: Record<string, string>, body?: string }} init
   * @returns {Promise<{ status: number, contentType: string, body: string, signedOut: boolean }>}
   */
  youtubeAccountFetch: async (url, init) => {
    return await ipcRenderer.invoke(IpcChannels.YOUTUBE_ACCOUNT_FETCH, url, init)
  },

  relaunch: () => {
    ipcRenderer.send(IpcChannels.RELAUNCH_REQUEST)
  },

  /**
   * @param {import('../main/externalPlayer').ExternalPlayerPayload} payload
   */
  openInExternalPlayer: (payload) => {
    // require the user to have interacted with the page recently
    if (navigator.userActivation.isActive) {
      ipcRenderer.send(IpcChannels.OPEN_IN_EXTERNAL_PLAYER, payload)
    }
  },

  /**
   * @param {(
   *   externalPlayer: string,
   *   unsuportedActions: (import('../constants').UnsupportedPlayerAction)[],
   *   isPlaylist: boolean
   * ) => void} handler
   */
  handleOpenInExternalPlayerResult: (handler) => {
    ipcRenderer.on(IpcChannels.OPEN_IN_EXTERNAL_PLAYER_RESULT,
      (event, externalPlayer, unsupportedActions, isPlaylist) => {
        handler(externalPlayer, unsupportedActions, isPlaylist)
      })
  },

  /**
   * @param {number} factor
   */
  setZoomFactor: (factor) => {
    if (typeof factor === 'number' && factor > 0) {
      webFrame.setZoomFactor(factor)
    }
  },

  /**
   * @returns {Promise<{ label: string, value: number, active: boolean }[]>}
   */
  getNavigationHistory: () => {
    return ipcRenderer.invoke(IpcChannels.GET_NAVIGATION_HISTORY)
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbSettings: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_SETTINGS, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbHistory: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_HISTORY, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbProfiles: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_PROFILES, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbPlaylists: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_PLAYLISTS, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbSearchHistory: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_SEARCH_HISTORY, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbSubscriptionCache: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_SUBSCRIPTION_CACHE, data ? { action, data } : { action })
  },

  /**
   * @param {number} action
   * @param {any} [data]
   */
  dbTranscripts: (action, data) => {
    return ipcRenderer.invoke(IpcChannels.DB_TRANSCRIPTS, data ? { action, data } : { action })
  },

  /**
   * @param {(route: string) => void} handler
   */
  handleChangeView: (handler) => {
    ipcRenderer.on(IpcChannels.CHANGE_VIEW, (_, route) => {
      handler(route)
    })
  },

  /**
   * @param {(url: string) => void} handler
   */
  handleOpenUrl: (handler) => {
    ipcRenderer.on(IpcChannels.OPEN_URL, (_, url) => {
      handler(url)
    })
    ipcRenderer.send(IpcChannels.APP_READY)
  },

  /**
   * Pass `null` to clear the handler
   * @param {(text: string) => void | null} handler
   */
  handleUpdateSearchInputText: (handler) => {
    if (currentUpdateSearchInputTextListener) {
      ipcRenderer.off(IpcChannels.UPDATE_SEARCH_INPUT_TEXT, currentUpdateSearchInputTextListener)
      currentUpdateSearchInputTextListener = undefined
    }

    if (handler) {
      currentUpdateSearchInputTextListener = (_, text) => {
        handler(text)
      }

      ipcRenderer.on(IpcChannels.UPDATE_SEARCH_INPUT_TEXT, currentUpdateSearchInputTextListener)
      ipcRenderer.send(IpcChannels.SEARCH_INPUT_HANDLING_READY)
    }
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncSettings: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_SETTINGS, (_, { event, data }) => {
      handler(event, data)
    })
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncHistory: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_HISTORY, (_, { event, data }) => {
      handler(event, data)
    })
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncSearchHistory: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_SEARCH_HISTORY, (_, { event, data }) => {
      handler(event, data)
    })
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncProfiles: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_PROFILES, (_, { event, data }) => {
      handler(event, data)
    })
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncPlaylists: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_PLAYLISTS, (_, { event, data }) => {
      handler(event, data)
    })
  },

  /**
   * @param {(event: number, data: any) => void} handler
   */
  handleSyncSubscriptionCache: (handler) => {
    ipcRenderer.on(IpcChannels.SYNC_SUBSCRIPTION_CACHE, (_, { event, data }) => {
      handler(event, data)
    })
  }
}
