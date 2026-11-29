/**
 * The app's languages as the 白い熊 UI offers them (black-yellow-theme, "App language — the
 * first section and the first chip"). THE SHORT LIST IS WRITTEN ONCE, HERE: the picker of the
 * UI page and upstream's own dropdown in Settings › General both follow it.
 *
 * Listed: Japanese and English, pinned on top in that order, then only the languages in which
 * the app is fully or mostly translated — four fifths or more of upstream's strings, measured
 * against `static/locales/en-US.yaml` (the fork's own keys, which exist in English and Japanese
 * only, do not count against a language). One row per language, not one per regional variant:
 * `en-GB` gives way to `en-US`, `pt` (Brazil's, as upstream names it) and `pt-BR` to `pt-PT`
 * (Portuguese is Portugal's — 白い熊, 2026-11-27). Two rows only where the script differs:
 * `zh-CN` and `zh-TW`. Measured 2026-11-29 against 1,067 strings; below four fifths and not
 * listed: af, nn, es-MX, ko, lt, es-AR, sl, ca. Every translation stays in the package, so
 * "System default" still finds them, and a language chosen earlier stays in force.
 *
 * There is ONE stored value: upstream's own `currentLocale` setting ('system' or a locale id).
 */

/**
 * `country` is the flag, the country line and the shown tag of a language declared without one
 * — its main country. `null` (Esperanto) shows the globe. `region` is that country in the
 * language's own words, written here for the seven languages Chromium's ICU carries no region
 * names in (it answers in the device's language instead, az included although it claims it).
 * @type {{ locale: string, country: string | null, region?: string }[]}
 */
const PINNED = [
  { locale: 'ja', country: 'JP' },
  { locale: 'en-US', country: 'US' },
]

/** @type {{ locale: string, country: string | null, region?: string }[]} */
const OTHERS = [
  { locale: 'ar', country: 'EG' },
  { locale: 'az', country: 'AZ', region: 'Azərbaycan' },
  { locale: 'be', country: 'BY', region: 'Беларусь' },
  { locale: 'bg', country: 'BG' },
  { locale: 'br', country: 'FR', region: 'Frañs' },
  { locale: 'cs', country: 'CZ' },
  { locale: 'cy', country: 'GB', region: 'Y Deyrnas Unedig' },
  { locale: 'da', country: 'DK' },
  { locale: 'de-DE', country: 'DE' },
  { locale: 'el', country: 'GR' },
  { locale: 'eo', country: null },
  { locale: 'es', country: 'ES' },
  { locale: 'et', country: 'EE' },
  { locale: 'eu', country: 'ES', region: 'Espainia' },
  { locale: 'fa', country: 'IR' },
  { locale: 'fi', country: 'FI' },
  { locale: 'fr-FR', country: 'FR' },
  { locale: 'gl', country: 'ES', region: 'España' },
  { locale: 'he', country: 'IL' },
  { locale: 'hr', country: 'HR' },
  { locale: 'hu', country: 'HU' },
  { locale: 'id', country: 'ID' },
  { locale: 'is', country: 'IS', region: 'Ísland' },
  { locale: 'it', country: 'IT' },
  { locale: 'nb-NO', country: 'NO' },
  { locale: 'nl', country: 'NL' },
  { locale: 'pl', country: 'PL' },
  { locale: 'pt-PT', country: 'PT' },
  { locale: 'ro', country: 'RO' },
  { locale: 'ru', country: 'RU' },
  { locale: 'sk', country: 'SK' },
  { locale: 'sr', country: 'RS' },
  { locale: 'sv', country: 'SE' },
  { locale: 'ta', country: 'IN' },
  { locale: 'tr', country: 'TR' },
  { locale: 'uk', country: 'UA' },
  { locale: 'ur', country: 'PK' },
  { locale: 'vi', country: 'VN' },
  { locale: 'zh-CN', country: 'CN' },
  { locale: 'zh-TW', country: 'TW' },
]

export const SKUI_PINNED_LOCALES = PINNED.map(entry => entry.locale)

/** Every listed locale id: the pinned pair, then the rest. */
export const SKUI_LISTED_LOCALES = [...PINNED, ...OTHERS].map(entry => entry.locale)

const COUNTRY_OF = new Map([...PINNED, ...OTHERS].map(entry => [entry.locale, entry.country]))
const REGION_OF = new Map(OTHERS.filter(entry => entry.region).map(entry => [entry.locale, entry.region]))

// the bundled flags, one per country — never emoji text (a system font may lack flags)
const flagContext = require.context('../skui-flags', false, /^\.\/sk_flag_[a-z]{2}\.png$/)
const FLAGS = new Map(flagContext.keys().map(file => [file.slice(10, 12).toUpperCase(), flagContext(file)]))

/** @type {string[]} upstream's own names of its locales, in the order of `activeLocales.json` */
const LOCALE_NAMES = process.env.LOCALE_NAMES

/**
 * @param {string} locale
 * @param {string[]} allLocales `activeLocales.json`
 */
function nameOf(locale, allLocales) {
  const name = LOCALE_NAMES[allLocales.indexOf(locale)] ?? locale

  // one row per language: "English (US)", "Español (España)" are simply that language here
  return name.replace(/\s*[(（][^)）]*[)）]\s*$/, '')
}

/**
 * The country line, in the language's own words.
 * @param {string} locale
 * @param {string | null | undefined} country
 */
function regionOf(locale, country) {
  if (!country) { return '' }

  // written in the list where the runtime cannot say it (see OTHERS)
  const written = REGION_OF.get(locale)
  if (written) { return written }

  try {
    const names = new Intl.DisplayNames([locale], { type: 'region' })

    // a language the runtime has no names in is answered in the DEVICE's language — a Japanese
    // country under a foreign name; English is the neutral one then
    if (names.resolvedOptions().locale.split('-')[0] === locale.split('-')[0]) {
      return names.of(country) ?? ''
    }

    return new Intl.DisplayNames(['en'], { type: 'region' }).of(country) ?? ''
  } catch {
    return ''
  }
}

/**
 * One row of the picker.
 * @param {string} locale
 * @param {string[]} allLocales
 * @returns {{ locale: string, name: string, region: string, tag: string, flag: string | null }}
 */
function row(locale, allLocales) {
  // a language chosen earlier that is no longer listed has no entry: it shows the globe
  const country = COUNTRY_OF.get(locale) ?? null
  const language = locale.split('-')[0]

  return {
    locale,
    name: nameOf(locale, allLocales),
    region: regionOf(locale, country),
    tag: country ? `${language}-${country}` : locale,
    flag: country ? FLAGS.get(country) ?? null : null,
  }
}

/**
 * The picker's content.
 * @param {string} current the stored `currentLocale`
 * @param {string[]} allLocales `activeLocales.json`
 */
export function skuiLanguageRows(current, allLocales) {
  const pinned = PINNED.filter(entry => allLocales.includes(entry.locale)).map(entry => row(entry.locale, allLocales))

  const others = OTHERS.filter(entry => allLocales.includes(entry.locale)).map(entry => row(entry.locale, allLocales))

  // a language chosen earlier that left the list stays in force, and is shown as the current row
  if (current !== 'system' && !SKUI_LISTED_LOCALES.includes(current)) {
    others.push(row(current, allLocales))
  }

  others.sort((a, b) => a.name.localeCompare(b.name) || a.tag.localeCompare(b.tag))

  return { pinned, others }
}

/**
 * The label of the "Language: ‹current›" row.
 * @param {string} current
 * @param {string[]} allLocales
 * @param {string} systemLabel
 */
export function skuiLanguageLabel(current, allLocales, systemLabel) {
  return current === 'system' ? systemLabel : nameOf(current, allLocales)
}

/**
 * The values upstream's own dropdown offers: 'system', the pinned pair, the rest — and the
 * language in force, should it have left the list.
 * @param {string} current
 * @param {string[]} allLocales
 */
export function skuiOfferedLocales(current, allLocales) {
  const offered = SKUI_LISTED_LOCALES.filter(locale => allLocales.includes(locale))

  if (current !== 'system' && !offered.includes(current) && allLocales.includes(current)) {
    offered.push(current)
  }

  return offered
}
