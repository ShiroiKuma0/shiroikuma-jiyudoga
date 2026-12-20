import store from '../store/index'

/**
 * Filters — one look for every list that is narrowed (black-yellow-theme, "Filters", settled
 * 2026-12-15). The arrangement a person makes on a screen — the order of the group lines, the
 * order of the chips in each line, the filters pinned up into the row — and whether the
 * fold-under is open and at which size, are kept PER SCREEN in two settings:
 *
 *   skuiFilterLayout  { [screen]: { groups: string[], chips: { [group]: string[] }, pins: string[] } }
 *   skuiFilterFold    { [screen]: { open: boolean, all: boolean } }
 *
 * Both are JSON and named `skui…`, so they travel in the UI page's export with the colours
 * (the Android backup files every `skui` key under Appearance). Maintenance › "Reset filter
 * order" empties the first one.
 *
 * A pin is `<group>:<value>`; an empty `pins` array is a real choice (nothing pinned), so a
 * screen that was never arranged has no `pins` key at all and shows its default pins.
 */

/** @param {string} json */
function parseObject(json) {
  try {
    const parsed = JSON.parse(json)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

/** @param {unknown} value */
function stringArray(value) {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : []
}

/**
 * @param {string} screen
 * @returns {{ groups: string[], chips: Record<string, string[]>, pins: string[] | null }}
 */
export function filterLayoutOf(screen) {
  const entry = parseObject(store.getters.getSkuiFilterLayout)[screen] ?? {}
  const chips = {}

  if (entry.chips && typeof entry.chips === 'object') {
    for (const [group, values] of Object.entries(entry.chips)) {
      chips[group] = stringArray(values)
    }
  }

  return {
    groups: stringArray(entry.groups),
    chips,
    pins: Array.isArray(entry.pins) ? stringArray(entry.pins) : null,
  }
}

/**
 * @param {string} screen
 * @param {{ groups: string[], chips: Record<string, string[]>, pins: string[] | null }} layout
 */
export function saveFilterLayout(screen, layout) {
  const all = parseObject(store.getters.getSkuiFilterLayout)
  const entry = { groups: layout.groups, chips: layout.chips }

  if (layout.pins !== null) {
    entry.pins = layout.pins
  }

  all[screen] = entry
  store.dispatch('updateSkuiFilterLayout', JSON.stringify(all))
}

/**
 * @param {string} screen
 * @returns {{ open: boolean, all: boolean }}
 */
export function filterFoldOf(screen) {
  const entry = parseObject(store.getters.getSkuiFilterFold)[screen] ?? {}
  return { open: entry.open === true, all: entry.all === true }
}

/**
 * @param {string} screen
 * @param {{ open: boolean, all: boolean }} fold
 */
export function saveFilterFold(screen, fold) {
  const all = parseObject(store.getters.getSkuiFilterFold)
  all[screen] = { open: fold.open, all: fold.all }
  store.dispatch('updateSkuiFilterFold', JSON.stringify(all))
}

/** Maintenance › Reset filter order: every screen's order and pins back to the default. */
export function resetFilterLayouts() {
  store.dispatch('updateSkuiFilterLayout', '{}')
}

/**
 * Puts `ordered` first in the order a person stored, then anything the stored order does not
 * name, in its default order — so a filter added in a later build still shows.
 * @template T
 * @param {T[]} items in their default order
 * @param {string[]} stored keys in the stored order
 * @param {(item: T) => string} keyOf
 * @returns {T[]}
 */
export function applyStoredOrder(items, stored, keyOf) {
  const byKey = new Map(items.map(item => [keyOf(item), item]))
  const result = []

  for (const key of stored) {
    if (byKey.has(key)) {
      result.push(byKey.get(key))
      byKey.delete(key)
    }
  }

  return result.concat([...byKey.values()])
}
