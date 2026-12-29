package io.freetubeapp.freetube.automation

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.webkit.WebView
import org.json.JSONObject
import org.json.JSONTokener
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Fork (白い熊 自由動画): answers `screen_state` for the screenshot hand-off from 自由作業盤.
 *
 * It says what video is on the screen NOW, and the link that opens that video at that position
 * again (`https://youtu.be/<id>?t=<seconds>`, which [io.freetubeapp.freetube.MainActivity] already
 * takes through its VIEW intent filter). It starts nothing and changes nothing.
 *
 * The page is asked on the main thread, because a WebView may only be touched there. This runs
 * on a binder thread, so the wait is bounded: after [BUSY_TIMEOUT_MS] the answer is `ERROR:busy`.
 *
 * There is no incognito session in this app, so `private` is never answered.
 */
object ScreenState {

  /** The binder thread waits no longer than this for the page. */
  private const val BUSY_TIMEOUT_MS = 1500L

  /** Nothing of the kind on the screen: the caller takes it as “no link”, not as a fault. */
  private const val NO_VIDEO = "ERROR:no video on the screen"

  /** YouTube's own video id: eleven characters of `[A-Za-z0-9_-]`. */
  private val VIDEO_ID = Regex("^[A-Za-z0-9_-]{11}$")

  /**
   * Runs in the page. It returns a JSON string, or nothing usable when the page is not a watch page.
   * The route is hash-based (`#/watch/<id>`), and the video element is the one the player owns.
   */
  private const val PAGE_JS = """(function () {
  var match = /^#\/watch\/([A-Za-z0-9_-]{11})/.exec(location.hash || '');
  var video = document.querySelector('video');
  if (!match || !video) return JSON.stringify({ error: 'no video' });
  var title = document.querySelector('h1.videoTitle');
  var channel = document.querySelector('.channelName');
  return JSON.stringify({
    id: match[1],
    time: video.currentTime,
    title: title ? title.textContent.trim() : '',
    author: channel ? channel.textContent.trim() : ''
  });
})()"""

  @Volatile
  private var webView: WebView? = null

  /** Called by the activity once its WebView exists, and with `null` when it is destroyed. */
  fun attach(view: WebView?) {
    webView = view
  }

  /** The `screen_state` answer: a flat Bundle of strings, `result` first. */
  fun ask(): Bundle {
    val view = webView ?: return fail(NO_VIDEO)

    val latch = CountDownLatch(1)
    var raw: String? = null
    Handler(Looper.getMainLooper()).post {
      view.evaluateJavascript(PAGE_JS) { value ->
        raw = value
        latch.countDown()
      }
    }
    if (!latch.await(BUSY_TIMEOUT_MS, TimeUnit.MILLISECONDS)) {
      return fail("ERROR:busy")
    }

    val page = parse(raw) ?: return fail(NO_VIDEO)

    val id = page.optString("id")
    val time = page.optDouble("time", Double.NaN)
    if (!VIDEO_ID.matches(id) || time.isNaN() || time < 0.0) {
      return fail(NO_VIDEO)
    }

    val seconds = time.toLong()
    val title = page.optString("title")
    val author = page.optString("author")

    return Bundle().apply {
      putString(AutomationProvider.KEY_RESULT, "OK")
      putString("kind", "video")
      if (title.isNotEmpty()) putString("title", title)
      if (author.isNotEmpty()) putString("author", author)
      putString("url", "https://youtu.be/$id?t=$seconds")
    }
  }

  /**
   * `evaluateJavascript` hands back the JSON encoding of the page’s return value: a string literal
   * holding our JSON, or `null`. Anything else is no video.
   */
  private fun parse(raw: String?): JSONObject? {
    if (raw.isNullOrEmpty() || raw == "null") return null
    return runCatching {
      val inner = JSONTokener(raw).nextValue() as? String ?: return null
      val page = JSONObject(inner)
      if (page.has("error")) null else page
    }.getOrNull()
  }

  private fun fail(why: String) = Bundle().apply { putString(AutomationProvider.KEY_RESULT, why) }
}
