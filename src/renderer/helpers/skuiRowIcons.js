import { computed, inject, provide } from 'vue'
import i18n from '../i18n/index'

/**
 * Icons for upstream's own settings rows (black-yellow-theme, "Eye candy everywhere": every
 * row of a settings page carries an icon, coloured by what the row does).
 *
 * Upstream's switches, sliders, fields and buttons take a translated LABEL and nothing else,
 * and its call sites are not ours to edit. So the label is looked up backwards — which key of
 * the `Settings` messages reads like this in the language shown — and the KEY, which is
 * English whatever the language, is matched against a keyword table. The widgets ask through
 * `useSkuiRowIcon(label)`; they get nothing outside a settings section (`provideSkuiSettingsRows`
 * is called by FtSettingsSection), so a switch in a dialog or a filter panel stays as it is.
 */

const ROWS_KEY = Symbol('skuiSettingsRows')

/**
 * First match wins. The role is what the row does (menu icon roles); the icon says which.
 * @type {[RegExp, string, 'connect' | 'message' | 'contact' | 'share' | 'view' | 'block' | 'delete'][]}
 */
const TABLE = [
  [/\b(remove|delete|clear|erase|wipe)\b/, 'trash', 'delete'],
  [/\bsponsor ?block\b|\bskip|\bdearrow\b/, 'forward', 'block'],
  [/\b(hide|hidden|distraction|blur)\b/, 'eye-slash', 'block'],
  [/\b(block|forbid|restrict|limit)\b/, 'ban', 'block'],
  [/\b(password|lock)\b/, 'lock', 'block'],
  [/\b(private|privacy|remember|save watched|save history)\b/, 'shield', 'block'],
  [/\b(export|backup)\b/, 'file-export', 'share'],
  [/\b(import|download|screenshot)\b/, 'download', 'share'],
  [/\b(copy|clipboard)\b/, 'copy', 'share'],
  [/\b(share|external|open link|new window|deep link)\b/, 'share-alt', 'share'],
  [/\b(proxy|tor)\b/, 'network-wired', 'connect'],
  [/\b(invidious|instance|backend|api|server)\b/, 'server', 'connect'],
  [/\b(rss|feed|fetch|refresh|automatic|autoload|sync|update|updates|blog|notify)\b/, 'sync', 'connect'],
  [/\b(comment|chat|reply|replies)\b/, 'comment', 'message'],
  [/\b(notification|toast)\b/, 'message', 'message'],
  [/\b(profile|account|user)\b/, 'circle-user', 'contact'],
  [/\b(channel|subscri|creator|member)/, 'users', 'contact'],
  [/\b(volume|audio|mute)\b/, 'volume-high', 'view'],
  [/\b(caption|subtitle|locale|language|region|translat)/, 'language', 'view'],
  [/\b(fullscreen|full window|theatre|theater|picture)/, 'expand', 'view'],
  [/\b(autoplay|play next|playlist|queue|loop|shuffle)\b/, 'forward', 'view'],
  [/\b(play|player|playback|video|quality|format|codec|speed|rate|seek|chapter)/, 'circle-play', 'view'],
  [/\b(thumbnail|image|avatar|banner|picture)/, 'images', 'view'],
  [/\b(theme|colou?r|font|style|animation|transition|expand side|bar|scale|zoom)/, 'palette', 'view'],
  [/\b(history|watch progress|progress|time|date|duration|interval)/, 'clock-rotate-left', 'view'],
  [/\b(search|filter|sort)\b/, 'search', 'view'],
  [/\b(keyboard|shortcut|scroll|mouse|click)\b/, 'keyboard', 'view'],
  [/\b(list|grid|page|tab|view|landing|default|trending|popular|display|show)\b/, 'display', 'view'],
  [/\b(experimental|debug|data location)\b/, 'flask', 'view'],
]

const FALLBACK = { icon: 'sliders-h', role: 'view' }

/** @type {Map<string, Map<string, string>>} per locale: a label as shown → its key path */
const reverse = new Map()

/**
 * @param {any} node
 * @param {string} path
 * @param {Map<string, string>} into
 */
function collect(node, path, into) {
  if (typeof node === 'string') {
    if (!into.has(node)) { into.set(node, path) }
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      collect(value, `${path} ${key}`, into)
    }
  }
}

/** @param {string} locale */
function reverseOf(locale) {
  const messages = i18n.global.messages.value[locale]

  if (!messages?.Settings) { return null }

  let map = reverse.get(locale)

  if (!map) {
    map = new Map()
    collect(messages.Settings, '', map)
    reverse.set(locale, map)
  }

  return map
}

/**
 * @param {string} label as the row shows it
 * @returns {{ icon: string, role: string }}
 */
export function skuiRowIconFor(label) {
  const text = label.trim()
  // the key where the label is found; a label the messages do not know is matched by its own words
  const key = reverseOf(i18n.global.locale.value)?.get(text) ??
    reverseOf('en-US')?.get(text) ??
    text

  const words = key.toLowerCase()

  for (const [pattern, icon, role] of TABLE) {
    if (pattern.test(words)) { return { icon, role } }
  }

  return FALLBACK
}

/** Called by FtSettingsSection: every row widget below it shows its icon. */
export function provideSkuiSettingsRows() {
  provide(ROWS_KEY, true)
}

/**
 * For a row widget.
 * @param {() => string} label
 * @returns {import('vue').ComputedRef<{ icon: string[], role: string } | null>}
 *   null outside a settings section
 */
export function useSkuiRowIcon(label) {
  const inSettings = inject(ROWS_KEY, false)

  return computed(() => {
    if (!inSettings) { return null }

    const text = label()

    if (!text) { return null }

    const look = skuiRowIconFor(text)

    return { icon: ['fas', look.icon], role: `skuiRole-${look.role}` }
  })
}
