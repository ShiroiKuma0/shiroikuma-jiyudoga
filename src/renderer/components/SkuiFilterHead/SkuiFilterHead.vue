<!--
  The head of a list that is narrowed (black-yellow-theme, "Filters — one look for every list
  that is narrowed", settled 2026-12-15). From the top:

  1. The search field — always visible. Inside it at the right: the count, found bold and the
     total dim; a small ✕ beside it that clears every FILTER (shown only while one is on); the
     field's own ✕ empties the text only.
  2. The filter row — what is on as tokens (icon, label, ✕) in the filter's colour; when nothing
     is on, the pinned filters as thin chips, one tap to switch one on. At the right, the fold
     button with a badge counting what is on.
  3. The fold-under — in place under the row, never a sheet or a dialog: one line per group, its
     icon and name in the group's colour, then its chips; "Sort by" last. Two sizes ("All" wraps
     every line, "Less" keeps one line each), its foot holding the size pill, one line of help and
     "Clear". It stays open until folded, also across restarts; filtering is live.

  Parts are used only where they have a meaning: no share bar here (no list of this app falls
  into exclusive states), no 族 (it lists no apps), no count where the total is unknown, and no
  row at all on a screen with nothing to filter but its text.

  Dragging: a chip held and carried moves within its own group; carried up into the row it is
  pinned, a pin carried down out of the row is unpinned; the group lines move by their heading.
  Fixed: the first chip of a one-choice group (its "All"), and a group marked `last` ("Sort by").
  Held and let go, a chip or heading says what it does, with a way to the UI page.
-->
<template>
  <div
    class="skuiFilterHead"
    :class="{ skuiFilterHeadOpen: isOpen }"
  >
    <div
      class="skuiFilterTop"
      :class="{ skuiFilterSticky: sticky }"
    >
      <div
        v-if="showField"
        class="skuiFilterField"
      >
        <FontAwesomeIcon
          :icon="['fas', 'search']"
          class="skuiFilterFieldIcon"
        />
        <input
          ref="input"
          class="skuiFilterInput"
          type="text"
          dir="auto"
          :value="query"
          :placeholder="placeholder"
          :maxlength="maxlength"
          :aria-label="placeholder"
          @input="onInput"
          @keydown.enter.prevent="emit('submit', $event.target.value)"
        >
        <button
          v-if="query !== ''"
          class="skuiFilterFieldButton"
          type="button"
          :title="t('SKUI.Filters.Clear text')"
          :aria-label="t('SKUI.Filters.Clear text')"
          @click.stop="clearText"
        >
          <FontAwesomeIcon :icon="['fas', 'xmark']" />
        </button>
        <span
          v-if="found !== null"
          class="skuiFilterCount"
        >
          <b class="skuiFilterFound">{{ formatNumber(found) }}</b><span
            v-if="total !== null"
            class="skuiFilterTotal"
          > / {{ formatNumber(total) }}</span>
        </span>
        <button
          v-if="onCount > 0"
          class="skuiFilterFieldButton skuiFilterClearAll"
          type="button"
          :title="t('SKUI.Filters.Clear filters')"
          :aria-label="t('SKUI.Filters.Clear filters')"
          @click.stop="clearAll"
        >
          <FontAwesomeIcon :icon="['fas', 'circle-xmark']" />
        </button>
      </div>

      <!-- the share bar: one segment for each exclusive state, as wide as its share -->
      <div
        v-if="shares.length > 0"
        class="skuiShareBar"
      >
        <button
          v-for="share in shares"
          :key="share.option.value"
          class="skuiShare"
          :class="{ skuiShareOn: share.on, skuiShareDim: share.dim }"
          :style="{ ...tintOf(share.group, share.option), flexGrow: share.option.count }"
          type="button"
          :aria-label="`${share.option.label} ${share.option.count}`"
          :aria-pressed="share.on"
          @pointerdown="holdShare(share)"
          @contextmenu.prevent
          @click="tapChip(share.group, share.option)"
        >
          <span
            v-if="heldShare === share.option.value"
            class="skuiShareBubble"
          >
            <FontAwesomeIcon
              :icon="iconOf(share.group, share.option)"
              class="skuiFilterChipIcon"
            />
            {{ share.option.label }} {{ formatNumber(share.option.count) }}
          </span>
        </button>
      </div>

      <div
        v-if="groups.length > 0"
        ref="row"
        class="skuiFilterRow"
      >
        <span
          v-if="!showField && found !== null"
          class="skuiFilterCount"
        >
          <b class="skuiFilterFound">{{ formatNumber(found) }}</b><span
            v-if="total !== null"
            class="skuiFilterTotal"
          > / {{ formatNumber(total) }}</span>
        </span>
        <div class="skuiFilterRowMiddle">
          <template v-if="showTokens">
            <span
              v-for="token in tokens"
              :key="token.id"
              class="skuiFilterToken"
              :class="colorClass(token.group)"
              :style="tintOf(token.group, token.option)"
            >
              <FontAwesomeIcon
                :icon="iconOf(token.group, token.option)"
                class="skuiFilterChipIcon"
              />
              <span class="skuiFilterChipLabel">{{ token.option.label }}</span>
              <button
                class="skuiFilterTokenOff"
                type="button"
                :title="t('SKUI.Filters.Switch off', { filter: token.option.label })"
                :aria-label="t('SKUI.Filters.Switch off', { filter: token.option.label })"
                @click="switchOff(token.group, token.option)"
              >
                <FontAwesomeIcon :icon="['fas', 'xmark']" />
              </button>
            </span>
          </template>
          <template v-else-if="rowPins.length > 0">
            <button
              v-for="pin in rowPins"
              :key="pin.id"
              :data-pin="pin.id"
              class="skuiFilterChip skuiFilterPin"
              :class="[colorClass(pin.group), { skuiFilterSlot: dragId === pin.id }]"
              :style="tintOf(pin.group, pin.option)"
              type="button"
              @pointerdown="press($event, { kind: 'pin', group: pin.group.key, value: pin.option.value })"
              @contextmenu.prevent
            >
              <FontAwesomeIcon
                :icon="iconOf(pin.group, pin.option)"
                class="skuiFilterChipIcon"
              />
              <span class="skuiFilterChipLabel">{{ pin.option.label }}</span>
            </button>
          </template>
          <span
            v-else
            class="skuiFilterNothing"
          >{{ t('SKUI.Filters.Nothing is on') }}</span>
        </div>
        <button
          v-if="!showField && onCount > 1"
          class="skuiFilterPill"
          type="button"
          :title="t('SKUI.Filters.Clear filters')"
          @click="clearAll"
        >
          <FontAwesomeIcon :icon="['fas', 'xmark']" />
          {{ t('SKUI.Filters.Clear') }}
        </button>
        <button
          class="skuiFilterFold"
          :class="{ skuiFilterFoldOpen: isOpen }"
          type="button"
          :aria-expanded="isOpen"
          :title="isOpen ? t('SKUI.Filters.Fold') : t('SKUI.Filters.Unfold')"
          :aria-label="isOpen ? t('SKUI.Filters.Fold') : t('SKUI.Filters.Unfold')"
          @click="toggleOpen"
        >
          <FontAwesomeIcon :icon="['fas', isOpen ? 'angle-up' : 'angle-down']" />
          <span
            v-if="onCount > 0"
            class="skuiFilterBadge"
          >{{ onCount }}</span>
        </button>
      </div>
    </div>

    <div
      v-if="isOpen && groups.length > 0"
      ref="under"
      class="skuiFilterUnder"
      :class="{ skuiFilterUnderAll: isAll }"
    >
      <div
        v-for="group in shownGroups"
        :key="group.key"
        :data-group="group.key"
        class="skuiFilterLine"
        :class="[colorClass(group), { skuiFilterLineSlot: dragKind === 'group' && dragGroup === group.key }]"
        :style="tintOf(group)"
      >
        <span
          class="skuiFilterGroupHead"
          @pointerdown="press($event, { kind: 'group', group: group.key })"
          @contextmenu.prevent
        >
          <FontAwesomeIcon
            :icon="group.icon"
            class="skuiFilterChipIcon"
          />
          <span>{{ group.title }}</span>
        </span>
        <div
          class="skuiFilterChips"
          :data-chips="group.key"
        >
          <button
            v-for="option in optionsOf(group)"
            :key="option.value"
            :data-chip="chipId(group.key, option.value)"
            class="skuiFilterChip"
            :class="{
              skuiFilterOn: isOn(group, option),
              skuiFilterSlot: dragId === chipId(group.key, option.value)
            }"
            :style="tintOf(group, option)"
            type="button"
            :aria-pressed="isOn(group, option)"
            @pointerdown="press($event, { kind: 'chip', group: group.key, value: option.value })"
            @contextmenu.prevent
          >
            <FontAwesomeIcon
              :icon="iconOf(group, option)"
              class="skuiFilterChipIcon"
            />
            <span class="skuiFilterChipLabel">{{ option.label }}</span>
            <span
              v-if="option.count != null"
              class="skuiFilterChipCount"
            >{{ formatNumber(option.count) }}</span>
          </button>
        </div>
      </div>
      <div class="skuiFilterFoot">
        <button
          v-if="canGrow || isAll"
          class="skuiFilterPill"
          type="button"
          @click="toggleAll"
        >
          <FontAwesomeIcon :icon="['fas', isAll ? 'angle-up' : 'angle-down']" />
          {{ isAll ? t('SKUI.Filters.Less') : t('SKUI.Filters.All') }}
        </button>
        <span class="skuiFilterHelp">{{ t('SKUI.Filters.Help') }}</span>
        <button
          class="skuiFilterPill"
          type="button"
          :disabled="onCount === 0"
          @click="clearAll"
        >
          <FontAwesomeIcon :icon="['fas', 'xmark']" />
          {{ t('SKUI.Filters.Clear') }}
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="ghost"
        class="skuiFilterChip skuiFilterGhost"
        :class="colorClass(ghost.group)"
        :style="{ ...tintOf(ghost.group, ghost.option), left: `${ghost.x}px`, top: `${ghost.y}px`, width: `${ghost.width}px`, height: `${ghost.height}px` }"
        aria-hidden="true"
      >
        <FontAwesomeIcon
          :icon="ghost.icon"
          class="skuiFilterChipIcon"
        />
        <span class="skuiFilterChipLabel">{{ ghost.label }}</span>
      </div>
    </Teleport>

    <FtPrompt
      v-if="explained"
      :label="explained"
      :option-names="explainOptionNames"
      :option-values="EXPLAIN_OPTION_VALUES"
      @click="onExplainAnswer"
    />
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import FtPrompt from '../FtPrompt/FtPrompt.vue'

import store from '../../store/index'
import {
  applyStoredOrder,
  filterFoldOf,
  filterLayoutOf,
  saveFilterFold,
  saveFilterLayout
} from '../../helpers/skuiFilters'
import { openUiSettingsTab } from '../../helpers/skuiTabs'

/**
 * @typedef {object} FilterOption
 * @property {string} value
 * @property {string} label
 * @property {string[]} [icon] its own icon; the group's otherwise
 * @property {number} [count] shown on the chip, only where it is cheap to count
 * @property {string} [tint] its own colour, as a CSS value; the group's otherwise
 * @property {string} [help] what the chip says when it is held; the general words otherwise
 */

/**
 * @typedef {object} FilterGroup
 * @property {string} key
 * @property {string} title
 * @property {string[]} icon
 * @property {'base' | 'controls' | 'words' | 'frame' | 'reach' | 'warning' | 'flash'} color
 *   one of the seven section colours, by what the group means
 * @property {string} [tint] a CSS value in the place of `color`
 * @property {boolean} [fixed] its chips keep the order they are given in; they can still be pinned
 * @property {boolean} [multi] any number of chips on; otherwise exactly one is chosen
 * @property {string} [defaultValue] one-choice groups: the chip that means "no filter" — it is
 *   the first chip, fixed there, and choosing it is not something "on"
 * @property {string | string[]} value the chosen value, or the values on
 * @property {boolean} [last] fixed as the last line ("Sort by")
 * @property {FilterOption[]} options in their default order
 */

const props = defineProps({
  /** which screen this is: the key its arrangement and fold state are kept under */
  screen: {
    type: String,
    required: true
  },
  query: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  maxlength: {
    type: Number,
    default: 255
  },
  /** how many items the list shows now; null hides the count */
  found: {
    type: Number,
    default: null
  },
  /** how many there are in all; null where that is not known cheaply */
  total: {
    type: Number,
    default: null
  },
  /** @type {import('vue').PropType<FilterGroup[]>} */
  groups: {
    type: Array,
    default: () => []
  },
  /** the field and the row stay at the top while the list scrolls */
  sticky: {
    type: Boolean,
    default: true
  },
  /** false where the search has a field of its own: the count then stands in the row */
  showField: {
    type: Boolean,
    default: true
  },
  /** the one-choice group whose options are the exclusive states of the share bar */
  shareGroup: {
    type: String,
    default: ''
  },
  /** false where the owner says what a held chip does (`explain`): under a dialog, ours is not seen */
  explainsItself: {
    type: Boolean,
    default: true
  },
  /** the pins a screen shows before anything is arranged: `<group>:<value>` */
  defaultPins: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:query', 'submit', 'set', 'explain', 'fold'])

const { t, locale } = useI18n()

const input = useTemplateRef('input')
const row = useTemplateRef('row')
const under = useTemplateRef('under')

const numberFormat = computed(() => new Intl.NumberFormat([locale.value, 'en']))

/** @param {number} value */
function formatNumber(value) {
  return numberFormat.value.format(value)
}

/** @param {string} group @param {string} value */
function chipId(group, value) {
  return `${group}:${value}`
}

/** @param {FilterGroup} group */
function colorClass(group) {
  return group.color ? `skuiFilterColor-${group.color}` : null
}

/** @param {FilterGroup} group @param {FilterOption} [option] */
function tintOf(group, option) {
  const tint = option?.tint ?? group.tint
  return tint ? { '--fc': tint } : null
}

/** @param {FilterGroup} group @param {FilterOption} option */
function iconOf(group, option) {
  return option.icon ?? group.icon
}

// ---- what is on ----------------------------------------------------------------------------

/** @param {FilterGroup} group @param {FilterOption} option */
function isOn(group, option) {
  return group.multi
    ? Array.isArray(group.value) && group.value.includes(option.value)
    : group.value === option.value
}

/** @param {FilterGroup} group @param {FilterOption} option */
function isActive(group, option) {
  return isOn(group, option) && (group.multi || option.value !== group.defaultValue)
}

// ---- the share bar -----------------------------------------------------------------------------

const shares = computed(() => {
  const group = props.groups.find(item => item.key === props.shareGroup)
  if (!group) return []

  return group.options
    .filter(option => option.value !== group.defaultValue && option.count > 0)
    .map(option => ({
      group,
      option,
      on: isActive(group, option),
      dim: group.value !== group.defaultValue && !isOn(group, option)
    }))
})

const heldShare = ref(null)

/** Held, a segment says which state it is. */
function holdShare(share) {
  const timer = setTimeout(() => { heldShare.value = share.option.value }, LONG_PRESS_MS)
  const end = () => {
    clearTimeout(timer)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    if (heldShare.value === null) return
    // reading what a segment is does not choose it
    window.addEventListener('click', stopClick, { capture: true, once: true })
    setTimeout(() => {
      window.removeEventListener('click', stopClick, { capture: true })
      heldShare.value = null
    }, 50)
  }
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
}

/** @param {Event} event */
function stopClick(event) {
  event.stopPropagation()
}

// ---- the stored arrangement ------------------------------------------------------------------

/** A live copy of the arrangement while something is dragged; the stored one otherwise. */
const preview = ref(null)

// reads the setting, so it follows a reset in Maintenance or an import
const storedLayout = computed(() => filterLayoutOf(props.screen))

const layout = computed(() => preview.value ?? storedLayout.value)

const shownGroups = computed(() => {
  const movable = props.groups.filter(group => !group.last)
  const fixedLast = props.groups.filter(group => group.last)
  return applyStoredOrder(movable, layout.value.groups, group => group.key).concat(fixedLast)
})

/** @param {FilterGroup} group */
function optionsOf(group) {
  const stored = group.fixed ? [] : layout.value.chips[group.key] ?? []

  if (group.multi || group.defaultValue === undefined) {
    return applyStoredOrder(group.options, stored, option => option.value)
  }

  const first = group.options.filter(option => option.value === group.defaultValue)
  const rest = group.options.filter(option => option.value !== group.defaultValue)
  return first.concat(applyStoredOrder(rest, stored, option => option.value))
}

/** @param {string} id */
function findChip(id) {
  const index = id.indexOf(':')
  const group = props.groups.find(item => item.key === id.slice(0, index))
  const option = group?.options.find(item => item.value === id.slice(index + 1))
  return option ? { group, option } : null
}

const pinIds = computed(() => layout.value.pins ?? props.defaultPins)

const rowPins = computed(() => {
  return pinIds.value
    .map(id => ({ id, ...findChip(id) }))
    .filter(pin => pin.option && !(pin.group.multi === false && pin.option.value === pin.group.defaultValue))
})

/** In the order of the groups: the chosen state first, the switches, a sort order last. */
const tokens = computed(() => {
  const result = []

  for (const group of shownGroups.value) {
    for (const option of optionsOf(group)) {
      if (isActive(group, option)) {
        result.push({ id: chipId(group.key, option.value), group, option })
      }
    }
  }

  return result
})

const onCount = computed(() => tokens.value.length)

/** While a chip or a pin is carried, the row shows the pins, so that it can be dropped among them. */
const showTokens = computed(() => onCount.value > 0 && !(dragLifted.value && dragKind.value !== 'group'))

// ---- switching -------------------------------------------------------------------------------

/** @param {FilterGroup} group @param {FilterOption} option */
function tapChip(group, option) {
  if (group.multi) {
    const values = Array.isArray(group.value) ? group.value : []
    emit('set', group.key, values.includes(option.value)
      ? values.filter(value => value !== option.value)
      : [...values, option.value])
  } else if (group.value === option.value && group.defaultValue !== undefined) {
    // a tap on the chosen one goes back to "All"
    emit('set', group.key, group.defaultValue)
  } else {
    emit('set', group.key, option.value)
  }
}

/** @param {FilterGroup} group @param {FilterOption} option */
function switchOn(group, option) {
  if (!isActive(group, option)) {
    tapChip(group, option)
  }
}

/** @param {FilterGroup} group @param {FilterOption} option */
function switchOff(group, option) {
  if (group.multi) {
    emit('set', group.key, group.value.filter(value => value !== option.value))
  } else {
    emit('set', group.key, group.defaultValue)
  }
}

function clearAll() {
  for (const group of props.groups) {
    if (group.multi) {
      if (Array.isArray(group.value) && group.value.length > 0) {
        emit('set', group.key, [])
      }
    } else if (group.defaultValue !== undefined && group.value !== group.defaultValue) {
      emit('set', group.key, group.defaultValue)
    }
  }
}

// ---- the field -------------------------------------------------------------------------------

/** @param {InputEvent} event */
function onInput(event) {
  emit('update:query', event.target.value)
}

function clearText() {
  emit('update:query', '')
  focus()
}

function focus() {
  input.value?.focus()
}

defineExpose({ focus })

// ---- folding ---------------------------------------------------------------------------------

const fold = ref(filterFoldOf(props.screen))
const isOpen = computed(() => fold.value.open)
const isAll = computed(() => fold.value.all)

// for an owner that makes room while the filters are open
watch(isOpen, (open) => emit('fold', open), { immediate: true })

function toggleOpen() {
  fold.value = { ...fold.value, open: !fold.value.open }
  saveFilterFold(props.screen, fold.value)
}

function toggleAll() {
  fold.value = { ...fold.value, all: !fold.value.all }
  saveFilterFold(props.screen, fold.value)
}

/** Whether some line is wider than the panel — only then does "All" have a meaning. */
const canGrow = ref(false)

function measure() {
  if (!under.value) return

  canGrow.value = [...under.value.querySelectorAll('.skuiFilterChips')]
    .some(chips => chips.scrollWidth > chips.clientWidth + 1)
}

/** On opening, each line scrolls to its chosen chip. */
function scrollToChosen() {
  if (!under.value) return

  for (const chips of under.value.querySelectorAll('.skuiFilterChips')) {
    const chosen = chips.querySelector('.skuiFilterOn')
    if (!chosen) continue

    const chipsRect = chips.getBoundingClientRect()
    const chosenRect = chosen.getBoundingClientRect()

    if (chosenRect.right > chipsRect.right || chosenRect.left < chipsRect.left) {
      chips.scrollLeft += chosenRect.left - chipsRect.left - 8
    }
  }
}

watch(isOpen, async (open) => {
  if (!open) return

  await nextTick()
  measure()
  scrollToChosen()
})

watch(() => props.groups, async () => {
  await nextTick()
  measure()
}, { deep: true })

onMounted(async () => {
  window.addEventListener('resize', measure)

  if (isOpen.value) {
    await nextTick()
    measure()
    scrollToChosen()
  }
})

// ---- holding and carrying ----------------------------------------------------------------------

const LONG_PRESS_MS = 450
/** a finger that wanders further than this before the long press is a scroll, not a press */
const MOVE_TOLERANCE_PX = 8

const dragKind = ref(null)
const dragGroup = ref(null)
const dragValue = ref(null)
const dragLifted = ref(false)
const ghost = ref(null)

const dragId = computed(() => {
  return dragLifted.value && dragKind.value !== 'group' ? chipId(dragGroup.value, dragValue.value) : null
})

let pressTimer = null
let pressStart = null
let pressElement = null
let liftPoint = null
let grabOffset = null
let movedBeforeLift = false
let carried = false
/** the pins as they were when the chip was lifted — carried out of the row, they come back */
let pinsAtLift = null
let lastDisplaced = null

/** @param {Event} event */
function blockScroll(event) {
  event.preventDefault()
}

/*
 * The move and the release are followed on the WINDOW, not on the chip: during a live reorder Vue
 * moves chips around in the DOM, and a moved chip loses its pointer capture.
 */
function listen() {
  window.addEventListener('pointermove', onPointerMove, { passive: false })
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', reset)
}

function unlisten() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', reset)
  document.removeEventListener('touchmove', blockScroll)
}

/**
 * @param {PointerEvent} event
 * @param {{ kind: 'chip' | 'pin' | 'group', group: string, value?: string }} what
 */
function press(event, what) {
  if (event.button !== 0) return

  reset()
  pressStart = { x: event.clientX, y: event.clientY }
  pressElement = event.currentTarget
  dragKind.value = what.kind
  dragGroup.value = what.group
  dragValue.value = what.value ?? null
  movedBeforeLift = false
  listen()

  pressTimer = setTimeout(lift, LONG_PRESS_MS)
}

function lift() {
  pressTimer = null
  const rect = pressElement.getBoundingClientRect()
  grabOffset = { x: pressStart.x - rect.left, y: pressStart.y - rect.top }
  liftPoint = { ...pressStart }

  const group = props.groups.find(item => item.key === dragGroup.value)
  const option = dragKind.value === 'group' ? null : group?.options.find(item => item.value === dragValue.value)

  preview.value = {
    groups: shownGroups.value.filter(item => !item.last).map(item => item.key),
    chips: Object.fromEntries(props.groups.map(item => [item.key, optionsOf(item).map(o => o.value)])),
    pins: pinIds.value.slice(),
  }
  pinsAtLift = preview.value.pins.slice()
  dragLifted.value = true

  ghost.value = {
    group,
    option,
    icon: option ? iconOf(group, option) : group.icon,
    label: option ? option.label : group.title,
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height
  }

  // the line must not scroll under the finger now; only touchmove can stop a pan once begun
  document.addEventListener('touchmove', blockScroll, { passive: false })
  navigator.vibrate?.(20)
}

/** @param {PointerEvent} event */
function onPointerMove(event) {
  if (pressStart === null) return

  if (!dragLifted.value) {
    if (Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) > MOVE_TOLERANCE_PX) {
      movedBeforeLift = true
      clearTimeout(pressTimer)
      pressTimer = null
    }
    return
  }

  event.preventDefault()

  if (Math.hypot(event.clientX - liftPoint.x, event.clientY - liftPoint.y) > MOVE_TOLERANCE_PX) {
    carried = true
  }

  ghost.value = { ...ghost.value, x: event.clientX - grabOffset.x, y: event.clientY - grabOffset.y }

  if (!carried) return

  if (dragKind.value === 'group') {
    moveGroup(event.clientY)
  } else {
    moveChip(event.clientX, event.clientY)
  }
}

/** @param {number} y */
function moveGroup(y) {
  if (props.groups.find(group => group.key === dragGroup.value)?.last) return

  const lines = [...(under.value?.querySelectorAll('.skuiFilterLine') ?? [])]
    .filter(line => preview.value.groups.includes(line.dataset.group))
  const target = lines.findIndex(line => {
    const rect = line.getBoundingClientRect()
    return y >= rect.top && y <= rect.bottom
  })

  const order = preview.value.groups
  const from = order.indexOf(dragGroup.value)

  if (target === -1 || target === from) {
    lastDisplaced = null
    return
  }

  if (order[target] === lastDisplaced) return
  lastDisplaced = order[target]

  const next = order.slice()
  next.splice(from, 1)
  next.splice(target, 0, dragGroup.value)
  preview.value = { ...preview.value, groups: next }
}

/**
 * The index of the element under x among `elements`, or the end when past the last one.
 * @param {Element[]} elements
 * @param {number} x
 */
function indexAtX(elements, x) {
  for (let i = 0; i < elements.length; i++) {
    const rect = elements[i].getBoundingClientRect()
    if (x >= rect.left && x <= rect.right) return i
  }

  const last = elements.at(-1)?.getBoundingClientRect()
  return last && x > last.right ? elements.length - 1 : -1
}

/**
 * @param {number} x
 * @param {number} y
 */
function moveChip(x, y) {
  const id = chipId(dragGroup.value, dragValue.value)
  const group = props.groups.find(item => item.key === dragGroup.value)

  // the "All" of a one-choice group stays where it is, and is never pinned
  if (!group || (!group.multi && dragValue.value === group.defaultValue)) return

  const rowRect = row.value?.getBoundingClientRect()
  const inRow = rowRect && y >= rowRect.top && y <= rowRect.bottom

  if (inRow) {
    const pins = preview.value.pins.slice()

    if (!pins.includes(id)) {
      // carried up into the row: pinned, at the end until it is moved among the others
      pins.push(id)
      preview.value = { ...preview.value, pins }
      lastDisplaced = null
      return
    }

    const pinElements = [...row.value.querySelectorAll('[data-pin]')]
    const target = indexAtX(pinElements, x)
    const from = pins.indexOf(id)

    if (target === -1 || target === from) {
      lastDisplaced = null
      return
    }

    if (pins[target] === lastDisplaced) return
    lastDisplaced = pins[target]

    pins.splice(from, 1)
    pins.splice(target, 0, id)
    preview.value = { ...preview.value, pins }
    return
  }

  if (dragKind.value === 'pin') {
    // a pin carried down out of the row is unpinned
    if (preview.value.pins.includes(id)) {
      preview.value = { ...preview.value, pins: preview.value.pins.filter(pin => pin !== id) }
    }
    return
  }

  // a chip carried back out of the row goes back to how it was pinned before
  if (preview.value.pins.includes(id) !== pinsAtLift.includes(id)) {
    preview.value = { ...preview.value, pins: pinsAtLift.slice() }
  }

  if (group.fixed) return

  const line = under.value?.querySelector(`[data-chips="${CSS.escape(dragGroup.value)}"]`)
  const lineRect = line?.getBoundingClientRect()

  if (!lineRect || y < lineRect.top - 12 || y > lineRect.bottom + 12) {
    lastDisplaced = null
    return
  }

  const order = preview.value.chips[dragGroup.value].slice()
  const chipElements = [...line.querySelectorAll('[data-chip]')]
  let target = indexAtX(chipElements, x)
  const from = order.indexOf(dragValue.value)

  // nothing moves in front of the fixed "All"
  if (!group.multi && group.defaultValue !== undefined && target === 0) target = 1

  if (target === -1 || target === from) {
    lastDisplaced = null
    return
  }

  if (order[target] === lastDisplaced) return
  lastDisplaced = order[target]

  order.splice(from, 1)
  order.splice(target, 0, dragValue.value)
  preview.value = { ...preview.value, chips: { ...preview.value.chips, [dragGroup.value]: order } }
}

function onPointerUp() {
  if (pressTimer !== null) {
    clearTimeout(pressTimer)
    pressTimer = null
  }

  const group = props.groups.find(item => item.key === dragGroup.value)
  const option = group?.options.find(item => item.value === dragValue.value)

  if (dragLifted.value && carried) {
    const next = preview.value
    saveFilterLayout(props.screen, {
      groups: next.groups,
      // a one-choice group's "All" is fixed first and not stored
      chips: Object.fromEntries(props.groups.map(item => [
        item.key,
        item.fixed ? [] : next.chips[item.key].filter(value => item.multi || value !== item.defaultValue)
      ])),
      pins: next.pins,
    })
  } else if (dragLifted.value) {
    // held and let go: it says what it does
    explain(group, option)
  } else if (!movedBeforeLift && option) {
    if (dragKind.value === 'pin') {
      switchOn(group, option)
    } else if (dragKind.value === 'chip') {
      tapChip(group, option)
    }
  }

  reset()
}

function reset() {
  if (pressTimer !== null) {
    clearTimeout(pressTimer)
    pressTimer = null
  }

  unlisten()
  dragKind.value = null
  dragGroup.value = null
  dragValue.value = null
  dragLifted.value = false
  preview.value = null
  ghost.value = null
  pressStart = null
  pressElement = null
  liftPoint = null
  grabOffset = null
  movedBeforeLift = false
  carried = false
  pinsAtLift = null
  lastDisplaced = null
}

onBeforeUnmount(() => {
  reset()
  window.removeEventListener('resize', measure)
})

// ---- what a held control says ----------------------------------------------------------------

const EXPLAIN_OPTION_VALUES = ['ui', 'close']
const explainOptionNames = computed(() => [t('SKUI.Filters.Open the UI page'), t('Close')])
const explained = ref('')

/**
 * @param {FilterGroup | undefined} group
 * @param {FilterOption | undefined} option
 */
function explain(group, option) {
  if (!group) return

  if (!option) {
    explained.value = t('SKUI.Filters.Explain group', { group: group.title })
  } else if (option.help) {
    explained.value = option.help
  } else if (!group.multi && option.value === group.defaultValue) {
    explained.value = t('SKUI.Filters.Explain all', { filter: option.label, group: group.title })
  } else if (group.multi) {
    explained.value = t('SKUI.Filters.Explain switch', { filter: option.label, group: group.title })
  } else {
    explained.value = t('SKUI.Filters.Explain choice', { filter: option.label, group: group.title })
  }

  if (!props.explainsItself) {
    emit('explain', explained.value)
    explained.value = ''
  }
}

/** @param {'ui' | 'close' | null} answer */
function onExplainAnswer(answer) {
  explained.value = ''

  if (answer === 'ui') {
    // the UI page with its Filters section unfolded
    let open
    try {
      open = JSON.parse(store.getters.getSkuiUiSectionsOpen)
    } catch {
      open = []
    }
    if (Array.isArray(open) && !open.includes('theme-Filters')) {
      store.dispatch('updateSkuiUiSectionsOpen', JSON.stringify([...open, 'theme-Filters']))
    }
    // in a new tab, so the list being read stays where it was
    openUiSettingsTab()
  }
}
</script>

<style src="./SkuiFilterHead.css" />
