package io.freetubeapp.freetube.helpers

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/**
 * The app's own language, as far as the NATIVE side needs it (black-yellow-theme, "App language").
 *
 * The language is chosen in the web UI and stored there, as upstream's `currentLocale` setting;
 * the page tells us the tag every time it applies it ([set]). Everything Kotlin shows by itself —
 * the notifications of the keep-alive service, of Diagnostics and of the automation, and the one
 * toast — is drawn with no page involved, so those strings are resolved through [localized]:
 * a context made for the chosen language. An empty tag means "System default": the device's own
 * language, which the resources then follow by themselves.
 */
object AppLanguage {
  private const val PREFS = "jiyudoga_language"
  private const val KEY_TAG = "app_language"

  /** @param tag a BCP-47 tag, or empty for the system's language */
  fun set(context: Context, tag: String) {
    context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .edit().putString(KEY_TAG, tag).apply()
  }

  fun tag(context: Context): String =
    context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .getString(KEY_TAG, "") ?: ""

  /** A context whose strings are in the chosen language; [context] itself for "System default". */
  fun localized(context: Context): Context {
    val tag = tag(context)
    if (tag.isEmpty()) return context

    val configuration = Configuration(context.resources.configuration)
    configuration.setLocale(Locale.forLanguageTag(tag))
    return context.createConfigurationContext(configuration)
  }
}
