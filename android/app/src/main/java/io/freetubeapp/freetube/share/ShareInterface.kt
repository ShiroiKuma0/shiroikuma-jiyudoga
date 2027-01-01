package io.freetubeapp.freetube.share

import android.app.Activity
import android.content.ClipData
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.graphics.Rect
import android.net.Uri
import android.util.Base64
import android.view.HapticFeedbackConstants
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.graphics.drawable.toBitmap
import io.freetubeapp.freetube.activities.LaunchIntentActivity
import io.freetubeapp.freetube.javascript.AsyncJSCommunicator
import java.io.ByteArrayOutputStream
import java.text.Collator
import java.util.UUID.randomUUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import kotlin.math.roundToInt
import org.json.JSONArray
import org.json.JSONObject

/**
 * Fork (白い熊 自由動画): the apps behind the share dialog (SkuiShareDialog.vue), reached from the
 * page as `AndroidShare`. What is shared is held here as an intent ([hold]); the page draws the
 * dialog, keeps the order and the edits of the pills, and says where it goes.
 *
 * A direct target is one destination inside another app — the contract between the 白い熊 apps
 * (black-yellow-theme, "Direct targets in another app"; the reference is 書類管理's
 * SkShareDestination.kt). This app shares files only, so `shiroikuma.share.TEXT` is never asked.
 */
class ShareInterface(
  private val context: LaunchIntentActivity,
  private val webView: WebView,
  private val communicator: AsyncJSCommunicator
) {
  private val reader = Executors.newSingleThreadExecutor()
  private val painter = Executors.newFixedThreadPool(3)

  /** The icons of the apps, drawn once while the app runs. */
  private val icons = ConcurrentHashMap<String, String>()

  private val packages get() = context.packageManager

  /** The page's width in dp: it works out from it how many of its pixels are one dp. */
  @JavascriptInterface
  fun widthDp(): Double = (webView.width / context.resources.displayMetrics.density).toDouble()

  /** The tick when a pill is lifted. */
  @JavascriptInterface
  fun tick() {
    webView.post { webView.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS) }
  }

  // region The apps

  private fun png(bitmap: Bitmap): String {
    val bytes = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, bytes)
    return "data:image/png;base64," + Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
  }

  private fun takers(intent: Intent): List<android.content.pm.ResolveInfo> =
    packages.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY)
      .filter { it.activityInfo.exported && it.activityInfo.packageName != context.packageName }

  /** Resolves `[{ key, name, icon }]`: the apps that take what is held, by their names. */
  @JavascriptInterface
  fun targets(): String {
    val id = "${randomUUID()}"
    reader.execute {
      try {
        val list = takers(requireNotNull(held) { "nothing to share" })
          .map { it to it.loadLabel(packages).toString() }
          .sortedBy { it.second.lowercase() }
        val answer = JSONArray()
        for ((info, name) in list) {
          val key = ComponentName(info.activityInfo.packageName, info.activityInfo.name).flattenToString()
          val icon = icons.getOrPut(key) { runCatching { png(info.loadIcon(packages).toBitmap(ICON_PX, ICON_PX)) }.getOrDefault("") }
          answer.put(JSONObject().put("key", key).put("name", name).put("icon", icon))
        }
        communicator.resolveQuietly(id, answer.toString())
      } catch (ex: Exception) {
        communicator.rejectQuietly(id, ex.toString())
      }
    }
    return id
  }

  /** The icon of an app by its package; "" when it is not installed. */
  @JavascriptInterface
  fun appIcon(packageName: String): String = icons[packageName] ?: runCatching {
    png(packages.getApplicationIcon(packageName).toBitmap(ICON_PX, ICON_PX))
  }.getOrDefault("").also { if (it.isNotEmpty()) icons[packageName] = it }

  /** The same, answered later: for the long list of all apps. */
  @JavascriptInterface
  fun loadIcon(packageName: String): String {
    val id = "${randomUUID()}"
    painter.execute { communicator.resolveQuietly(id, appIcon(packageName)) }
    return id
  }

  /** Resolves `[{ app, name, sister }]`: the installed apps, by their names. */
  @JavascriptInterface
  fun installed(): String {
    val id = "${randomUUID()}"
    reader.execute {
      val answer = JSONArray()
      runCatching {
        packages.getInstalledApplications(PackageManager.GET_META_DATA)
          .map { it to it.loadLabel(packages).toString() }
          .sortedWith(compareBy(Collator.getInstance()) { it.second })
      }.getOrDefault(emptyList()).forEach { (info, name) ->
        val sister = info.packageName.startsWith("shiroikuma.") || info.metaData?.containsKey("shiroikuma.automation.contract") == true
        answer.put(JSONObject().put("app", info.packageName).put("name", name).put("sister", sister))
      }
      communicator.resolveQuietly(id, answer.toString())
    }
    return id
  }

  /** Resolves the middle square of a picture as a small PNG, turned as the camera held it. */
  @JavascriptInterface
  fun square(address: String): String {
    val id = "${randomUUID()}"
    painter.execute {
      try {
        val source = ImageDecoder.createSource(context.contentResolver, Uri.parse(address))
        val bitmap = ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
          decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
          val scale = ICON_PX.toDouble() / minOf(info.size.width, info.size.height)
          val width = (info.size.width * scale).roundToInt().coerceAtLeast(ICON_PX)
          val height = (info.size.height * scale).roundToInt().coerceAtLeast(ICON_PX)
          decoder.setTargetSize(width, height)
          val left = (width - ICON_PX) / 2
          val top = (height - ICON_PX) / 2
          decoder.crop = Rect(left, top, left + ICON_PX, top + ICON_PX)
        }
        communicator.resolveQuietly(id, png(bitmap))
      } catch (ex: Exception) {
        communicator.rejectQuietly(id, ex.toString())
      }
    }
    return id
  }

  /** The name of a hidden app; its address when it is gone. */
  @JavascriptInterface
  fun nameOf(key: String): String = runCatching {
    packages.getActivityInfo(requireNotNull(ComponentName.unflattenFromString(key)), 0).loadLabel(packages).toString()
  }.getOrDefault(key)

  // endregion

  // region Direct targets

  /** `[{ app, name }]`: the apps that let one of their destinations be chosen. */
  @JavascriptInterface
  fun offering(): String {
    val answer = JSONArray()
    runCatching {
      takers(Intent(ACTION_PICK)).distinctBy { it.activityInfo.packageName }
        .map { it.activityInfo.packageName to it.activityInfo.applicationInfo.loadLabel(packages).toString() }
        .sortedBy { it.second.lowercase() }
    }.getOrDefault(emptyList()).forEach { (app, name) -> answer.put(JSONObject().put("app", app).put("name", name)) }
    return answer.toString()
  }

  /**
   * The app's own chooser. Resolves `{ destination, name, picture, protected }`, or "" when nothing
   * was chosen; rejects when the app is gone or does not let us in.
   */
  @JavascriptInterface
  fun pick(packageName: String, current: String): String {
    val id = "${randomUUID()}"
    val intent = Intent(ACTION_PICK).setPackage(packageName)
    if (current.isNotEmpty()) intent.putExtra(EXTRA_DESTINATION, current)
    if (takers(intent).isEmpty()) {
      communicator.rejectQuietly(id, "missing")
      return id
    }
    context.launchIntent(intent).then { result ->
      val data = result?.data
      val destination = data?.getStringExtra(EXTRA_DESTINATION)
      if (result?.resultCode != Activity.RESULT_OK || destination.isNullOrEmpty()) {
        communicator.resolveQuietly(id, "")
      } else {
        communicator.resolveQuietly(
          id,
          JSONObject()
            .put("destination", destination)
            .put("name", data.getStringExtra(EXTRA_LABEL)?.trim().orEmpty())
            .put("picture", picture(data.getByteArrayExtra(EXTRA_ICON)))
            .put("protected", data.getBooleanExtra(EXTRA_PROTECTED, false))
            .toString()
        )
      }
    }.catch { communicator.rejectQuietly(id, it.toString()) }
    return id
  }

  /**
   * The picture comes from another app: its size is looked at before it is decoded, and what is
   * kept is encoded anew. One that is not as agreed is left out, and the app's icon stands in.
   */
  private fun picture(bytes: ByteArray?): String {
    if (bytes == null || bytes.isEmpty() || bytes.size > PICTURE_MOST_BYTES) return ""
    return runCatching {
      val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
      if (options.outMimeType != "image/png" || options.outWidth !in 1..PICTURE_MOST_PX || options.outHeight !in 1..PICTURE_MOST_PX) {
        ""
      } else {
        png(BitmapFactory.decodeByteArray(bytes, 0, bytes.size))
      }
    }.getOrDefault("")
  }

  // endregion

  // region Sending

  private fun start(intent: Intent, packageName: String): String = try {
    // for an app that reads the files only after its activity has gone
    uris.forEach {
      runCatching { context.grantUriPermission(packageName, it, Intent.FLAG_GRANT_READ_URI_PERMISSION) }
    }
    context.startActivity(intent)
    ""
  } catch (ex: Exception) {
    ex.message ?: ex.toString()
  }

  /** To an app, by its key. Returns "" or what went wrong. */
  @JavascriptInterface
  fun send(key: String): String {
    val intent = Intent(held ?: return "nothing to share")
    val component = ComponentName.unflattenFromString(key) ?: return key
    return start(intent.setComponent(component), component.packageName)
  }

  /**
   * To a destination inside an app: by the app's own transfer dialog over our screen, or else by
   * its ordinary share, which finds the destination in the intent. Returns "", `missing`,
   * `refused` (it does not take these files) or what went wrong.
   */
  @JavascriptInterface
  fun sendTo(packageName: String, destination: String): String {
    val held = held ?: return "nothing to share"
    if (runCatching { packages.getPackageInfo(packageName, 0) }.isFailure) return "missing"

    val intent = Intent(held).putExtra(EXTRA_DESTINATION, destination)
    val own = takers(Intent(ACTION_SEND_TO).setPackage(packageName).setType(held.type)).firstOrNull()
    if (own != null) {
      intent.action = ACTION_SEND_TO
      // The system copies the streams into the clip data for the standard send actions only, and
      // the grant goes by the clip data.
      intent.clipData = ClipData(null, arrayOf(held.type ?: "*/*"), ClipData.Item(uris.first()))
        .apply { uris.drop(1).forEach { addItem(ClipData.Item(it)) } }
    }
    val taker = own ?: takers(Intent(held).setPackage(packageName)).firstOrNull() ?: return "refused"
    return start(intent.setComponent(ComponentName(taker.activityInfo.packageName, taker.activityInfo.name)), packageName)
  }

  // endregion

  companion object {
    const val ACTION_PICK = "shiroikuma.action.PICK_SHARE_DESTINATION"
    const val ACTION_SEND_TO = "shiroikuma.action.SEND_TO_DESTINATION"
    const val EXTRA_DESTINATION = "shiroikuma.extra.SHARE_DESTINATION"
    const val EXTRA_LABEL = "shiroikuma.extra.SHARE_DESTINATION_LABEL"
    const val EXTRA_ICON = "shiroikuma.extra.SHARE_DESTINATION_ICON"
    const val EXTRA_PROTECTED = "shiroikuma.extra.SHARE_DESTINATION_PROTECTED"

    private const val ICON_PX = 96
    private const val PICTURE_MOST_PX = 96
    private const val PICTURE_MOST_BYTES = 128 * 1024

    /** What is being shared, until the next share. */
    @Volatile
    private var held: Intent? = null

    /** Its files. */
    @Volatile
    private var uris: List<Uri> = emptyList()

    /** One file goes as one: many apps take a single file only. */
    fun hold(uris: List<Uri>, mimeType: String, subject: String? = null) {
      this.uris = uris
      held = Intent(if (uris.size == 1) Intent.ACTION_SEND else Intent.ACTION_SEND_MULTIPLE).apply {
        type = mimeType
        if (uris.size == 1) {
          putExtra(Intent.EXTRA_STREAM, uris.first())
        } else {
          putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(uris))
        }
        subject?.let { putExtra(Intent.EXTRA_SUBJECT, it) }
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
    }
  }
}
