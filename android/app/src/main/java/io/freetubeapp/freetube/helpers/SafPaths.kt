package io.freetubeapp.freetube.helpers

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import androidx.documentfile.provider.DocumentFile
import java.io.File

/**
 * Fork (白い熊 自由動画): SAF tree ⇄ absolute path helpers, shared by the JS interface
 * (study hand-off) and the headless state-export receiver — the receiver has no
 * Activity, so this cannot live on FreeTubeJavaScriptInterface.
 */
object SafPaths {

  /**
   * A chosen directory as a DocumentFile: a `file:` address from the app's own file dialog, or the
   * tree address Android's picker gives (which every directory chosen before that dialog has).
   */
  fun directory(context: Context, address: String): DocumentFile? {
    val uri = Uri.parse(address)
    return if (uri.scheme == "file") {
      uri.path?.let { DocumentFile.fromFile(File(it)) }
    } else {
      DocumentFile.fromTreeUri(context, uri)
    }
  }

  /**
   * Creates a file under exactly this name. On a `file:` directory DocumentFile appends the ending
   * of the MIME type to a name that has it already ("x.zip.zip"), so no type is named there.
   */
  fun create(directory: DocumentFile, mimeType: String, name: String): DocumentFile? =
    directory.createFile(if (directory.uri.scheme == "file") "*/*" else mimeType, name)

  /**
   * Derives the absolute filesystem path of an ExternalStorageProvider tree uri, or a `file:` one.
   * Returns "" for non-device providers (cloud, network, …), which have no path.
   */
  fun treeUriToPath(tree: String): String {
    val uri = try { Uri.parse(tree) } catch (_: Exception) { return "" }
    if (uri.scheme == "file") {
      return uri.path.orEmpty()
    }
    if (uri.authority != "com.android.externalstorage.documents") {
      return ""
    }
    val documentId = try { DocumentsContract.getTreeDocumentId(uri) } catch (_: Exception) { return "" }
    val parts = documentId.split(":", limit = 2)
    val volume = parts[0]
    val relativePath = if (parts.size > 1) parts[1] else ""
    val root = if (volume == "primary") "/storage/emulated/0" else "/storage/$volume"
    return if (relativePath.isEmpty()) root else "$root/${relativePath.trimEnd('/')}"
  }

  /** Trailing slashes and a `/sdcard` prefix normalised away, so two paths compare equal. */
  fun normalisePath(path: String): String {
    var p = path.trim().trimEnd('/')
    if (p == "/sdcard" || p.startsWith("/sdcard/")) {
      p = "/storage/emulated/0" + p.removePrefix("/sdcard")
    }
    return p.ifEmpty { "/" }
  }
}
