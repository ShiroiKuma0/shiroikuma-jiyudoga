package io.freetubeapp.freetube.files

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.ThumbnailUtils
import android.net.Uri
import android.os.Environment
import android.os.StatFs
import android.os.storage.StorageManager
import android.util.Base64
import android.util.Size
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.graphics.drawable.toBitmap
import io.freetubeapp.freetube.backup.BackupWriter
import io.freetubeapp.freetube.helpers.SafPaths
import io.freetubeapp.freetube.javascript.AsyncJSCommunicator
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.UUID.randomUUID
import java.util.concurrent.Executors
import org.json.JSONArray
import org.json.JSONObject

/**
 * Fork (白い熊 自由動画): the disk behind the one file dialog (SkuiFileDialog.vue), reached from
 * the page as `AndroidFiles`. The page draws the dialog; here directories are read, small pictures
 * made, names searched and what the dialog remembers is kept. It works on real paths, which takes
 * the access to all files; without it the page asks Android's own picker instead.
 */
class FileDialogInterface(
  private val context: Context,
  private val webView: WebView,
  private val communicator: AsyncJSCommunicator
) {
  private val reader = Executors.newSingleThreadExecutor()
  private val painter = Executors.newFixedThreadPool(3)

  private val prefs get() = context.getSharedPreferences("jiyudoga_file_dialog", Context.MODE_PRIVATE)

  @JavascriptInterface
  fun isAvailable(): Boolean = BackupWriter.hasAllFilesAccess()

  // region What the dialog remembers

  /**
   * How the page is scaled, and how the dialog was left. `widthDp` is the width of the page in dp:
   * the page works out from it how many of its pixels are one dp.
   */
  @JavascriptInterface
  fun state(): String {
    val looks = JSONObject()
    prefs.all.forEach { (key, value) -> if (key.startsWith("look_")) looks.put(key.removePrefix("look_"), value) }
    return JSONObject()
      .put("widthDp", (webView.width / context.resources.displayMetrics.density).toDouble())
      .put("order", prefs.getString("order", "name"))
      .put("hidden", prefs.getBoolean("hidden", false))
      .put("looks", looks)
      .put("last", prefs.getString("last", ""))
      .toString()
  }

  @JavascriptInterface
  fun keepOrder(order: String) = prefs.edit().putString("order", order).apply()

  @JavascriptInterface
  fun keepHidden(hidden: Boolean) = prefs.edit().putBoolean("hidden", hidden).apply()

  @JavascriptInterface
  fun keepLook(use: String, look: String) = prefs.edit().putString("look_$use", look).apply()

  private fun used(): List<String> = prefs.getString("used", "").orEmpty().split('\n').filter { it.isNotEmpty() }

  /** The dialog was finished in this directory: it begins there the next time. */
  @JavascriptInterface
  fun keepDirectory(path: String) {
    val used = (listOf(path) + used().filter { it != path }).take(MOST_USED + 1)
    prefs.edit().putString("last", path).putString("used", used.joinToString("\n")).apply()
  }

  // endregion

  // region Paths

  /** The path a stored address stands for: a `file:` one, or the device directory of a picked tree. */
  @JavascriptInterface
  fun pathOf(address: String): String = SafPaths.treeUriToPath(address)

  @JavascriptInterface
  fun addressOf(path: String): String = Uri.fromFile(File(path)).toString()

  /** Where to begin: the path, or the nearest directory above it that is there. */
  @JavascriptInterface
  fun startIn(path: String): String {
    val top = Environment.getExternalStorageDirectory().path
    var at: File? = File(if (path.isEmpty()) top else SafPaths.normalisePath(path))
    while (at != null && !at.canRead()) at = at.parentFile
    while (at != null && !at.isDirectory) at = at.parentFile
    return at?.path?.takeIf { it != "/" && it != "/storage" && it != "/storage/emulated" } ?: top
  }

  /** A typed path: the directory it names, or the one its file lies in; "" when nothing is there. */
  @JavascriptInterface
  fun typed(text: String): String {
    val wanted = File(SafPaths.normalisePath(text.trim().removePrefix("file://")))
    return when {
      wanted.isDirectory -> wanted.path
      wanted.isFile -> wanted.parent.orEmpty()
      else -> ""
    }
  }

  @JavascriptInterface
  fun exists(path: String): Boolean = File(path).exists()

  @JavascriptInterface
  fun makeDirectory(path: String): Boolean = File(path).mkdir()

  // endregion

  // region The list

  private fun entry(name: String, isDirectory: Boolean, modified: Long, size: Long) = JSONObject()
    .put("name", name)
    .put("dir", isDirectory)
    .put("time", modified)
    .put("size", size)
    .put("kind", SkFileKind.of(name, isDirectory).name)

  /** Resolves `{ readable, entries, total, free, storages, used }` of a directory. */
  @JavascriptInterface
  fun read(path: String): String {
    val id = "${randomUUID()}"
    reader.execute {
      try {
        val directory = File(path)
        val children = directory.listFiles()
        val entries = JSONArray()
        children?.forEach {
          val isDirectory = it.isDirectory
          entries.put(entry(it.name, isDirectory, it.lastModified(), if (isDirectory) 0 else it.length()))
        }
        val room = runCatching { StatFs(path) }.getOrNull()
        val used = JSONArray()
        used().filter { it != path && File(it).isDirectory }.take(MOST_USED).forEach { used.put(it) }
        communicator.resolveQuietly(
          id,
          JSONObject()
            .put("readable", children != null)
            .put("entries", entries)
            .put("total", room?.totalBytes ?: 0)
            .put("free", room?.availableBytes ?: 0)
            .put("storages", storages())
            .put("used", used)
            .toString()
        )
      } catch (ex: Exception) {
        communicator.rejectQuietly(id, ex.toString())
      }
    }
    return id
  }

  /** The phone's own storage first, with an empty name, then every card or stick that is in. */
  private fun storages(): JSONArray {
    val list = JSONArray()
    list.put(JSONObject().put("path", Environment.getExternalStorageDirectory().path).put("name", ""))
    runCatching {
      context.getSystemService(StorageManager::class.java).storageVolumes.forEach { volume ->
        if (volume.isPrimary) return@forEach
        if (volume.state != Environment.MEDIA_MOUNTED && volume.state != Environment.MEDIA_MOUNTED_READ_ONLY) return@forEach
        val path = volume.uuid?.let { "/storage/$it" } ?: return@forEach
        list.put(JSONObject().put("path", path).put("name", volume.getDescription(context) ?: path))
      }
    }
    return list
  }

  /** Resolves the small picture of a file as a data address, "" where it has none. */
  @JavascriptInterface
  fun picture(path: String): String {
    val id = "${randomUUID()}"
    painter.execute {
      val address = runCatching {
        val bitmap = paint(File(path)) ?: return@runCatching ""
        val out = ByteArrayOutputStream()
        // An app's icon has clear parts, a photograph has none.
        val png = bitmap.hasAlpha()
        bitmap.compress(if (png) Bitmap.CompressFormat.PNG else Bitmap.CompressFormat.JPEG, 82, out)
        "data:image/${if (png) "png" else "jpeg"};base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
      }.getOrDefault("")
      communicator.resolveQuietly(id, address)
    }
    return id
  }

  private fun paint(file: File): Bitmap? = when (SkFileKind.of(file.name, false)) {
    SkFileKind.PICTURES ->
      runCatching { ThumbnailUtils.createImageThumbnail(file, Size(EDGE, EDGE), null) }.getOrNull() ?: run {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(file.path, bounds)
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= EDGE && bounds.outHeight / (sample * 2) >= EDGE) sample *= 2
        BitmapFactory.decodeFile(file.path, BitmapFactory.Options().apply { inSampleSize = sample })
      }
    SkFileKind.VIDEOS -> ThumbnailUtils.createVideoThumbnail(file, Size(EDGE, EDGE), null)
    SkFileKind.APPS -> {
      val manager = context.packageManager
      manager.getPackageArchiveInfo(file.path, 0)?.applicationInfo?.apply {
        sourceDir = file.path
        publicSourceDir = file.path
      }?.loadIcon(manager)?.toBitmap(192, 192)
    }
    else -> null
  }

  // endregion

  // region The search

  @Volatile private var search: SkFileSearch? = null

  /** Starts to walk the tree under a directory; `file-dialog-search` events say there is news. */
  @JavascriptInterface
  fun searchOpen(path: String) {
    search?.close()
    search = SkFileSearch(File(path), { SkTagStore.tags(context) }) {
      webView.post { webView.evaluateJavascript("window.dispatchEvent(new Event('file-dialog-search'))", null) }
    }
  }

  @JavascriptInterface
  fun searchClose() {
    search?.close()
    search = null
  }

  /** @param chips the chips that are on, one to a line */
  @JavascriptInterface
  fun searchFor(query: String, isRegex: Boolean, chips: String, hidden: Boolean) {
    search?.setSpec(SkSearchSpec(query, isRegex, chips.split('\n').filter { it.isNotEmpty() }.toSet(), hidden))
  }

  private fun counted(list: List<Pair<String, Int>>, most: Int = Int.MAX_VALUE) = JSONArray().apply {
    list.take(most).forEach { put(JSONArray().put(it.first).put(it.second)) }
  }

  /** What was found last, `{}` before anything was. */
  @JavascriptInterface
  fun searchResult(): String {
    val result = search?.result ?: return "{}"
    val groups = JSONArray()
    result.files.groupBy { it.directory }.forEach { (directory, files) ->
      val entries = JSONArray()
      files.forEach { entries.put(entry(it.name, it.isDirectory, it.modified, it.size)) }
      groups.put(JSONObject().put("path", directory).put("entries", entries))
    }
    return JSONObject()
      .put("query", result.spec.query)
      .put("groups", groups)
      .put("listed", result.files.size)
      .put("found", result.found)
      .put("total", result.total)
      .put("done", result.isDone)
      .put("error", result.error ?: "")
      .put("kinds", counted(result.kinds.map { it.first.name to it.second }))
      .put("codes", counted(result.codes, MOST_CHIPS))
      .put("years", counted(result.years, MOST_CHIPS))
      .put("tags", counted(result.tags, MOST_CHIPS))
      .put("untagged", result.untagged)
      .toString()
  }

  /** How the page is to read a query: `{ head, tail, tagged }`, the tail from " -- " on. */
  @JavascriptInterface
  fun describeQuery(query: String): String {
    val (head, tail) = SkTagTyping.split(query)
    return JSONObject().put("head", head).put("tail", tail)
      .put("tagged", SkTagQuery.divider(query) != null).toString()
  }

  @JavascriptInterface
  fun withDivider(query: String): String = SkTagTyping.withDivider(query)

  @JavascriptInterface
  fun completeTag(query: String, tag: String): String = SkTagTyping.complete(query, tag)

  /** One more tag of the search, or one less where it is there already. */
  @JavascriptInterface
  fun toggleTag(query: String, tag: String): String {
    val there = SkTagTyping.termsOf(query, tag, SkTagStore.tags(context))
    return if (there.isEmpty()) SkTagTyping.add(query, tag) else SkTagTyping.remove(query, there)
  }

  /** Takes out a term as it is written, "-" and "|" included. */
  @JavascriptInterface
  fun removeTerm(query: String, term: String): String = SkTagTyping.remove(query, listOf(term))

  private fun chip(name: String, also: String, count: Int, isOn: Boolean) = JSONObject()
    .put("name", name).put("also", also).put("count", count).put("on", isOn)

  /** The tags that begin with the word being typed; the most used ones while nothing is typed. */
  @JavascriptInterface
  fun suggestTags(query: String): String {
    val all = search?.allTags ?: return "[]"
    val list = SkTagStore.tags(context)
    val also = list.associate { it.name to it.also }
    val word = SkTags.fold(SkTagTyping.word(query))
    fun begins(tag: String): Boolean {
      val folded = SkTags.fold(tag)
      // "227" offers "[227]", "2019" offers "(2019)"
      return folded.startsWith(word) || folded.trimStart('[', '(').startsWith(word)
    }
    val counted = (all.codes + all.years + all.words).sortedByDescending { it.second }
    val names = counted.mapTo(HashSet()) { it.first }
    val terms = SkTagTyping.terms(query)
    val out = JSONArray()
    (counted + list.filter { it.name !in names }.map { it.name to 0 }).asSequence()
      .filter { (tag, _) ->
        if (word.isEmpty()) {
          tag !in terms
        } else {
          begins(tag) || also[tag].orEmpty().any { SkTags.fold(it).startsWith(word) }
        }
      }
      .take(MOST_SUGGESTED)
      .forEach { (tag, count) -> out.put(chip(tag, also[tag]?.firstOrNull().orEmpty(), count, false)) }
    return out.toString()
  }

  /** `{ hasList, chosen, groups, codes, years, others }` for the panel "All tags". */
  @JavascriptInterface
  fun allTags(query: String): String {
    val list = SkTagStore.tags(context)
    val all = search?.allTags ?: SkAllTags(emptyList(), emptyList(), emptyList())
    val counts = (all.codes + all.years + all.words).toMap()
    val also = list.associate { it.name to it.also.firstOrNull().orEmpty() }
    fun chips(tags: List<String>) = JSONArray().apply {
      tags.forEach { tag ->
        val isOn = SkTagTyping.termsOf(query, tag, list).isNotEmpty()
        put(chip(tag, also[tag].orEmpty(), counts[tag] ?: 0, isOn))
      }
    }
    fun most(tags: List<Pair<String, Int>>) = chips(tags.map { it.first }.filter { it !in also }.take(MOST_IN_PANEL))

    val groups = JSONArray()
    list.groupBy { it.group }.forEach { (group, tags) ->
      groups.put(JSONObject().put("title", group).put("tags", chips(tags.map { it.name })))
    }
    val chosen = JSONArray()
    SkTagTyping.terms(query).forEach { chosen.put(chip(it, also[it].orEmpty(), counts[it] ?: 0, true)) }
    return JSONObject()
      .put("hasList", list.isNotEmpty())
      .put("chosen", chosen)
      .put("groups", groups)
      .put("codes", most(all.codes))
      .put("years", most(all.years))
      .put("others", most(all.words))
      .toString()
  }

  @JavascriptInterface
  fun getTagListPath(): String = SkTagStore.path(context)

  @JavascriptInterface
  fun setTagListPath(path: String) = SkTagStore.setPath(context, path)

  // endregion

  companion object {
    private const val EDGE = 360
    private const val MOST_USED = 6
    private const val MOST_CHIPS = 80
    private const val MOST_SUGGESTED = 30
    private const val MOST_IN_PANEL = 200
  }
}
