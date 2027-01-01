package io.freetubeapp.freetube.files

import android.content.Context
import java.io.File

/**
 * The tag list — an Org file whose path is a setting on the UI page (SkTagList reads it). Every
 * app of 白い熊 reads the same file. After 白い熊 書類管理's SkTagStore; this app only reads it.
 */
object SkTagStore {
  private const val PREFS = "jiyudoga_file_dialog"
  private const val KEY_PATH = "tag_list_path"

  private var cached: List<SkTag> = emptyList()
  private var cachedOf = ""

  fun path(context: Context): String =
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_PATH, "").orEmpty()

  fun setPath(context: Context, path: String) =
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY_PATH, path.trim()).apply()

  /** The tags of the list; read again when the file has changed. Empty without a file. */
  @Synchronized
  fun tags(context: Context): List<SkTag> {
    val path = path(context)
    if (path.isEmpty()) return emptyList()
    val file = File(path)
    val state = "$path|${file.length()}|${file.lastModified()}"
    if (state != cachedOf) {
      cached = runCatching { SkTagList.parse(file.readText()) }.getOrDefault(emptyList())
      cachedOf = state
    }
    return cached
  }
}
