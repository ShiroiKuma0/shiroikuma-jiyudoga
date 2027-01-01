<!--
  The share dialog (black-yellow-theme, "Share dialog — our own, in every app that shares"): every
  app that takes what is shared is a pill with its own icon. Hold and move: the order, which is
  kept. Hold and let go: a menu. Direct targets, one destination inside another app each, are pills
  too; "Add…" is always the last. The list runs to the frame, and Cancel floats over it.
-->
<template>
  <Teleport :to="target">
    <div
      class="skfd sksh"
      :style="{ '--fd': `${dp}px`, fontFamily, blockSize: `${view.height}px`, insetBlockStart: `${view.top}px` }"
      @keydown.stop
      @wheel.stop
      @contextmenu.prevent
      @click.self="request.finish"
    >
      <div
        class="skshPanel"
        role="dialog"
        aria-modal="true"
        :aria-label="t('SKUI.Share.Share')"
      >
        <div class="skshTitle">
          <FontAwesomeIcon :icon="['fas', 'share-alt']" />
          {{ t('SKUI.Share.Share') }}
        </div>
        <div class="skshPane">
          <div
            ref="scroller"
            class="skshScroll"
            @scroll.passive="look"
          >
            <div
              ref="grid"
              class="skshGrid"
              :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
            >
              <SkuiSharePill
                v-for="pill in pills"
                :key="pill.key"
                :pill="pill"
                :edit="state.edits[pill.key]"
                :class="{ skshLifted: carried?.key === pill.key }"
                type="button"
                @pointerdown="hold($event, pill)"
                @click="send(pill)"
              />
              <button
                type="button"
                class="skshPill"
                @click="openAdd"
              >
                <FontAwesomeIcon
                  :icon="['fas', 'circle-plus']"
                  class="skshIcon skshAddIcon"
                />
                <span class="skshName">{{ t('SKUI.Share.Add…') }}</span>
                <FontAwesomeIcon
                  :icon="['fas', 'chevron-right']"
                  class="skshOpens"
                />
              </button>
            </div>
          </div>
          <span
            class="skshFade skshFadeTop"
            :style="{ opacity: Math.min(1, above / (48 * dp)) }"
          />
          <span
            class="skshFade skshFadeBottom"
            :style="{ opacity: Math.min(1, below / (80 * dp)) }"
          />
          <template v-if="grip.size > 0">
            <span class="skfdGripLine skshGripLine" />
            <span
              class="skfdGrip skshGrip"
              :class="{ skfdGripHeld: gripHeld }"
              :style="{ blockSize: `${grip.size}px`, insetBlockStart: `${grip.at}px` }"
              @pointerdown="holdGrip"
              @pointermove="moveGrip"
              @pointerup="gripHeld = false"
              @pointercancel="gripHeld = false"
            />
          </template>
          <div class="skshCorner">
            <span
              v-if="grip.size > 0"
              class="skshCount"
            >{{ lastSeen }}/{{ pills.length }}</span>
            <button
              type="button"
              class="skfdPill skshCancel"
              @click="request.finish"
            >
              {{ t('Cancel') }}
            </button>
          </div>
        </div>
      </div>

      <SkuiSharePill
        v-if="carried"
        class="skshCarried"
        tag="div"
        :pill="carried"
        :edit="state.edits[carried.key]"
        :style="{ inlineSize: `${carry.width}px`, transform: `translate(${carry.x}px, ${carry.y}px)` }"
        thick
      />

      <div
        v-if="menu"
        class="skshShade"
        @click.self="menu = null"
        @keydown.esc="menu = null"
      >
        <div
          class="skshPanel skshMenu"
          role="dialog"
          aria-modal="true"
          :aria-label="menu.title"
        >
          <b class="skshMenuTitle">{{ menu.title }}</b>
          <button
            v-for="row in menu.rows"
            :key="row.key"
            type="button"
            class="skfdPill skfdMenuRow"
            :class="{ skfdDanger: row.role === 'delete' }"
            @click="row.act"
          >
            <FontAwesomeIcon
              :icon="['fas', row.icon]"
              class="skfdIcon"
              :class="`skuiRole-${row.role}`"
            />
            <span class="skfdMenuText"><span>{{ row.label }}</span></span>
            <FontAwesomeIcon
              v-if="row.opens"
              :icon="['fas', 'chevron-right']"
              class="skshOpens"
            />
          </button>
          <button
            type="button"
            class="skfdPill skshFootPill skshMenuCancel"
            @click="menu = null"
          >
            {{ t('Cancel') }}
          </button>
        </div>
      </div>

      <div
        v-if="editing"
        class="skshShade"
      >
        <SkuiShareEditor
          ref="editor"
          :key="editing.pill.key"
          :start="editing.pill"
          :state="state"
          :fresh="editing.fresh"
          :protected-contact="editing.guarded"
          :pick="pick"
          @close="editing = null"
          @save="keepEdited"
          @taken="showToast(t('SKUI.Share.Already there'))"
        />
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import android from 'android'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import SkuiShareEditor from './SkuiShareEditor.vue'
import SkuiSharePill from './SkuiSharePill.vue'

import { fileRequest } from '../../helpers/android/fileDialog'
import { awaitAsyncResult } from '../../helpers/android/jsinterface'
import { share } from '../../helpers/android/shareDialog'
import { linkKey, parseShare, sortPills, withHidden, withLink, withOrder, withoutLink } from '../../helpers/skuiShare'
import { showToast } from '../../helpers/utils'
import store from '../../store/index'

const props = defineProps({
  /** @type {import('vue').PropType<{ apps: import('../../helpers/android/shareDialog').ShareApp[], finish: () => void }>} */
  request: {
    type: Object,
    required: true
  }
})

const { t } = useI18n()

// ---- room --------------------------------------------------------------------------------------

/** over a video in full screen only what is inside its element is seen */
const target = document.fullscreenElement && document.fullscreenElement.tagName !== 'VIDEO'
  ? document.fullscreenElement
  : document.body

// the app's font is set on .app, and the dialog stands outside it
const fontFamily = getComputedStyle(document.querySelector('.app')).fontFamily

const dp = ref(1)
const view = reactive({ width: window.innerWidth, height: window.innerHeight, top: 0 })

function measure() {
  const widthDp = share().widthDp()
  dp.value = widthDp > 0 ? window.innerWidth / widthDp : 1
  view.width = window.innerWidth
  view.height = window.visualViewport?.height ?? window.innerHeight
  view.top = window.visualViewport?.offsetTop ?? 0
  nextTick(look)
}

const columns = computed(() => view.width / dp.value >= 600 ? 2 : 1)

// ---- the pills ---------------------------------------------------------------------------------

const state = computed(() => parseShare(store.getters.getSkuiShareTargets))

/** @param {import('../../helpers/skuiShare').ShareState} next */
function keep(next) {
  store.dispatch('updateSkuiShareTargets', JSON.stringify(next))
}

/** @param {import('../../helpers/skuiShare').ShareLink} link */
function linkPill(link) {
  return { key: linkKey(link), name: link.name, appIcon: share().appIcon(link.app), link }
}

/** while one is carried: the order under the finger */
const carriedOrder = shallowRef(null)

const pills = computed(() => {
  const all = [
    ...state.value.links.map(linkPill),
    ...props.request.apps
      .filter(app => !state.value.hidden.includes(app.key))
      .map(app => ({ key: app.key, name: app.name, appIcon: app.icon, link: null }))
  ]
  return sortPills(all, carriedOrder.value ?? state.value.order)
})

function send(pill) {
  if (justHeld) return

  const failure = pill.link
    ? share().sendTo(pill.link.app, pill.link.destination)
    : share().send(pill.key)

  if (failure === '') {
    props.request.finish()
  } else if (failure === 'missing') {
    showToast(t('SKUI.Share.App missing'))
  } else if (failure === 'refused') {
    showToast(t('SKUI.Share.Not taken'))
  } else {
    showToast(failure)
  }
}

// ---- hold and move: the order; hold and let go: the menu ---------------------------------------

const scroller = useTemplateRef('scroller')
const grid = useTemplateRef('grid')

const carried = shallowRef(null)
const carry = reactive({ x: 0, y: 0, width: 0 })
let endHold = null
/** the click that follows a long press sends nothing */
let justHeld = false

/** @param {PointerEvent} event */
function hold(event, pill) {
  if (event.button !== 0 || endHold) return
  justHeld = false

  const from = { x: event.clientX, y: event.clientY }
  const box = event.currentTarget.getBoundingClientRect()
  const pointer = event.pointerId
  let at = from
  let moved = false
  let frame = 0

  const lift = () => {
    justHeld = true
    carried.value = pill
    carry.width = box.width
    place()
    share().tick()
    frame = requestAnimationFrame(roll)
  }
  const timer = setTimeout(lift, 400)

  const place = () => {
    carry.x = box.left + at.x - from.x
    carry.y = box.top + at.y - from.y - view.top
  }

  const settle = () => {
    const shown = pills.value.map(other => other.key)
    const cell = grid.value.firstElementChild
    const room = grid.value.getBoundingClientRect()
    // the cells are all alike: the one under the finger follows from its place
    const gap = 6 * dp.value
    const column = Math.min(columns.value - 1, Math.max(0, Math.floor((at.x - room.left) / (room.width / columns.value))))
    const row = Math.max(0, Math.floor((at.y - room.top) / (cell.offsetHeight + gap)))
    const to = Math.min(shown.length - 1, row * columns.value + column)
    const now = shown.indexOf(pill.key)
    if (to !== now) {
      shown.splice(now, 1)
      shown.splice(to, 0, pill.key)
      carriedOrder.value = shown
    }
  }

  // near an edge the list goes on under the pill
  const roll = () => {
    const room = scroller.value.getBoundingClientRect()
    const edge = 48 * dp.value
    const over = Math.min(0, at.y - room.top - edge) + Math.max(0, at.y - room.bottom + edge)
    if (moved && over !== 0) {
      const before = scroller.value.scrollTop
      scroller.value.scrollTop += Math.max(-1, Math.min(1, over / edge)) * 10 * dp.value
      if (scroller.value.scrollTop !== before) settle()
    }
    frame = requestAnimationFrame(roll)
  }

  /** @param {PointerEvent} move */
  const wander = (move) => {
    if (move.pointerId !== pointer) return
    at = { x: move.clientX, y: move.clientY }
    const far = Math.hypot(at.x - from.x, at.y - from.y) > 8 * dp.value
    if (!carried.value) {
      if (far) endHold()
      return
    }
    moved ||= far
    if (moved) {
      place()
      settle()
    }
  }

  const drop = (up) => {
    if (up.pointerId !== pointer) return
    const wasCarried = carried.value !== null
    const order = carriedOrder.value
    endHold()
    if (!wasCarried) return
    if (moved) {
      if (order) keep(withOrder(state.value, order))
    } else if (up.type === 'pointerup') {
      openMenu(pill)
    }
    // the click comes right after the release, or not at all
    setTimeout(() => { justHeld = false }, 50)
  }

  endHold = () => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', wander)
    window.removeEventListener('pointerup', drop)
    window.removeEventListener('pointercancel', drop)
    carried.value = null
    carriedOrder.value = null
    endHold = null
  }

  window.addEventListener('pointermove', wander)
  window.addEventListener('pointerup', drop)
  window.addEventListener('pointercancel', drop)
}

/** A lifted pill follows the finger; the list must not take the movement for scrolling. @param {TouchEvent} event */
function holdStill(event) {
  if (carried.value) event.preventDefault()
}

// ---- the menus ---------------------------------------------------------------------------------

/** @type {import('vue').ShallowRef<{ title: string, rows: { key: string, icon: string, role: string, label: string, opens?: boolean, act: () => void }[] } | null>} */
const menu = shallowRef(null)

/** a row that changes what is kept, and closes the menu */
const change = next => () => {
  menu.value = null
  keep(next())
}

function openMenu(pill) {
  const shown = pills.value.map(other => other.key)
  const others = shown.filter(key => key !== pill.key)
  const at = shown.indexOf(pill.key)

  const rows = [{
    key: 'edit',
    icon: 'pen',
    role: 'message',
    label: t('SKUI.Share.Edit…'),
    opens: true,
    act: () => {
      menu.value = null
      editing.value = { pill, fresh: false, guarded: false }
    }
  }]
  if (at > 0) {
    rows.push({ key: 'top', icon: 'arrow-up', role: 'view', label: t('SKUI.Share.To the top'), act: change(() => withOrder(state.value, [pill.key, ...others])) })
  }
  if (at < shown.length - 1) {
    rows.push({ key: 'bottom', icon: 'arrow-down', role: 'view', label: t('SKUI.Share.To the bottom'), act: change(() => withOrder(state.value, [...others, pill.key])) })
  }
  if (state.value.order.length > 0) {
    rows.push({ key: 'reset', icon: 'rotate-left', role: 'block', label: t('SKUI.Share.Reset the order'), act: change(() => ({ ...state.value, order: [] })) })
  }
  if (pill.link) {
    rows.push({ key: 'remove', icon: 'trash', role: 'delete', label: t('SKUI.Share.Remove'), act: change(() => withoutLink(state.value, pill.key)) })
  } else {
    rows.push({ key: 'hide', icon: 'eye-slash', role: 'block', label: t('SKUI.Share.Hide'), act: change(() => withHidden(state.value, pill.key, true)) })
  }
  menu.value = { title: state.value.edits[pill.key]?.name ?? pill.name, rows }
}

function openAdd() {
  const rows = JSON.parse(share().offering()).map(({ app, name }) => ({
    key: app,
    icon: 'plus',
    role: 'share',
    label: t('SKUI.Share.Direct target in', { app: name }),
    opens: true,
    act: () => addLink(app)
  }))
  const count = state.value.hidden.length
  if (count > 0) {
    rows.push({ key: 'hidden', icon: 'eye', role: 'view', label: t('SKUI.Share.Hidden apps', { count }), opens: true, act: openHidden })
  }
  if (rows.length === 0) {
    showToast(t('SKUI.Share.Nothing to add'))
    return
  }
  menu.value = { title: t('SKUI.Share.Add title'), rows }
}

function openHidden() {
  menu.value = {
    title: t('SKUI.Share.Hidden title'),
    rows: state.value.hidden.map(key => ({
      key,
      icon: 'eye',
      role: 'view',
      label: state.value.edits[key]?.name ?? props.request.apps.find(app => app.key === key)?.name ?? share().nameOf(key),
      act: change(() => withHidden(state.value, key, false))
    }))
  }
}

// ---- direct targets ----------------------------------------------------------------------------

/** @type {import('vue').ShallowRef<{ pill: object, fresh: boolean, guarded: boolean } | null>} */
const editing = shallowRef(null)
const editor = useTemplateRef('editor')

/**
 * The app's own chooser.
 * @param {string} app
 * @param {string} current the destination in use, or ""
 * @returns {Promise<{ link: import('../../helpers/skuiShare').ShareLink, guarded: boolean } | null>} null when nothing was chosen
 */
async function pick(app, current) {
  let answer
  try {
    answer = await awaitAsyncResult(share().pick(app, current))
  } catch {
    showToast(t('SKUI.Share.App missing'))
    return null
  }
  if (answer === '') return null

  const { destination, name, picture, protected: guarded } = JSON.parse(answer)
  return { link: { app, destination, name: name || t('SKUI.Share.Direct target'), picture }, guarded }
}

async function addLink(app) {
  menu.value = null
  const picked = await pick(app, '')
  if (!picked) return

  const next = withLink(state.value, null, picked.link, null)
  if (!next) {
    showToast(t('SKUI.Share.Already there'))
  } else if (picked.guarded) {
    // nothing of a protected contact is kept before it was looked at
    editing.value = { pill: linkPill(picked.link), fresh: true, guarded: true }
  } else {
    keep(next)
    scroller.value.scrollTop = 0
  }
}

function keepEdited(next) {
  editing.value = null
  keep(next)
}

// ---- what lies over the list: the fades, the grip, the count -----------------------------------

const above = ref(0)
const below = ref(0)
const lastSeen = ref(0)
const grip = reactive({ size: 0, at: 0 })
const gripHeld = ref(false)
let gripFrom = 0

/** the line ends 4 dp above the frame */
const gripLine = () => scroller.value.clientHeight - 4 * dp.value

function look() {
  const list = scroller.value
  const cell = grid.value?.firstElementChild
  if (!list || !cell) return

  const more = list.scrollHeight - list.clientHeight
  above.value = list.scrollTop
  below.value = Math.max(0, more - list.scrollTop)

  const line = cell.offsetHeight + 6 * dp.value
  const rows = Math.ceil((list.scrollTop + list.clientHeight - grid.value.offsetTop) / line)
  lastSeen.value = Math.min(pills.value.length, rows * columns.value)

  grip.size = more > 1 ? Math.min(72 * dp.value, gripLine() / 3) : 0
  // while it is held the grip follows the finger, and the list the grip
  if (!gripHeld.value) grip.at = more > 1 ? list.scrollTop / more * (gripLine() - grip.size) : 0
}

/** @param {PointerEvent} event */
function holdGrip(event) {
  event.preventDefault()
  event.currentTarget.setPointerCapture(event.pointerId)
  gripFrom = event.clientY - grip.at
  gripHeld.value = true
}

/** @param {PointerEvent} event */
function moveGrip(event) {
  if (!gripHeld.value) return
  const reach = Math.max(1, gripLine() - grip.size)
  grip.at = Math.min(reach, Math.max(0, event.clientY - gripFrom))
  scroller.value.scrollTop = grip.at / reach * (scroller.value.scrollHeight - scroller.value.clientHeight)
}

watch([pills, columns], () => nextTick(look))
const boxObserver = new ResizeObserver(look)

// ---- Back --------------------------------------------------------------------------------------

/** One step back: the editor, a menu, then the dialog itself. */
function back() {
  if (editing.value) {
    if (!editor.value?.stepBack()) editing.value = null
  } else if (menu.value) {
    menu.value = null
  } else {
    props.request.finish()
    return
  }
  // MainActivity leaves the prompt mode on every Back; the dialog is still there
  android.enterPromptMode()
}

/** A dialog under this one listens to the same event, and must not close with it. */
function onExitPrompt(event) {
  // the file dialog, asked for a picture, lies over this one
  if (fileRequest.value) return
  event.stopImmediatePropagation()
  back()
}

/** @param {KeyboardEvent} event */
function onEscape(event) {
  if (event.key !== 'Escape' || event.isComposing || fileRequest.value) return
  event.preventDefault()
  event.stopImmediatePropagation()
  back()
}

// the file dialog gives Back away when it closes
watch(fileRequest, (request) => {
  if (!request) setTimeout(() => android.enterPromptMode())
})

onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('scroll', measure)
  window.addEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.addEventListener('keydown', onEscape, { capture: true })
  scroller.value.addEventListener('touchmove', holdStill, { passive: false })
  boxObserver.observe(scroller.value)
  document.activeElement?.blur()
  android.enterPromptMode()
})

onBeforeUnmount(() => {
  endHold?.()
  window.removeEventListener('resize', measure)
  window.visualViewport?.removeEventListener('resize', measure)
  window.visualViewport?.removeEventListener('scroll', measure)
  window.removeEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.removeEventListener('keydown', onEscape, { capture: true })
  boxObserver.disconnect()

  // Back belongs to the dialog this one was opened from, where there is one
  if (store.getters.isAnyPromptOpen) {
    android.enterPromptMode()
  } else {
    android.exitPromptMode()
  }
})
</script>

<style src="../SkuiFileDialog/SkuiFileDialog.scss" lang="scss" />
<style src="./SkuiShareDialog.scss" lang="scss" />
