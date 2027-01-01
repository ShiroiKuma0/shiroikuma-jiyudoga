/*
 * 白い熊 fork: one search of a directory tree for the file dialog — walk once, filter many times.
 * Ported from 白い熊 書類管理 (filelist/SkSearchSession.kt), on java.io.File. No Android in this
 * file, so that it can be compiled and tried on the PC.
 *
 * The tree under the directory is walked once per search and its names are kept in memory; every
 * further key and chip filters that list. Results appear while the walk is still running. The
 * query is read by SkTagQuery; the filters narrow what it found: one kind of file, and codes,
 * years, tags, "untagged".
 */

package io.freetubeapp.freetube.files

import java.io.Closeable
import java.io.File
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException

/** What is looked for: the text as typed, how it is read, the chips that are on. */
data class SkSearchSpec(
  val query: String,
  val isRegex: Boolean,
  val chips: Set<String>,
  val hidden: Boolean
)

/** The kinds of file: what the filters count and what the icon of an entry is chosen by. */
enum class SkFileKind {
  PICTURES, VIDEOS, AUDIO, DOCUMENTS, ARCHIVES, APPS, DIRECTORIES, OTHER;

  companion object {
    private val ENDINGS: Map<String, SkFileKind> = buildMap {
      fun of(kind: SkFileKind, endings: String) = endings.split(' ').forEach { put(it, kind) }
      of(PICTURES, "jpg jpeg png gif webp bmp heic heif avif svg tif tiff ico")
      of(VIDEOS, "mp4 mkv webm mov avi 3gp m4v ts mpg mpeg wmv flv")
      of(AUDIO, "mp3 flac ogg oga opus m4a wav aac wma mka mid midi")
      of(APPS, "apk apks xapk apkm")
      of(ARCHIVES, "zip 7z rar tar gz tgz xz bz2 zst")
      of(
        DOCUMENTS,
        "pdf txt md org json xml html htm csv tsv yaml yml ini conf srt vtt ass log epub mobi azw3 " +
          "doc docx odt rtf xls xlsx ods ppt pptx odp js css kt java py sh el tex opml"
      )
    }

    fun ending(name: String): String = name.substringAfterLast('.', "").lowercase()

    fun of(name: String, isDirectory: Boolean): SkFileKind =
      if (isDirectory) DIRECTORIES else ENDINGS[ending(name)] ?: OTHER
  }
}

object SkSearchChip {
  const val KIND = "k:"
  const val TAG = "t:"
  const val UNTAGGED = "u"
}

class SkFoundFile(
  val directory: String,
  val name: String,
  val isDirectory: Boolean,
  val modified: Long,
  val size: Long
)

class SkSearchResult(
  val spec: SkSearchSpec,
  val files: List<SkFoundFile>,
  /** Every name that fits, also those past the most that are handed over. */
  val found: Int,
  /** The names looked at so far; hidden ones only where they are shown. */
  val total: Int,
  val isDone: Boolean,
  /** A query that cannot be read (a broken regular expression). */
  val error: String?,
  val kinds: List<Pair<SkFileKind, Int>>,
  val codes: List<Pair<String, Int>>,
  val years: List<Pair<String, Int>>,
  val tags: List<Pair<String, Int>>,
  val untagged: Int
)

/** The tags of all names under the directory, whatever is looked for: the most used first. */
class SkAllTags(
  val codes: List<Pair<String, Int>>,
  val years: List<Pair<String, Int>>,
  val words: List<Pair<String, Int>>
)

class SkFileSearch(
  private val root: File,
  private val tagList: () -> List<SkTag>,
  /** Called on the search's own thread whenever [result] or [allTags] is a new one. */
  private val onChange: () -> Unit
) : Closeable {
  private val lock = Any()

  // The walked tree, appended to by the walk under the lock.
  private val directories = ArrayList<String>()
  private val names = ArrayList<String>()
  private val parents = ArrayList<Int>()
  private val hiddenOnes = ArrayList<Boolean>()
  private var isWalkDone = false

  @Volatile private var isClosed = false
  @Volatile private var wanted = 0

  @Volatile var result: SkSearchResult? = null
    private set
  @Volatile var allTags = SkAllTags(emptyList(), emptyList(), emptyList())
    private set

  // Everything below belongs to the filter thread.
  private val filter = Executors.newSingleThreadExecutor()
  private var running = -1
  private var spec: SkSearchSpec? = null
  private var query: SkTagQuery? = null
  private var tagChips = emptyList<String>()
  private var kindChips = emptySet<String>()
  private var untaggedChip = false
  private var scanned = 0
  private var foundCount = 0
  private var looked = 0
  private val found = ArrayList<SkFoundFile>()
  private var counts = SkTagCounts()
  private val kindCounts = IntArray(SkFileKind.values().size)
  private var counted = 0
  private var allCounts = SkTagCounts()

  private val walker = Thread({ walk() }, "file-dialog-walk").apply {
    isDaemon = true
    priority = Thread.MIN_PRIORITY
    start()
  }

  fun setSpec(spec: SkSearchSpec) {
    val id = ++wanted
    later {
      this.spec = spec
      query = SkTagQuery.parse(spec.query, spec.isRegex, tagList())
      tagChips = spec.chips.filter { it.startsWith(SkSearchChip.TAG) }
        .map { SkTags.fold(it.substring(SkSearchChip.TAG.length)) }
      kindChips = spec.chips.filter { it.startsWith(SkSearchChip.KIND) }.toSet()
      untaggedChip = SkSearchChip.UNTAGGED in spec.chips
      running = id
      scanned = 0
      foundCount = 0
      looked = 0
      found.clear()
      counts = SkTagCounts()
      kindCounts.fill(0)
      advance()
    }
  }

  override fun close() {
    isClosed = true
    walker.interrupt()
    filter.shutdownNow()
  }

  private fun later(work: () -> Unit) {
    try {
      filter.execute(work)
    } catch (_: RejectedExecutionException) {
      // closed in between
    }
  }

  private fun walk() {
    val waiting = ArrayDeque<Pair<File, Boolean>>()
    waiting += root to false
    var told = System.currentTimeMillis()
    while (waiting.isNotEmpty() && !isClosed) {
      val (directory, below) = waiting.removeFirst()
      val children = directory.listFiles() ?: continue
      if (children.isEmpty()) continue
      children.sortWith(compareBy(String.CASE_INSENSITIVE_ORDER) { it.name })
      val inside = ArrayList<Pair<File, Boolean>>()
      // A link to a directory is not entered: it may lead back up.
      children.forEach { child ->
        val hidden = below || child.name.startsWith(".")
        if (child.isDirectory && !isLink(child)) inside += child to hidden
      }
      synchronized(lock) {
        directories += directory.path
        children.forEach { child ->
          names += child.name
          parents += directories.lastIndex
          hiddenOnes += below || child.name.startsWith(".")
        }
      }
      // Depth first, so that the groups come in the order of the tree.
      waiting.addAll(0, inside)
      val now = System.currentTimeMillis()
      if (now - told > WALK_INTERVAL_MILLIS) {
        told = now
        later { advance() }
      }
    }
    synchronized(lock) { isWalkDone = true }
    later { advance() }
  }

  private fun isLink(file: File): Boolean = try {
    java.nio.file.Files.isSymbolicLink(file.toPath())
  } catch (_: Exception) {
    false
  }

  /** Filter the names that came since the last time, and hand over what there is. */
  private fun advance() {
    if (isClosed) return
    countAllTags()
    val spec = spec
    val query = query
    // A newer search is waiting: it starts over anyway.
    if (spec == null || query == null || running != wanted) {
      if (spec == null) onChange()
      return
    }
    val from = scanned
    val newNames: List<String>
    val newParents: List<Int>
    val newHidden: List<Boolean>
    val allDirectories: List<String>
    val isDone: Boolean
    synchronized(lock) {
      newNames = names.subList(from, names.size).toList()
      newParents = parents.subList(from, parents.size).toList()
      newHidden = hiddenOnes.subList(from, hiddenOnes.size).toList()
      allDirectories = directories.toList()
      isDone = isWalkDone
    }
    for (index in newNames.indices) {
      if (index and 0x3FF == 0 && (running != wanted || isClosed)) return
      if (newHidden[index] && !spec.hidden) continue
      ++looked
      val name = newNames[index]
      if (!query.matchesName(name)) continue
      val facts = SkNameFacts(name)
      if (untaggedChip && facts.parts.tags.isNotEmpty()) continue
      if (!tagChips.all { facts.hasTag(it) }) continue
      val directory = allDirectories[newParents[index]]
      val file = File(directory, name)
      val isDirectory = file.isDirectory
      val kind = SkFileKind.of(name, isDirectory)
      // Counted before the kind narrows: the shares of the kinds.
      ++kindCounts[kind.ordinal]
      if (kindChips.isNotEmpty() && SkSearchChip.KIND + kind.name !in kindChips) continue
      ++foundCount
      if (found.size < MOST) {
        found += SkFoundFile(directory, name, isDirectory, file.lastModified(), if (isDirectory) 0 else file.length())
      }
      counts.add(facts.parts, true)
    }
    scanned += newNames.size
    if (isClosed || running != wanted) return
    result = SkSearchResult(
      spec, found.toList(), foundCount, looked, isDone, query.error,
      SkFileKind.values().map { it to kindCounts[it.ordinal] }.filter { it.second > 0 },
      SkTagCounts.sorted(counts.codes), SkTagCounts.sorted(counts.years),
      SkTagCounts.sorted(counts.words), counts.untagged
    )
    onChange()
  }

  private fun countAllTags() {
    val newNames = synchronized(lock) { names.subList(counted, names.size).toList() }
    if (newNames.isEmpty()) return
    counted += newNames.size
    newNames.forEach { if (it.contains(SkTags.SEPARATOR)) allCounts.add(SkTagName.split(it), true) }
    allTags = SkAllTags(
      SkTagCounts.sorted(allCounts.codes), SkTagCounts.sorted(allCounts.years),
      SkTagCounts.sorted(allCounts.words)
    )
  }

  companion object {
    private const val WALK_INTERVAL_MILLIS = 400L

    /** The most entries handed to the page; the counts go on past it. */
    const val MOST = 2000
  }
}
