package io.freetubeapp.freetube.javascript

import android.webkit.WebView
import java.util.concurrent.ConcurrentHashMap

class AsyncJSCommunicator(givenWebView: WebView) {
  private val webView = givenWebView
  private var syncMessages: MutableMap<String, String> = ConcurrentHashMap()

  /**
   * resolves a js promise given the id
   */
  fun resolve(id: String, message: String) {
    syncMessages[id] = message
    webView.dispatchEvent("$id-resolve")
  }

  /**
   * rejects a js promise given the id
   */
  fun reject(id: String, message: String) {
    syncMessages[id] = message
    webView.dispatchEvent("$id-reject")
  }

  /*
   * The same two for the file dialog, whose answers may come while a name is being typed: through
   * evaluateJavascript, since loading a `javascript:` address can put the keyboard away.
   */
  fun resolveQuietly(id: String, message: String) = quietly(id, "resolve", message)

  fun rejectQuietly(id: String, message: String) = quietly(id, "reject", message)

  private fun quietly(id: String, outcome: String, message: String) {
    syncMessages[id] = message
    webView.post { webView.evaluateJavascript("window.dispatchEvent(new Event('$id-$outcome'))", null) }
  }

  /**
   * emits a progress update for a pending js promise; the latest message wins
   */
  fun progress(id: String, message: String) {
    syncMessages["$id-progress"] = message
    webView.dispatchEvent("$id-progress")
  }

  fun getSyncMessage(promise: String): String? {
    val value = syncMessages[promise]
    syncMessages.remove(promise)
    return value
  }
}
