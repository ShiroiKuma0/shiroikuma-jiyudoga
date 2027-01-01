package io.freetubeapp.freetube.javascript

import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.media.session.PlaybackState.STATE_PAUSED
import android.os.Build
import android.os.ParcelFileDescriptor
import android.provider.DocumentsContract
import android.provider.Settings
import android.webkit.JavascriptInterface
import androidx.core.content.FileProvider
import androidx.core.net.toUri
import androidx.documentfile.provider.DocumentFile
import io.freetubeapp.freetube.KeepAliveService
import io.freetubeapp.freetube.account.YoutubeAccount
import io.freetubeapp.freetube.activities.FreeTubeActivity
import io.freetubeapp.freetube.backup.AutomationAuth
import io.freetubeapp.freetube.backup.BackupWriter
import io.freetubeapp.freetube.backup.StateBackup
import io.freetubeapp.freetube.backup.StateCategories
import io.freetubeapp.freetube.diag.Diag
import io.freetubeapp.freetube.helpers.AppLanguage
import io.freetubeapp.freetube.helpers.MediaSessionFacade
import io.freetubeapp.freetube.helpers.Promise
import io.freetubeapp.freetube.helpers.SafPaths
import io.freetubeapp.freetube.share.ShareInterface
import io.freetubeapp.freetube.helpers.WriteMode
import io.freetubeapp.freetube.helpers.getDataDirectory
import io.freetubeapp.freetube.helpers.getFileName
import io.freetubeapp.freetube.helpers.readBytes
import io.freetubeapp.freetube.helpers.readText
import io.freetubeapp.freetube.helpers.resolveAmbiguousUri
import io.freetubeapp.freetube.helpers.writeBytes
import io.freetubeapp.freetube.sync.SyncFiles
import io.freetubeapp.freetube.webviews.FreeTubeWebView
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.nio.ByteBuffer
import java.nio.channels.FileChannel
import java.nio.charset.Charset
import java.util.UUID.randomUUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.io.encoding.Base64
import kotlin.io.encoding.ExperimentalEncodingApi
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

const val DATA_DIRECTORY = "data://"

class FreeTubeJavaScriptInterface(
  private val context: FreeTubeActivity,
  private val webView: FreeTubeWebView
) {
  private val coroutineScope = CoroutineScope(Dispatchers.Main)
  private val mediaSession: MediaSessionFacade = MediaSessionFacade(
    context,
    "media_controls",
    { event ->
      webView.dispatchEvent(event)
    },
    { position ->
      webView.dispatchEvent("media-seek", "position", position)
    }
  )
  val jsCommunicator: AsyncJSCommunicator = AsyncJSCommunicator(webView)

  companion object {
    private const val JISHO_PACKAGE = "shiroikuma.jisho"
    private const val DOWNLOAD_USER_AGENT =
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36"

    /** Generous: BotGuard runs an interpreter it downloads, and this only fires on failure. */
    private const val POTOKEN_TIMEOUT_MS = 15000L
  }

  // region Media Notifications
  /**
   * creates a media notification
   * @param title the track name / video title
   * @param artist the author / channel name
   * @param duration the duration in milliseconds of the video
   * @param thumbnail a URL to the thumbnail for the video
   */
  @JavascriptInterface
  fun createMediaSession(title: String, artist: String, duration: Long = 0, thumbnail: String? = null) {
    mediaSession
      .setMetadata(title, artist, duration, thumbnail)
      .setState(STATE_PAUSED, 0)
      .push()
  }

  /**
   * updates the playback state of a media notification
   */
  @JavascriptInterface
  fun updateMediaSessionState(state: String?, position: String? = null) {
    mediaSession
      .setState(
        state?.toInt(),
        position?.toLong()
      )
  }

  /**
   * updates the track information of a media notification
   */
  @JavascriptInterface
  fun updateMediaSessionData(trackName: String, artist: String, duration: Long, art: String? = null) {
    mediaSession
      .setMetadata(
        trackName,
        artist,
        duration,
        art
      )
  }

  @JavascriptInterface
  fun cancelMediaNotification() {
    mediaSession.cancel()
  }

  // endregion

  // region File Helpers
  /**
   * @param directory a shortened directory uri
   * @return a full directory uri
   */
  @JavascriptInterface
  fun getDirectory(directory: String): String? {
    return if (directory == DATA_DIRECTORY) {
      context.getDataDirectory()
    } else {
      directory
    }
  }

  @JavascriptInterface
  fun revokePermissionForTree(treeUri: String) {
    // a directory from the app's own file dialog was never granted on its own
    if (treeUri.startsWith("file:")) return
    context.revokeUriPermission(
      treeUri.toUri(),
      Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
    )
  }

  @JavascriptInterface
  fun listFilesInTree(tree: String): String {
    val directory = SafPaths.directory(context, tree)
    val files = directory?.listFiles()?.joinToString(",") { file ->
      "{ \"uri\": \"${file.uri}\", \"fileName\": \"${file.name}\", \"isFile\": ${file.isFile}, \"isDirectory\": ${file.isDirectory} }"
    }
    return "[${files ?: ""}]"
  }

  @JavascriptInterface
  fun createFileInTree(tree: String, fileName: String): String? {
    val directory = SafPaths.directory(context, tree)
    return directory?.createFile("*/*", fileName)?.uri?.toString()
  }

  // Both added with the study export (b66ebdb9b) and lost in the FreeTubeAndroid 0.25.1.1
  // merge (0e23a04d8), which left the study export calling methods that no longer existed.
  @JavascriptInterface
  fun createOrReplaceFileInTree(tree: String, fileName: String): String {
    val directory = SafPaths.directory(context, tree)!!
    directory.findFile(fileName)?.delete()
    return directory.createFile("*/*", fileName)!!.uri.toString()
  }

  @JavascriptInterface
  fun deleteFileInTree(tree: String, fileName: String): Boolean {
    val directory = SafPaths.directory(context, tree) ?: return false
    return directory.findFile(fileName)?.delete() ?: false
  }
  // endregion

  // region Download files
  // The download button muxes in JS while the video arrives and writes the result here,
  // position by position (the muxer seeks back to fill in sizes once it knows them), so a
  // long video never has to fit in the WebView's memory.
  private class DownloadFile(
    val document: DocumentFile,
    val descriptor: ParcelFileDescriptor,
    val channel: FileChannel
  )

  private val downloadFiles = ConcurrentHashMap<String, DownloadFile>()

  @Volatile
  private var downloadOpenError = ""

  /**
   * Why the last [openDownloadFile] returned "" — the page shows it and writes it to the
   * `download` diagnostics, since the empty id alone says nothing.
   */
  @JavascriptInterface
  fun downloadOpenError(): String = downloadOpenError

  /**
   * Creates (or replaces) a file in the tree and opens it for positional writes.
   * @return a handle id, "" when the file could not be created (see [downloadOpenError])
   */
  @JavascriptInterface
  fun openDownloadFile(tree: String, fileName: String): String {
    downloadOpenError = ""
    return try {
      val directory = SafPaths.directory(context, tree)
      if (directory == null) {
        downloadOpenError = "the directory address is not a document tree"
        return ""
      }
      if (!directory.canWrite()) {
        downloadOpenError = "the directory is not writable (access revoked, or the directory is gone)"
        return ""
      }
      directory.findFile(fileName)?.delete()
      val document = directory.createFile("*/*", fileName)
      if (document == null) {
        downloadOpenError = "the directory refused to create the file"
        return ""
      }
      val descriptor = context.contentResolver.openFileDescriptor(document.uri, "rw")
      if (descriptor == null) {
        document.delete()
        downloadOpenError = "the created file could not be opened"
        return ""
      }
      val id = "${randomUUID()}"
      downloadFiles[id] = DownloadFile(document, descriptor, FileOutputStream(descriptor.fileDescriptor).channel)
      id
    } catch (ex: Exception) {
      downloadOpenError = "${ex.javaClass.simpleName}: ${ex.message}"
      ""
    }
  }

  /**
   * Writes base64 (optionally a data url) at a byte position.
   * @return a js promise id
   */
  @OptIn(ExperimentalEncodingApi::class)
  @JavascriptInterface
  fun writeDownloadFile(id: String, position: Double, content: String): String {
    return Promise<String, String> { resolve, reject ->
      val file = downloadFiles[id]
      if (file == null) {
        reject("Unknown download file")
      } else {
        try {
          val base64 = content.substringAfter("base64,")
          val buffer = ByteBuffer.wrap(Base64.decode(base64))
          var offset = position.toLong()
          while (buffer.hasRemaining()) {
            offset += file.channel.write(buffer, offset)
          }
          resolve("")
        } catch (ex: Throwable) {
          reject(ex.toString())
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @JavascriptInterface
  fun closeDownloadFile(id: String): Boolean {
    val file = downloadFiles.remove(id) ?: return false
    return try {
      file.channel.force(true)
      file.channel.close()
      file.descriptor.close()
      true
    } catch (ex: Exception) {
      false
    }
  }

  @JavascriptInterface
  fun abortDownloadFile(id: String) {
    val file = downloadFiles.remove(id) ?: return
    try {
      file.channel.close()
      file.descriptor.close()
    } catch (_: Exception) {
    }
    file.document.delete()
  }
  // endregion

  // region IO
  @JavascriptInterface
  fun listFilesInDataDir(): String {
    val directory = context.getDataDirectory()
    return if (directory == null) {
      "[]"
    } else {
      "[${
        File(directory).listFiles()?.joinToString(",") { file ->
          "{ \"uri\": \"$DATA_DIRECTORY${file.name}\", \"fileName\": \"${file.name}\", \"isFile\": ${file.isFile}, \"isDirectory\": ${file.isDirectory} }"
        } ?: ""
      }]"
    }
  }

  /**
   * reads a file from storage
   */
  @JavascriptInterface
  fun readFile(uri: String): String {
    return Promise(coroutineScope) { resolve, reject ->
      val file = context.resolveAmbiguousUri(uri)
      if (file != null) {
        try {
          resolve(context.contentResolver
            .readBytes(file.uri)
            ?.toString(Charset.forName("utf-8")))
        } catch (ex: Throwable) {
          reject(ex.stackTraceToString())
        }
      } else {
        reject("File not found from given uri")
      }
    }.addJsCommunicator(jsCommunicator)
  }

  // Lost in the FreeTubeAndroid 0.25.1.1 merge like the study export's two, which left the import
  // of a font file calling a method that no longer existed.
  /** Reads a binary file; resolves its bytes as base64. */
  @OptIn(ExperimentalEncodingApi::class)
  @JavascriptInterface
  fun readFileBase64(uri: String): String {
    return Promise<String, String> { resolve, reject ->
      try {
        resolve(Base64.encode(context.contentResolver.readBytes(uri.toUri())!!))
      } catch (ex: Throwable) {
        reject(ex.toString())
      }
    }.addJsCommunicator(jsCommunicator)
  }

  /**
   * writes a file to storage
   */
  @OptIn(ExperimentalEncodingApi::class)
  @JavascriptInterface
  fun writeFile(uri: String, content: String): String {
    return Promise(coroutineScope) { resolve, reject ->
      val file = context.resolveAmbiguousUri(uri)
      if (file != null) {
        val bytes = if (content.startsWith("data:")) {
          Base64.decode(content.split("base64,")[1])
        } else {
          content.toByteArray()
        }
        context.contentResolver.writeBytes(
          file.uri,
          bytes
        )
        resolve("")
      } else {
        reject("File not found from given uri")
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @OptIn(ExperimentalEncodingApi::class)
  @JavascriptInterface
  fun appendFile(uri: String, content: String): String {
    return Promise(coroutineScope) { resolve, reject ->
      val file = context.resolveAmbiguousUri(uri)
      if (file != null) {
        val bytes = if (content.startsWith("data:")) {
          Base64.decode(content.split("base64,")[1])
        } else {
          content.toByteArray()
        }
        context.contentResolver.writeBytes(
          file.uri,
          bytes,
          WriteMode.Append
        )
        resolve("")
      } else {
        reject("File not found from given uri")
      }
    }.addJsCommunicator(jsCommunicator)
  }
  // endregion

  // region Dialogs
  /**
   * requests a save dialog, resolves a js promise when done, resolves with `USER_CANCELED` if the user cancels
   * @return a js promise id
   */
  @JavascriptInterface
  fun requestSaveDialog(fileName: String, fileType: String): String {
    return Promise(coroutineScope) { resolve, reject ->
      context.launchIntent(
        Intent(Intent.ACTION_CREATE_DOCUMENT)
          .addCategory(Intent.CATEGORY_OPENABLE)
          .setType(fileType)
          .putExtra(Intent.EXTRA_TITLE, fileName)
      ).then {
        if (it?.resultCode == Activity.RESULT_CANCELED) {
          resolve("USER_CANCELED")
        }
        try {
          val payload = JSONObject()
          payload.put("uri", it?.data?.data)
          resolve(payload)
        } catch (ex: Exception) {
          reject(ex.toString())
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @JavascriptInterface
  fun requestOpenDialog(fileTypes: String): String {
    return Promise(coroutineScope) { resolve, reject ->
      context.launchIntent(
        Intent(Intent.ACTION_GET_CONTENT)
          .setType("*/*")
          .putExtra(Intent.EXTRA_MIME_TYPES, fileTypes.split(",").toTypedArray())
      ).then {
        if (it?.resultCode == Activity.RESULT_CANCELED) {
          resolve("USER_CANCELED")
        }
        try {
          val uri = it?.data?.data
          if (uri != null) {
            val mimeType = context.contentResolver.getType(uri)
            val fileName = context.contentResolver.getFileName(uri)
            val payload = JSONObject()
            payload.put("uri", uri)
            payload.put("type", mimeType)
            payload.put("fileName", fileName)
            resolve(payload)
          } else {
            reject("Uri from intent was null")
          }
        } catch (ex: Exception) {
          reject(ex.toString())
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @JavascriptInterface
  fun requestDirectoryAccessDialog(): String {
    return Promise(coroutineScope) { resolve, reject ->
      context.launchIntent(
        Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
      ).then {
        if (it?.resultCode == Activity.RESULT_CANCELED) {
          resolve("USER_CANCELED")
        }
        try {
          val uri = it?.data?.data
          if (uri != null) {
            context.contentResolver.takePersistableUriPermission(
              uri,
              Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            )
            resolve(uri)
          } else {
            reject("Uri from intent was null")
          }
        } catch (ex: Exception) {
          reject(ex.toString())
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  // endregion

  // region YouTube account (age-restricted videos) — see account/YoutubeAccount.kt

  /** @return `{ present, importedAt, signedOut }` as JSON */
  @JavascriptInterface
  fun youtubeAccountStatus(): String = YoutubeAccount.status(context).toString()

  /**
   * Picks a cookies.txt and stores its YouTube login.
   * @return a js promise id resolving to the status JSON, or `USER_CANCELED`
   */
  @JavascriptInterface
  fun importYoutubeCookies(): String {
    return Promise(coroutineScope) { resolve, reject ->
      context.launchIntent(
        Intent(Intent.ACTION_GET_CONTENT)
          .addCategory(Intent.CATEGORY_OPENABLE)
          .setType("*/*")
      ).then { result ->
        val uri = result?.data?.data
        if (result?.resultCode != Activity.RESULT_OK || uri == null) {
          resolve("USER_CANCELED")
        } else {
          CoroutineScope(Dispatchers.IO).launch {
            try {
              val text = context.contentResolver.openInputStream(uri)
                ?.use { it.readBytes().toString(Charsets.UTF_8) }
                ?: throw Exception("Could not read the file")
              resolve(YoutubeAccount.import(context, text).toString())
            } catch (ex: Exception) {
              reject(ex.message ?: ex.javaClass.name)
            }
          }
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  /** The same for a cookies.txt the app's own file dialog has opened. */
  @JavascriptInterface
  fun importYoutubeCookiesFrom(uri: String): String {
    return Promise<String, String> { resolve, reject ->
      try {
        val text = context.contentResolver.readBytes(uri.toUri())?.toString(Charsets.UTF_8)
          ?: throw Exception("Could not read the file")
        resolve(YoutubeAccount.import(context, text).toString())
      } catch (ex: Exception) {
        reject(ex.message ?: ex.javaClass.name)
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @JavascriptInterface
  fun forgetYoutubeCookies() = YoutubeAccount.forget(context)

  /**
   * Sends one request to www.youtube.com as the account.
   * @param init `{ method?, headers?, body? }` as JSON
   * @return a js promise id resolving to `{ status, contentType, body, signedOut }` as JSON
   */
  @JavascriptInterface
  fun youtubeAccountFetch(url: String, init: String): String {
    return Promise<String, String> { resolve, reject ->
      try {
        resolve(YoutubeAccount.fetch(context, url, JSONObject(init)).toString())
      } catch (ex: Exception) {
        reject(ex.message ?: ex.javaClass.name)
      }
    }.addJsCommunicator(jsCommunicator)
  }
  // endregion

  // region Study export (jisho hand-off)

  /**
   * Streams a URL into a content uri on a background coroutine, with progress
   * events. Uses chunked Range requests (googlevideo throttles single long
   * GETs) and returns a promise id resolving to the number of bytes written.
   */
  @JavascriptInterface
  fun downloadToUri(url: String, uri: String): String {
    val id = "${randomUUID()}"
    coroutineScope.launch(Dispatchers.IO) {
      try {
        var totalBytes = -1L
        var written = 0L
        var lastReportedBytes = 0L
        val chunkSize = 9L * 1024L * 1024L
        var singleRequest = false

        context.contentResolver.openOutputStream(uri.toUri(), "wt")!!.use { output ->
          while (totalBytes < 0 || written < totalBytes) {
            val connection = URL(url).openConnection() as HttpURLConnection
            connection.instanceFollowRedirects = true
            connection.setRequestProperty("User-Agent", DOWNLOAD_USER_AGENT)
            if (!singleRequest) {
              connection.setRequestProperty("Range", "bytes=$written-${written + chunkSize - 1}")
            }
            connection.connect()

            val code = connection.responseCode
            if (code == 200) {
              // server ignored the Range header, read everything in one go
              singleRequest = true
            } else if (code != 206) {
              connection.disconnect()
              throw Exception("HTTP $code while downloading")
            }

            if (totalBytes < 0) {
              totalBytes = if (code == 206) {
                connection.getHeaderField("Content-Range")?.substringAfter('/')?.toLongOrNull() ?: -2L
              } else {
                connection.contentLengthLong
              }
            }

            connection.inputStream.use { input ->
              val buffer = ByteArray(64 * 1024)
              while (true) {
                val read = input.read(buffer)
                if (read < 0) break
                output.write(buffer, 0, read)
                written += read
                if (written - lastReportedBytes >= 512 * 1024) {
                  lastReportedBytes = written
                  jsCommunicator.progress(id, "{ \"bytes\": $written, \"total\": $totalBytes }")
                }
              }
            }
            connection.disconnect()

            // unknown total length: a single (possibly ranged) response is all we get
            if (singleRequest || totalBytes == -2L) break
          }
        }

        if (written == 0L) {
          throw Exception("downloaded 0 bytes")
        }
        jsCommunicator.resolve(id, "$written")
      } catch (ex: Exception) {
        try {
          if (uri.startsWith("file:")) {
            uri.toUri().path?.let { File(it).delete() }
          } else {
            DocumentFile.fromSingleUri(context, uri.toUri())?.delete()
          }
        } catch (_: Exception) {}
        jsCommunicator.reject(id, ex.stackTraceToString())
      }
    }
    return id
  }

  /**
   * pulls the latest progress message of a pending promise ("" when none)
   */
  @JavascriptInterface
  fun getProgress(id: String): String {
    return try {
      jsCommunicator.getSyncMessage("$id-progress") ?: ""
    } catch (ex: Exception) {
      ""
    }
  }

  @JavascriptInterface
  fun isJishoInstalled(): Boolean {
    return try {
      context.packageManager.getPackageInfo(JISHO_PACKAGE, 0)
      true
    } catch (ex: Exception) {
      false
    }
  }

  /**
   * Hands a downloaded study video over to shiroikuma-jisho via an explicit
   * intent (contract documented in jisho's hand-off.md).
   */
  @JavascriptInterface
  fun openStudyVideoInJisho(videoPath: String, subtitlePath: String, studyDir: String, title: String, videoId: String): String {
    return try {
      val intent = Intent("shiroikuma.jisho.intent.action.STUDY_VIDEO")
      intent.setClassName(JISHO_PACKAGE, "$JISHO_PACKAGE.MainActivity")
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      intent.putExtra("path", videoPath)
      intent.putExtra("subtitlePath", subtitlePath)
      intent.putExtra("studyDir", studyDir)
      intent.putExtra("title", title)
      intent.putExtra("videoId", videoId)
      intent.putExtra("source", "jiyudoga")
      context.startActivity(intent)
      "ok"
    } catch (ex: Exception) {
      "error: $ex"
    }
  }

  // endregion

  // region Backup (Export / Import + 保存復元 automation)

  /**
   * The one category model, straight out of [StateCategories] — the Export/Import panel in
   * the UI settings page renders whatever this returns, so nothing is duplicated in JS.
   */
  @JavascriptInterface
  fun listBackupCategories(): String {
    val list = JSONArray()
    StateCategories.ALL.forEach { category ->
      list.put(
        JSONObject()
          .put("id", category.id)
          .put("label", category.label)
          .put("parent", category.parent ?: JSONObject.NULL)
          .put("leaf", category.store != null)
          .put("defaultSelected", category.defaultSelected)
      )
    }
    return list.toString()
  }

  /**
   * The absolute path of a device-storage tree uri, "" for a provider that has none. The
   * download dialog, the UI settings page and the study export call this by name.
   */
  @JavascriptInterface
  fun treeUriToPath(tree: String): String = SafPaths.treeUriToPath(tree)

  /** `{}` when unset, otherwise `{ tree, path, name }` of the configured backup directory. */
  @JavascriptInterface
  fun getBackupDirectory(): String {
    val tree = AutomationAuth.directoryUri(context) ?: return "{}"
    val directory = BackupWriter.configuredDirectory(context)
    val path = SafPaths.treeUriToPath(tree)
    return JSONObject()
      .put("tree", tree)
      .put("path", path)
      .put("name", directory?.name ?: path.substringAfterLast('/').ifEmpty { tree })
      .put("valid", directory != null)
      .toString()
  }

  /** SAF directory picker; resolves the tree uri (already persisted) or `USER_CANCELED`. */
  @JavascriptInterface
  fun pickBackupDirectory(): String {
    val id = "${randomUUID()}"
    context.launchIntent(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)).then { result ->
      try {
        val uri = result?.data?.data
        if (result?.resultCode == Activity.RESULT_CANCELED || uri == null) {
          jsCommunicator.resolve(id, "USER_CANCELED")
        } else {
          context.contentResolver.takePersistableUriPermission(
            uri,
            Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
          )
          AutomationAuth.setDirectoryUri(context, uri.toString())
          jsCommunicator.resolve(id, uri.toString())
        }
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.stackTraceToString())
      }
    }
    return id
  }

  /** The backup directory as the app's own file dialog gives it: a `file:` address. */
  @JavascriptInterface
  fun setBackupDirectory(address: String) = AutomationAuth.setDirectoryUri(context, address)

  /**
   * The newest backup in the configured directory — the page queries this on open so the
   * "last export" line is always current. `{}` when there is no directory or no backup.
   */
  @JavascriptInterface
  fun getLatestBackup(): String {
    val directory = BackupWriter.configuredDirectory(context) ?: return "{}"
    val newest = runCatching {
      directory.listFiles()
        .filter { it.isFile && StateBackup.isBackupName(it.name ?: "") }
        .maxByOrNull { it.lastModified() }
    }.getOrNull() ?: return "{}"
    return JSONObject()
      .put("name", newest.name)
      .put("timestamp", newest.lastModified())
      .put("bytes", newest.length())
      .toString()
  }

  /**
   * Writes ONE zip holding the selected categories into the configured directory.
   * Resolves `{ name, path, bytes, human, categories }`.
   */
  @JavascriptInterface
  fun exportState(items: String): String {
    val id = "${randomUUID()}"
    val ids = items.split(",").map { it.trim() }.filter { it.isNotEmpty() }
    coroutineScope.launch(Dispatchers.IO) {
      try {
        val written = BackupWriter.write(context, ids)
        jsCommunicator.resolve(
          id,
          JSONObject()
            .put("name", written.path.substringAfterLast('/'))
            .put("path", written.path)
            .put("bytes", written.bytes)
            .put("human", StateBackup.humanSize(written.bytes))
            .put("categories", written.categories)
            .toString()
        )
      } catch (ex: BackupWriter.NoDirectory) {
        jsCommunicator.reject(id, "no-directory")
      } catch (ex: BackupWriter.NoStorageAccess) {
        jsCommunicator.reject(id, "no-storage-access")
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.message ?: ex.javaClass.simpleName)
      }
    }
    return id
  }

  /** Restores the selected categories a picked archive carries. Resolves a summary. */
  @JavascriptInterface
  fun importState(uri: String, items: String): String {
    val id = "${randomUUID()}"
    val ids = items.split(",").map { it.trim() }.filter { it.isNotEmpty() }
    coroutineScope.launch(Dispatchers.IO) {
      try {
        val bytes = context.contentResolver.readBytes(uri.toUri())
          ?: throw Exception("could not read the picked archive")
        jsCommunicator.resolve(id, StateBackup.import(context, bytes, ids))
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.message ?: ex.javaClass.simpleName)
      }
    }
    return id
  }

  @JavascriptInterface
  fun hasAllFilesAccess(): Boolean = BackupWriter.hasAllFilesAccess()

  /** Android 10 has no such access, so nothing is asked for there. */
  @JavascriptInterface
  fun needsAllFilesAccess(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && !BackupWriter.hasAllFilesAccess()

  /** Opens the system All-Files-Access screen (needed only for `path` overrides). */
  @JavascriptInterface
  fun requestAllFilesAccess() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
      return
    }
    context.runOnUiThread {
      try {
        context.startActivity(
          Intent(
            Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
            "package:${context.packageName}".toUri()
          )
        )
      } catch (ex: Exception) {
        context.startActivity(Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION))
      }
    }
  }

  @JavascriptInterface
  fun isAutomationEnabled(): Boolean = AutomationAuth.isEnabled(context)

  @JavascriptInterface
  fun automationRequiresToken(): Boolean = AutomationAuth.requiresToken(context)

  @JavascriptInterface
  fun setAutomationRequiresToken(required: Boolean) =
    AutomationAuth.setRequiresToken(context, required)

  @JavascriptInterface
  fun setAutomationEnabled(enabled: Boolean) = AutomationAuth.setEnabled(context, enabled)

  @JavascriptInterface
  fun getAutomationToken(): String = AutomationAuth.token(context)

  @JavascriptInterface
  fun regenerateAutomationToken(): String = AutomationAuth.regenerate(context)

  /** On the UI thread: some OEM clipboards raise their own toast when the clip is set. */
  @JavascriptInterface
  fun copyToClipboard(label: String, text: String) {
    context.runOnUiThread {
      val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
      clipboard.setPrimaryClip(ClipData.newPlainText(label, text))
    }
  }

  /**
   * Fork (白い熊 自由動画): send the app to the background, as the back button always has once
   * there was nowhere left to go back to.
   *
   * `MainActivity.onBack` can no longer decide that on its own. Back is scoped to the open TAB
   * now (helpers/skuiTabs), so the WebView still having entries behind it says nothing about
   * whether THIS tab does: the page cancels the traversal when those entries belong to another
   * tab, and at the bottom of its own history calls this instead of leaving the button dead.
   */
  @JavascriptInterface
  fun moveAppToBack() {
    context.runOnUiThread {
      context.moveTaskToBack(true)
    }
  }

  // endregion

  // region Device sync

  /**
   * Fork (白い熊 自由動画): the phone's side of the device sync is only ever these three
   * calls — read the file the desktop published, publish our own, and copy the datastores
   * aside before the first merge. No socket is opened here, by design: the desktop app is
   * the courier, so nothing about syncing can hold the WiFi radio awake.
   */
  @JavascriptInterface
  fun readSyncFile(directory: String, name: String): String {
    val id = "${randomUUID()}"
    coroutineScope.launch(Dispatchers.IO) {
      try {
        // an empty string rather than a rejection: the other device simply not having
        // published yet is the ordinary state, not a failure
        jsCommunicator.resolve(id, SyncFiles.read(directory, name) ?: "")
      } catch (ex: SyncFiles.NoStorageAccess) {
        jsCommunicator.reject(id, "no-storage-access")
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.message ?: ex.javaClass.simpleName)
      }
    }
    return id
  }

  @JavascriptInterface
  fun writeSyncFile(directory: String, name: String, contents: String): String {
    val id = "${randomUUID()}"
    coroutineScope.launch(Dispatchers.IO) {
      try {
        jsCommunicator.resolve(id, SyncFiles.write(directory, name, contents))
      } catch (ex: SyncFiles.NoStorageAccess) {
        jsCommunicator.reject(id, "no-storage-access")
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.message ?: ex.javaClass.simpleName)
      }
    }
    return id
  }

  @JavascriptInterface
  fun backupSyncDatastores(directory: String, stamp: String): String {
    val id = "${randomUUID()}"
    coroutineScope.launch(Dispatchers.IO) {
      try {
        jsCommunicator.resolve(id, SyncFiles.backupDatastores(context, directory, stamp))
      } catch (ex: SyncFiles.NoStorageAccess) {
        jsCommunicator.reject(id, "no-storage-access")
      } catch (ex: Exception) {
        jsCommunicator.reject(id, ex.message ?: ex.javaClass.simpleName)
      }
    }
    return id
  }

  // endregion

  // region System

  @JavascriptInterface
  fun openExternalLink(url: String) {
    context.startActivity(
      Intent(Intent.ACTION_VIEW, url.toUri())
    )
  }

  /**
   * Holds a text file for the share dialog (share/ShareInterface.kt). Written into the one cache directory
   * `file_paths.xml` exposes, so the receiving app is granted that URI and nothing beside it.
   * The console log is otherwise trapped on the device: it never reaches logcat, and copying it
   * through the clipboard loses everything past the clipboard's size limit.
   * @return an empty string on success, the failure reason otherwise
   */
  @JavascriptInterface
  fun shareFile(fileName: String, mimeType: String, content: String): String {
    return try {
      val directory = File(context.cacheDir, "shared")
      directory.mkdirs()

      // Same name overwrites rather than accumulating: these are transient handover copies,
      // and the cache is not where a kept file belongs.
      val file = File(directory, fileName)
      file.writeText(content)

      val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)

      ShareInterface.hold(listOf(uri), mimeType, fileName)
      ""
    } catch (exception: Exception) {
      exception.message ?: "share failed"
    }
  }

  // region Diagnostics (白い熊 UI settings) — see diag/Diag.kt

  /** `{ on: { kind: bool }, keepDays, directory }` */
  @JavascriptInterface
  fun diagGetState(): String = Diag.state(context).toString()

  @JavascriptInterface
  fun diagSetKind(kind: String, value: Boolean, version: String) = Diag.set(context, kind, value, version)

  @JavascriptInterface
  fun diagSetKeepDays(days: Int) = Diag.setKeepDays(context, days)

  @JavascriptInterface
  fun diagAppend(kind: String, text: String) = Diag.log(kind, text)

  /** @return the mark's number, 0 when nothing is recording */
  @JavascriptInterface
  fun diagMark(): Int = Diag.mark(context, "the app")

  /** The same JSON shape as the desktop's `summarizeDiag`. */
  @JavascriptInterface
  fun diagSummary(): String = Diag.summary(context).toString()

  @JavascriptInterface
  fun diagCleanup(): Int = Diag.cleanup(context)

  @JavascriptInterface
  fun diagPurge(): Int = Diag.purge(context)

  /**
   * Picks a directory — offered at /sdcard/tmp first — and copies every file into a new
   * `yyyy-MM-dd_HH-mm-ss_jiyudoga-diag` subdirectory of it. Resolves the subdirectory's name,
   * `USER_CANCELED`, or an empty string when nothing was recorded.
   */
  @JavascriptInterface
  fun diagExport(): String {
    val id = "${randomUUID()}"
    val pick = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
      putExtra(
        DocumentsContract.EXTRA_INITIAL_URI,
        DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:tmp")
      )
    }
    context.launchIntent(pick).then { result ->
      val uri = result?.data?.data
      if (result?.resultCode == Activity.RESULT_CANCELED || uri == null) {
        jsCommunicator.resolve(id, "USER_CANCELED")
        return@then
      }
      Thread {
        try {
          jsCommunicator.resolve(id, Diag.exportTo(context, uri.toString()) ?: "")
        } catch (ex: Exception) {
          jsCommunicator.reject(id, ex.toString())
        }
      }.start()
    }
    return id
  }

  /** The same into a directory the app's own file dialog has chosen. */
  @JavascriptInterface
  fun diagExportTo(directory: String): String {
    return Promise<String, String> { resolve, reject ->
      try {
        resolve(Diag.exportTo(context, directory) ?: "")
      } catch (ex: Exception) {
        reject(ex.toString())
      }
    }.addJsCommunicator(jsCommunicator)
  }

  /** Holds every file for the share dialog. @return false when nothing is recorded */
  @JavascriptInterface
  fun diagShare(): Boolean {
    val uris = Diag.shareUris(context)
    if (uris.isEmpty()) return false
    ShareInterface.hold(uris, "text/plain")
    return true
  }

  // endregion

  @JavascriptInterface
  fun getLogs(): String {
    var logs = "["
    for (message in context.state.consoleMessages) {
      logs += "${message},"
    }
    // get rid of trailing comma
    if (logs.length > 1) {
      logs = logs.substring(0, logs.length - 1)
    }
    logs += "]"
    return logs
  }

  @JavascriptInterface
  fun restart() {
    context.restart()
  }

  /**
   * hides the splashscreen
   */
  @JavascriptInterface
  fun hideSplashScreen() {
    context.state.showSplashScreen = false
  }

  /**
   * The language the page has just applied — a BCP-47 tag, empty for "System default" — so that
   * what Kotlin shows by itself (notifications, the one toast) is in it too. See [AppLanguage].
   */
  @JavascriptInterface
  fun setAppLanguage(tag: String) {
    AppLanguage.set(context, tag)
  }

  @JavascriptInterface
  fun enableKeepScreenOn() {
    context.setKeepScreenOn(true)
  }

  @JavascriptInterface
  fun disableKeepScreenOn() {
    context.setKeepScreenOn(false)
  }

  /**
   * Fork (白い熊 自由動画): the Settings › General switch for the keep-alive foreground
   * service. The flag is read back by `MainActivity.onCreate` on the next launch; flipping
   * it here starts or stops the service straight away, so the notification appears and
   * disappears with the switch.
   */
  @JavascriptInterface
  fun isKeepAliveEnabled(): Boolean = KeepAliveService.isEnabled(context)

  @JavascriptInterface
  fun setKeepAliveEnabled(enabled: Boolean) {
    KeepAliveService.setEnabled(context, enabled)
    context.runOnUiThread {
      if (enabled) {
        context.startService(KeepAliveService.intent(context))
      } else {
        context.stopService(KeepAliveService.intent(context))
      }
    }
  }

  /**
   * used on the JS side for async js communication
   */
  @JavascriptInterface
  fun getSyncMessage(promise: String): String? {
    return jsCommunicator.getSyncMessage(promise)
  }

  /**
   *
   */
  @JavascriptInterface
  fun themeSystemUi(navigationHex: String, statusHex: String, navigationDarkMode: Boolean  = true,  statusDarkMode: Boolean = true) {
    context.themeSystemUi(navigationHex, statusHex, navigationDarkMode, statusDarkMode)
  }

  @JavascriptInterface
  fun getSystemTheme(): String {
    return if (context.state.darkMode) {
      "dark"
    } else {
      "light"
    }
  }

  @JavascriptInterface
  fun isAppPaused(): Boolean {
    return context.state.paused
  }

  @JavascriptInterface
  fun enterPromptMode() {
    webView.isVerticalScrollBarEnabled = false
    context.state.isInAPrompt = true
  }

  @JavascriptInterface
  fun exitPromptMode() {
    webView.isVerticalScrollBarEnabled = true
    context.state.isInAPrompt = false
  }

  @JavascriptInterface
  fun setScale(scale: Int) {
    webView.setScale(scale / 100.0, context)
  }

  // endregion

  // region Data Extraction

  private fun getBotGuardScript(
    videoId: String,
    sessionContext: String,
    initialAttestationData: String,
    ytConfig: String
  ): String {
    val script = context.assets.readText("botGuardScript.js")
    val functionName = script.split("export{")[1].split(" as default};")[0]
    val exportSection = "export{${functionName} as default};"
    val bakedScript =
      script.replace(exportSection, "; ${functionName}(\"$videoId\", $sessionContext, $initialAttestationData, $ytConfig)")
    return bakedScript
  }

  @JavascriptInterface
  fun generatePOToken(
    videoId: String,
    sessionContext: String,
    initialAttestationData: String,
    ytConfig: String
  ): String {
    return Promise(coroutineScope) { resolve, reject ->
      webView.post {
        try {
          val bgScript = getBotGuardScript(videoId, sessionContext, initialAttestationData, ytConfig)
          val bgWv = webView.generateBgWebview()

          // Upstream's rejectToken path reports the failures BotGuard itself throws, but a
          // WebView that never runs the script at all — a blocked request, a load that dies —
          // still reports nothing, and this promise would stay pending for ever with the watch
          // page spinning on a token that was never coming. Time it out: the caller treats a
          // missing content poToken as non-fatal and plays untokenised, far better than hanging.
          val settled = AtomicBoolean(false)
          val onTimeout = Runnable {
            if (settled.compareAndSet(false, true)) {
              bgWv.destroy()
              reject("BotGuard timed out after ${POTOKEN_TIMEOUT_MS}ms generating the poToken")
            }
          }
          webView.postDelayed(onTimeout, POTOKEN_TIMEOUT_MS)

          bgWv.jsInterface.onReturn {
            run {
              webView.post {
                if (settled.compareAndSet(false, true)) {
                  webView.removeCallbacks(onTimeout)
                  resolve(it)
                  bgWv.destroy()
                }
              }
            }
          }
          bgWv.jsInterface.onReject {
            run {
              webView.post {
                if (settled.compareAndSet(false, true)) {
                  webView.removeCallbacks(onTimeout)
                  reject(it)
                  bgWv.destroy()
                }
              }
            }
          }
          webView.post {
            bgWv.loadDataWithBaseURL(
              "https://www.youtube.com/",
              "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "<title></title>" +
                "</head>" +
                "<body>" +
                // We keep src/botGuardScript.js at upstream FreeTube's version rather than taking
                // FreeTubeAndroid's script-tag rewrite of it: that file is shared with the desktop
                // build, which runs it in an offscreen WebContentsView and works as it stands.
                // Android's problem is only that the interpreter lives on www.google.com, so a
                // cross-origin fetch cannot read the response back — so shim fetch here instead,
                // loading it as a <script> and handing `new Function()` a harmless stub to run.
                "<script>\n" +
                "window.ofetch = window.fetch\n" +
                "window.fetch = async (url, data) => {\n" +
                "  if (url.startsWith('https://www.google.com/')) {\n" +
                "    return new Promise((resolve, _) => {\n" +
                "    const script = document.createElement('script')\n" +
                "    script.src = url\n" +
                "    script.async = true\n" +
                // Attach the listener BEFORE appending: appending starts the load, so a cached
                // script could otherwise fire `load` with nothing listening and hang the promise.
                "     script.addEventListener('load', () => {\n" +
                "       resolve({ text: () => '() => {}' })\n" +
                "     })\n" +
                // Defensive now that the document carries a real <body>: append to whatever node
                // the parser has actually reached. Before this document grew one, document.body
                // was null here and the append threw, hanging playback on a spinner.
                "    const parent = document.body || document.head || document.documentElement\n" +
                "    parent.appendChild(script)\n" +
                "    })\n" +
                "  }\n" +
                // shouldInterceptRequest cannot see a request body, so pass it over the bridge and
                // tag the request; BotGuardWebView writes it back out. Only the /att/get fallback
                // needs this — GenerateIT is handed to the WebView untouched, body and all.
                "  const id = crypto.randomUUID()\n" +
                "  if (data && 'body' in data) {" +
                "    Android.queueBody(id, data.body)\n" +
                "    data.headers['x-fta-request-id'] = id\n" +
                "  }" +
                "  return await window.ofetch(url, data)\n" +
                "}</script>" +
                "<script>${bgScript}.then((TOKEN_RESULT) => { console.log(`Your potoken is \${TOKEN_RESULT}`); Android.returnToken(TOKEN_RESULT) }).catch((error) => { Android.rejectToken(error.toString()) })</script>" +
                "</body>" +
                "</html>",
              "text/html",
              "utf-8",
              null
            )
          }
        } catch (exception: Exception) {
          reject(exception.message ?: exception.javaClass.name)
        }
      }
    }.addJsCommunicator(jsCommunicator)
  }

  @JavascriptInterface
  fun runDecipherScript(id: String, code: String, timeout: String): String {
    webView.post {
      webView.generateSigWebview()
        .onLoad = {
          // pass data to other webview
          jsInterface.jsCommunicator.resolve(id, code)
          // dispatch event to read data
          dispatchEvent("message", "id", id)
          // when timeout is called, clean up webview
          postDelayed({
            destroy()
          }, timeout.toLong())
      }
    }
    return id
  }

  // endregion
}
