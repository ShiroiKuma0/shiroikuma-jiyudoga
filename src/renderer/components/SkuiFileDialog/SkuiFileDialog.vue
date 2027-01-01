<!--
  The one file dialog (black-yellow-theme, "File dialog — one for every disk operation", settled
  2026-12-31): saving, opening a file and choosing a directory, on Android. Places of the app ask
  through helpers/android/fileDialog.js; the disk is read by Kotlin's FileDialogInterface.

  From the top: a head that says what is asked and what for; the line of tools — search, order,
  look, hidden ones; the path in a box, whose first step opens the storages and the directories
  used last; the storage bar; the list in a box of its own, in one of five looks; when saving, the
  name in a field; Cancel and the operation. The measures are those of the skill, in real dp
  whatever the scale of the page: `--fd` is one dp in the page's pixels.
-->
<!-- Beside a menu and beside a question is no control: the keyboard has Escape for both. -->
<!-- eslint-disable vuejs-accessibility/click-events-have-key-events -->
<template>
  <Teleport :to="target">
    <div
      class="skfd"
      :class="{ skfdNarrow: narrow }"
      :style="{ '--fd': `${dp}px`, fontFamily, blockSize: `${view.height}px`, insetBlockStart: `${view.top}px` }"
      @keydown.stop
      @wheel.stop
    >
      <div
        class="skfdPanel"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div
          v-if="!low && !filtering"
          class="skfdHead"
        >
          <span
            class="skfdRing"
            :class="`skfdTint-${request.form}`"
          >
            <FontAwesomeIcon
              :icon="formIcon"
              class="skfdIcon"
            />
          </span>
          <span class="skfdHeadText">
            <span class="skfdTitle">{{ title }}</span>
            <span
              v-if="request.purpose"
              class="skfdPurpose"
            >{{ request.purpose }}</span>
          </span>
        </div>

        <div class="skfdMiddle">
          <div class="skfdColumn">
            <div
              v-if="!veryLow"
              class="skfdTools"
            >
              <span class="skfdWhere">{{ request.form === 'save' ? t('SKUI.Files.Save in') : t('SKUI.Files.Location') }}</span>
              <button
                v-for="tool in tools"
                :key="tool.key"
                class="skfdTool"
                type="button"
                :title="tool.label"
                :aria-label="tool.label"
                @click="tool.act"
              >
                <FontAwesomeIcon
                  :icon="tool.icon"
                  class="skfdIcon"
                />
              </button>
            </div>

            <template v-if="searching">
              <div class="skfdSearch">
                <FontAwesomeIcon
                  :icon="['fas', 'search']"
                  class="skfdIcon"
                />
                <span class="skfdSearchBox">
                  <!-- the same text drawn under the field's own, which is clear: the tags in their colour -->
                  <span
                    ref="mirror"
                    class="skfdMirror"
                    aria-hidden="true"
                  >{{ isRegex ? query : described.head }}<span class="skfdMirrorTags">{{ isRegex ? '' : described.tail }}</span></span>
                  <input
                    ref="searchInput"
                    type="text"
                    autocapitalize="off"
                    autocomplete="off"
                    spellcheck="false"
                    :value="query"
                    :placeholder="t('SKUI.Files.Name -- tags')"
                    :aria-label="t('SKUI.Files.Search')"
                    @input="setQuery($event.target.value)"
                    @scroll="followField"
                  >
                </span>
                <button
                  v-if="query !== ''"
                  class="skfdClear"
                  type="button"
                  :title="t('SKUI.Filters.Clear text')"
                  :aria-label="t('SKUI.Filters.Clear text')"
                  @click="setQuery(''); focusSearch()"
                >
                  <FontAwesomeIcon
                    :icon="['fas', 'xmark']"
                    class="skfdIcon"
                  />
                </button>
              </div>
              <div class="skfdWays">
                <button
                  v-for="one in ways"
                  :key="one.key"
                  class="skfdPill skfdSmallPill"
                  :class="{ skfdMain: one.on }"
                  type="button"
                  :aria-pressed="one.on"
                  @click="one.act"
                >
                  <FontAwesomeIcon
                    v-if="one.key === 'help'"
                    :icon="['fas', 'book-open']"
                    class="skfdIcon skfdSign-help"
                  />
                  <b
                    v-else
                    :class="`skfdSign-${one.key}`"
                  >{{ one.sign }}</b>
                  {{ one.label }}
                </button>
              </div>
              <div
                v-if="way === 'tags' && cover === ''"
                class="skfdSuggestions"
              >
                <span class="skfdSuggestionsLine">
                  <button
                    v-for="tag in suggestions"
                    :key="tag.name"
                    class="skfdTag"
                    type="button"
                    @click="setQuery(disk.completeTag(query, tag.name)); focusSearch()"
                  >
                    {{ tag.name }} <span
                      v-if="tag.also"
                      class="skfdTagAlso"
                    >{{ tag.also }}</span> <span
                      v-if="tag.count > 0"
                      class="skfdTagCount"
                    >{{ tag.count }}</span>
                  </button>
                </span>
                <button
                  class="skfdPill skfdSmallPill"
                  type="button"
                  @click="cover = 'tags'"
                >
                  {{ t('SKUI.Files.All tags') }}
                  <FontAwesomeIcon
                    :icon="['fas', 'caret-down']"
                    class="skfdIcon"
                  />
                </button>
              </div>
            </template>

            <!-- how to search, and every tag: in the place of the list, until closed -->
            <div
              v-if="cover !== ''"
              class="skfdCover"
            >
              <div class="skfdCoverHead">
                <b>{{ coverTitle }}</b>
                <span
                  v-if="cover === 'tags'"
                  class="skfdNote"
                >{{ t('SKUI.Files.Tap to add') }}</span>
                <button
                  class="skfdClear"
                  type="button"
                  :title="t('Close')"
                  :aria-label="t('Close')"
                  @click="cover = ''"
                >
                  <FontAwesomeIcon
                    :icon="['fas', 'xmark']"
                    class="skfdIcon"
                  />
                </button>
              </div>
              <template v-if="cover === 'tags'">
                <div
                  v-for="group in tagGroups"
                  :key="group.key"
                >
                  <span class="skfdCoverWord">{{ group.title }}</span>
                  <div class="skfdTags">
                    <button
                      v-for="tag in group.tags"
                      :key="tag.name"
                      class="skfdTag"
                      :class="{ skfdTagOn: tag.on }"
                      type="button"
                      :aria-pressed="tag.on"
                      @click="setQuery(group.key === 'chosen' ? disk.removeTerm(query, tag.name) : disk.toggleTag(query, tag.name))"
                    >
                      {{ tag.name }} <span
                        v-if="tag.also"
                        class="skfdTagAlso"
                      >{{ tag.also }}</span> <span
                        v-if="tag.count > 0"
                        class="skfdTagCount"
                      >{{ tag.count }}</span>
                    </button>
                  </div>
                </div>
                <p
                  v-if="tagGroups.length === 0"
                  class="skfdNote"
                >
                  {{ t('SKUI.Files.No tags here') }}
                </p>
              </template>
              <template v-else>
                <p
                  v-for="line in help.lines"
                  :key="line"
                >
                  {{ line }}
                </p>
                <template v-if="help.signs.length > 0">
                  <span class="skfdCoverWord">{{ t('SKUI.Files.Help.Signs') }}</span>
                  <div class="skfdHelpRows">
                    <template
                      v-for="row in help.signs"
                      :key="row.sign"
                    >
                      <b class="skfdHelpSign">{{ row.sign }}</b>
                      <span>{{ row.says }}</span>
                    </template>
                  </div>
                </template>
                <template v-if="help.examples.length > 0">
                  <span class="skfdCoverWord">{{ t('SKUI.Files.Help.Examples') }}</span>
                  <div class="skfdHelpRows">
                    <template
                      v-for="row in help.examples"
                      :key="row.sign"
                    >
                      <button
                        class="skfdTag skfdHelpSign"
                        type="button"
                        @click="takeExample(row.sign)"
                      >
                        {{ row.sign }}
                      </button>
                      <span>{{ row.says }}</span>
                    </template>
                  </div>
                </template>
                <p
                  v-for="line in help.notes"
                  :key="line"
                  class="skfdNote"
                >
                  {{ line }}
                </p>
              </template>
            </div>

            <template v-else>
              <div
                v-if="!filtering"
                class="skfdPath"
                @pointerdown="holdPath"
                @contextmenu.prevent
              >
                <button
                  class="skfdStorage"
                  type="button"
                  :title="t('SKUI.Files.Places')"
                  @click="menu = 'places'"
                >
                  <FontAwesomeIcon
                    :icon="['fas', 'folder']"
                    class="skfdIcon skfdDirectoryIcon"
                  />
                  <span>{{ rootName }}</span>
                  <FontAwesomeIcon
                    :icon="['fas', 'caret-down']"
                    class="skfdIcon skfdCaret"
                  />
                </button>
                <span
                  ref="stepsBox"
                  class="skfdSteps"
                >
                  <template
                    v-for="step in steps"
                    :key="step.path"
                  >
                    <FontAwesomeIcon
                      :icon="['fas', 'chevron-right']"
                      class="skfdIcon"
                    />
                    <button
                      type="button"
                      @click="go(step.path)"
                    >{{ step.name }}</button>
                  </template>
                </span>
              </div>

              <div
                v-if="!low && !filtering && room.total > 0"
                class="skfdRoom"
                :class="{ skfdRoomLow: room.free < room.total / 10 }"
              >
                <span class="skfdRoomWords">
                  <span>{{ t('SKUI.Files.Used of', { used: fileSize(room.total - room.free), total: fileSize(room.total) }) }}</span>
                  <span class="skfdRoomFree">{{ t('SKUI.Files.Free', { size: fileSize(room.free) }) }}</span>
                </span>
                <span class="skfdRoomBar"><span :style="{ inlineSize: `${100 * (1 - room.free / room.total)}%` }" /></span>
              </div>

              <SkuiFilterHead
                v-if="showsResults && filterGroups.length > 0"
                class="skfdFilters"
                screen="fileSearch"
                :show-field="false"
                :sticky="false"
                :found="results.found"
                :total="results.total"
                :groups="filterGroups"
                share-group="kind"
                :explains-itself="false"
                @set="setFilter"
                @fold="open => { filtersOpen = open }"
                @explain="text => { prompt = { kind: 'explain', text } }"
              />

              <p
                v-if="showsResults && results.error"
                class="skfdFault"
              >
                {{ t('SKUI.Files.Regex error', { reason: results.error }) }}
              </p>

              <div class="skfdList">
                <div class="skfdListHead">
                  <span>{{ listWords }}</span>
                  <button
                    v-if="request.form !== 'open' && !showsResults"
                    class="skfdPill skfdSmallPill"
                    type="button"
                    @click="askNewDirectory"
                  >
                    <FontAwesomeIcon
                      :icon="['fas', 'folder-plus']"
                      class="skfdIcon skfdDirectoryIcon"
                    />
                    {{ t('SKUI.Files.New directory') }}
                  </button>
                </div>
                <div class="skfdListBody">
                  <div
                    ref="scroller"
                    class="skfdScroll"
                    @scroll.passive="followList"
                  >
                    <p
                      v-if="emptyWords"
                      class="skfdNote skfdEmpty"
                    >
                      {{ emptyWords }}
                    </p>
                    <template
                      v-for="(block, index) in blocks"
                      :key="block.key"
                    >
                      <button
                        v-if="block.heading"
                        class="skfdGroup"
                        type="button"
                        @click="go(block.path)"
                      >
                        <FontAwesomeIcon
                          :icon="['fas', 'folder']"
                          class="skfdIcon skfdDirectoryIcon"
                        />
                        <b>{{ block.heading }}</b>
                        <span>{{ block.count }}</span>
                      </button>
                      <SkuiFileChunk
                        v-else
                        :first="index < 3"
                        :guess="block.guess"
                      >
                        <div
                          class="skfdGrid"
                          :class="{ skfdTiles: isTiles }"
                          :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
                        >
                          <SkuiFileEntry
                            v-for="(entry, at) in block.entries"
                            :key="entry.path"
                            :entry="entry"
                            :look="look"
                            :wide="wide"
                            :bright="entry.dir || isTakable(entry)"
                            :takable="entry.dir || request.form === 'save' || isTakable(entry)"
                            :marked="marked === entry.path"
                            :class="{ skfdLastColumn: at % columns === columns - 1 }"
                            @tap="tap(entry)"
                          />
                        </div>
                      </SkuiFileChunk>
                    </template>
                  </div>
                  <template v-if="grip.size > 0">
                    <span class="skfdGripLine" />
                    <span
                      class="skfdGrip"
                      :class="{ skfdGripHeld: gripHeld }"
                      :style="{ blockSize: `${grip.size}px`, insetBlockStart: `${grip.at}px` }"
                      @pointerdown="holdGrip"
                      @pointermove="moveGrip"
                      @pointerup="gripHeld = false"
                      @pointercancel="gripHeld = false"
                    />
                  </template>
                </div>
              </div>

              <div
                v-if="request.form === 'save'"
                class="skfdField"
              >
                <label
                  v-if="!veryLow"
                  for="skfdName"
                >
                  <FontAwesomeIcon
                    :icon="['fas', 'pen']"
                    class="skfdIcon skfdNameIcon"
                  />
                  {{ t('SKUI.Files.File name') }}
                </label>
                <span class="skfdFieldBox">
                  <FontAwesomeIcon
                    :icon="fileIcon({ name, dir: false, kind: 'OTHER' })"
                    class="skfdIcon skfdNameIcon"
                  />
                  <input
                    id="skfdName"
                    v-model="name"
                    type="text"
                    autocomplete="off"
                    spellcheck="false"
                    :aria-label="t('SKUI.Files.File name')"
                  >
                </span>
              </div>
            </template>
          </div>

          <!-- the menus: inside the panel, under what opened them -->
          <template v-if="menu !== ''">
            <div
              class="skfdMenuBeside"
              @click="menu = ''"
            />
            <div
              class="skfdMenu"
              :class="{ skfdMenuPlaces: menu === 'places' }"
              :style="{ insetBlockStart: menuTop }"
            >
              <template
                v-for="row in menuRows"
                :key="row.key"
              >
                <span
                  v-if="row.word"
                  class="skfdMenuWord"
                >{{ row.word }}</span>
                <button
                  v-else
                  class="skfdPill skfdMenuRow"
                  :class="{ skfdMain: row.on }"
                  type="button"
                  @click="row.act"
                >
                  <FontAwesomeIcon
                    :icon="row.icon"
                    class="skfdIcon"
                    :class="{ skfdDirectoryIcon: row.place, skfdToolIcon: !row.place }"
                  />
                  <span class="skfdMenuText">
                    <span>{{ row.label }}</span>
                    <!-- cut at its start: the end says where it is -->
                    <span
                      v-if="row.below"
                      class="skfdMenuBelow"
                    ><bdi>{{ row.below }}</bdi></span>
                  </span>
                  <FontAwesomeIcon
                    v-if="row.on"
                    :icon="['fas', 'check']"
                    class="skfdIcon skfdTick"
                  />
                </button>
              </template>
            </div>
          </template>
        </div>

        <div class="skfdFoot">
          <button
            class="skfdPill"
            type="button"
            @click="request.finish(null)"
          >
            <FontAwesomeIcon
              :icon="['fas', 'xmark']"
              class="skfdIcon"
            />
            {{ t('Cancel') }}
          </button>
          <button
            class="skfdPill skfdMain"
            type="button"
            :disabled="!ready"
            @click="done"
          >
            <FontAwesomeIcon
              :icon="formIcon"
              class="skfdIcon"
              :class="`skfdTint-${request.form}`"
            />
            {{ doneLabel }}
          </button>
        </div>
      </div>

      <div
        v-if="prompt"
        class="skfdPromptShade"
        @click.self="prompt = null"
      >
        <form
          class="skfdPrompt"
          @submit.prevent="answerPrompt"
        >
          <b
            v-if="promptTitle"
            class="skfdPromptTitle"
          >{{ promptTitle }}</b>
          <p v-if="prompt.text">
            {{ prompt.text }}
          </p>
          <label v-if="'value' in prompt">
            <span class="skfdNote">{{ prompt.kind === 'path' ? t('SKUI.Files.Path') : t('SKUI.Files.Directory name') }}</span>
            <input
              ref="promptInput"
              v-model="prompt.value"
              type="text"
              autocapitalize="off"
              autocomplete="off"
              spellcheck="false"
              @input="prompt.fault = ''"
            >
          </label>
          <p
            v-if="prompt.fault"
            class="skfdFault"
          >
            {{ prompt.fault }}
          </p>
          <div class="skfdPromptPills">
            <button
              class="skfdPill"
              type="button"
              @click="prompt = null"
            >
              {{ prompt.kind === 'explain' ? t('Close') : t('Cancel') }}
            </button>
            <button
              v-if="prompt.kind !== 'explain'"
              class="skfdPill skfdMain"
              :class="{ skfdDanger: prompt.kind === 'replace' }"
              type="submit"
              :disabled="prompt.value?.trim() === ''"
            >
              {{ promptLabel }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
/* eslint-disable @intlify/vue-i18n/no-dynamic-keys */
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import android from 'android'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import SkuiFilterHead from '../SkuiFilterHead/SkuiFilterHead.vue'
import SkuiFileChunk from './SkuiFileChunk.vue'
import SkuiFileEntry from './SkuiFileEntry.vue'

import { files } from '../../helpers/android/fileDialog'
import { awaitAsyncResult } from '../../helpers/android/jsinterface'
import store from '../../store/index'
import { KINDS, LOOKS, ORDERS, ending, fileIcon, fileSize, isInternal, rootOf, sortEntries, stepsOf } from './fileList'

const props = defineProps({
  /** @type {import('vue').PropType<import('../../helpers/android/fileDialog').FileRequest>} */
  request: {
    type: Object,
    required: true
  }
})

const { t, locale } = useI18n()

const disk = files()
const left = JSON.parse(disk.state())

// ---- room: one dp in the page's pixels, the keyboard, what steps aside --------------------------

/** over a video in full screen only what is inside its element is seen */
const target = document.fullscreenElement && document.fullscreenElement.tagName !== 'VIDEO'
  ? document.fullscreenElement
  : document.body

// the app's font is set on .app, and the dialog stands outside it
const fontFamily = getComputedStyle(document.querySelector('.app')).fontFamily

const dp = ref(1)
const view = reactive({ width: window.innerWidth, height: window.innerHeight, top: 0 })
let tallest = 0
let measuredWidth = 0
const keyboard = ref(false)

function measure() {
  const widthDp = JSON.parse(disk.state()).widthDp
  dp.value = widthDp > 0 ? window.innerWidth / widthDp : 1

  const viewport = window.visualViewport
  view.width = window.innerWidth
  view.height = viewport?.height ?? window.innerHeight
  view.top = viewport?.offsetTop ?? 0

  // folded, unfolded or turned: another width, and another full height
  if (measuredWidth !== window.innerWidth) {
    measuredWidth = window.innerWidth
    tallest = 0
  }
  tallest = Math.max(tallest, view.height)
  keyboard.value = view.height < tallest - 120 * dp.value
}

/** on a narrow panel an explanation stands under its example */
const narrow = computed(() => view.width / dp.value - 20 < 560)

/** the panel's height in dp */
const tall = computed(() => view.height / dp.value - 20)
const low = computed(() => tall.value < 560 || keyboard.value)
const veryLow = computed(() => tall.value < 330)

// ---- the directory that is open ----------------------------------------------------------------

const here = ref(disk.startIn(props.request.start || left.last))
/** @type {import('vue').ShallowRef<import('./fileList').FileEntry[] | null>} null while it is read */
const entries = shallowRef(null)
const readable = ref(true)
const room = ref({ total: 0, free: 0 })
const places = shallowRef({ storages: [], used: [] })
const marked = ref('')
const name = ref(cleanName(props.request.name ?? ''))

/** What the phone's storage refuses in a name becomes "_", as Android's own picker does it. */
function cleanName(text) {
  // eslint-disable-next-line no-control-regex
  return text.replaceAll(/[\u0000-\u001F"*/:<>?\\|\u007F]/g, '_').trim()
}

async function read() {
  const path = here.value
  entries.value = null

  let answer
  try {
    answer = JSON.parse(await awaitAsyncResult(disk.read(path)))
  } catch {
    answer = { readable: false, entries: [], total: 0, free: 0, storages: [], used: [] }
  }
  if (path !== here.value) return

  readable.value = answer.readable
  entries.value = withPaths(path, answer.entries)
  room.value = { total: answer.total, free: answer.free }
  places.value = { storages: answer.storages, used: answer.used }
}

function withPaths(directory, list) {
  return list.map(entry => ({ ...entry, path: `${directory}/${entry.name}` }))
}

/** Another directory: what was marked is let go, and the search ends. */
function go(path) {
  menu.value = ''
  marked.value = ''
  endSearch()
  if (path === here.value) return
  here.value = path
  read()
}

const root = computed(() => rootOf(here.value))
const steps = computed(() => stepsOf(here.value))

/** @param {string} path a storage's top @param {string} [given] its own name */
function storageName(path, given = '') {
  if (isInternal(path)) return t('SKUI.Files.Internal storage')
  return given || places.value.storages.find(storage => storage.path === path)?.name || path
}
const rootName = computed(() => storageName(root.value))

const stepsBox = useTemplateRef('stepsBox')
// the end of a long path is what matters: where one is
watch([here, stepsBox], () => nextTick(() => {
  if (stepsBox.value) stepsBox.value.scrollLeft = stepsBox.value.scrollWidth
}))

let pathTimer = null

/** A long press anywhere on the path asks for one to be typed. */
function holdPath(event) {
  const from = { x: event.clientX, y: event.clientY }
  const stop = () => {
    clearTimeout(pathTimer)
    window.removeEventListener('pointerup', stop)
    window.removeEventListener('pointercancel', stop)
    window.removeEventListener('pointermove', wander)
  }
  const wander = (move) => {
    if (Math.hypot(move.clientX - from.x, move.clientY - from.y) > 8) stop()
  }
  window.addEventListener('pointerup', stop)
  window.addEventListener('pointercancel', stop)
  window.addEventListener('pointermove', wander)
  pathTimer = setTimeout(() => {
    stop()
    // the finger's going up is no tap on the step under it
    window.addEventListener('click', swallow, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 1000)
    askPath()
  }, 450)
}

function swallow(event) {
  event.stopPropagation()
  event.preventDefault()
}

// ---- the tools ---------------------------------------------------------------------------------

const isPictures = props.request.form === 'open' && props.request.endings?.length > 0 &&
  props.request.endings.every(end => ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'mp4', 'mkv', 'webm', 'mov'].includes(end))
/** which uses share a look: directories, files, pictures, saving */
const use = isPictures ? 'pictures' : props.request.form

const look = ref(LOOKS.find(({ key }) => key === left.looks[use])?.key ?? (isPictures ? 'tiles' : 'columns'))
const order = ref(ORDERS.find(({ key }) => key === left.order)?.key ?? 'name')
const hidden = ref(left.hidden)
/** @type {import('vue').Ref<'' | 'order' | 'look' | 'places'>} */
const menu = ref('')

const tools = computed(() => [
  {
    key: 'search',
    icon: ['fas', searching.value ? 'xmark' : 'search'],
    label: searching.value ? t('SKUI.Files.End the search') : t('SKUI.Files.Search'),
    act: () => searching.value ? endSearch() : startSearch()
  },
  {
    key: 'order',
    icon: ORDERS.find(({ key }) => key === order.value).icon,
    label: t('SKUI.Files.Order of the list'),
    act: () => { menu.value = 'order' }
  },
  {
    key: 'look',
    icon: LOOKS.find(({ key }) => key === look.value).icon,
    label: t('SKUI.Files.How the list looks'),
    act: () => { menu.value = 'look' }
  },
  {
    key: 'hidden',
    icon: ['fas', hidden.value ? 'eye' : 'eye-slash'],
    label: hidden.value ? t('SKUI.Files.Hidden shown') : t('SKUI.Files.Hidden not shown'),
    act: () => {
      hidden.value = !hidden.value
      disk.keepHidden(hidden.value)
      search()
    }
  },
])

const menuRows = computed(() => {
  if (menu.value === 'order') {
    return ORDERS.map(({ key, icon }) => ({
      key,
      icon,
      label: t(`SKUI.Files.Orders.${key}`),
      on: key === order.value,
      act: () => {
        order.value = key
        disk.keepOrder(key)
        menu.value = ''
      }
    }))
  }

  if (menu.value === 'look') {
    return LOOKS.map(({ key, icon }) => ({
      key,
      icon,
      label: t(`SKUI.Files.Looks.${key}`),
      on: key === look.value,
      act: () => {
        look.value = key
        disk.keepLook(use, key)
        menu.value = ''
      }
    }))
  }

  const rows = [{ key: 'word-storages', word: t('SKUI.Files.Storages') }]
  for (const storage of places.value.storages) {
    rows.push({
      key: storage.path,
      icon: ['fas', isInternal(storage.path) ? 'mobile-screen' : 'sd-card'],
      place: true,
      label: storageName(storage.path, storage.name),
      on: storage.path === root.value,
      act: () => go(storage.path)
    })
  }
  if (places.value.used.length > 0) {
    rows.push({ key: 'word-used', word: t('SKUI.Files.Used last') })
    for (const path of places.value.used) {
      rows.push({
        key: `used-${path}`,
        icon: ['fas', 'history'],
        place: true,
        label: steps.value && path === rootOf(path) ? storageName(path) : path.slice(path.lastIndexOf('/') + 1),
        below: path,
        act: () => go(path)
      })
    }
  }
  rows.push({ key: 'type', icon: ['fas', 'keyboard'], label: t('SKUI.Files.Type a path'), act: askPath })
  return rows
})

/** Under the tools at the right, or under the path at the left. */
const menuTop = ref('0px')
watch(menu, async (open) => {
  if (open === '') return
  await nextTick()
  const middle = document.querySelector('.skfdMiddle').getBoundingClientRect()
  const over = document.querySelector(open === 'places' ? '.skfdPath' : '.skfdTools')?.getBoundingClientRect()
  menuTop.value = `${over ? over.bottom - middle.top : 0}px`
})

// ---- the search --------------------------------------------------------------------------------

const searching = ref(false)
const query = ref('')
const isRegex = ref(false)
/** the filter chips that are on, as SkSearchChip writes them */
const chips = ref([])
const results = shallowRef(null)
/** what stands in the place of the list: how to search, or every tag */
const cover = ref('')
const news = ref(0)
let droppedTags = ''

const searchInput = useTemplateRef('searchInput')
const mirror = useTemplateRef('mirror')

const described = computed(() => JSON.parse(disk.describeQuery(query.value)))
const way = computed(() => isRegex.value ? 'regex' : described.value.tagged ? 'tags' : 'name')
/** until something is typed, the list is still that of the open directory */
const showsResults = computed(() => searching.value && query.value.trim() !== '' && results.value !== null)

const ways = computed(() => [
  {
    key: 'name',
    sign: 'Aa',
    label: t('SKUI.Files.Name'),
    on: way.value === 'name',
    act: () => {
      isRegex.value = false
      if (described.value.tagged) droppedTags = described.value.tail
      setQuery(described.value.head)
      focusSearch()
    }
  },
  {
    key: 'tags',
    sign: '--',
    label: t('SKUI.Files.Tags'),
    on: way.value === 'tags',
    act: () => {
      isRegex.value = false
      // the tags of a query that was switched back to Name come again
      setQuery(!described.value.tagged && droppedTags ? query.value + droppedTags : disk.withDivider(query.value))
      droppedTags = ''
      focusSearch()
    }
  },
  {
    key: 'regex',
    sign: '^…$',
    label: t('SKUI.Files.Regular expression'),
    on: way.value === 'regex',
    act: () => {
      isRegex.value = true
      search()
      focusSearch()
    }
  },
  {
    key: 'help',
    label: t('SKUI.Files.How to search'),
    on: cover.value === 'help',
    act: () => { cover.value = cover.value === 'help' ? '' : 'help' }
  },
])

function startSearch() {
  searching.value = true
  query.value = ''
  droppedTags = ''
  isRegex.value = false
  chips.value = []
  results.value = null
  marked.value = ''
  disk.searchOpen(here.value)
  focusSearch()
}

function endSearch() {
  if (!searching.value) return
  searching.value = false
  cover.value = ''
  results.value = null
  query.value = ''
  marked.value = ''
  disk.searchClose()
}

/** With the info open the field is left alone, or the keyboard would cover what is read. */
function focusSearch() {
  if (cover.value === 'help') return
  nextTick(() => {
    const input = searchInput.value
    if (!input) return
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
    input.scrollLeft = input.scrollWidth
    followField()
  })
}

function followField() {
  if (mirror.value && searchInput.value) {
    mirror.value.style.transform = `translateX(${-searchInput.value.scrollLeft}px)`
  }
}

/** @param {string} text */
function setQuery(text) {
  query.value = text
  search()
  nextTick(followField)
}

function search() {
  marked.value = ''
  if (!searching.value) return
  if (query.value.trim() === '') {
    results.value = null
    chips.value = []
    return
  }
  disk.searchFor(query.value, isRegex.value, chips.value.join('\n'), hidden.value)
}

function takeExample(text) {
  cover.value = ''
  setQuery(text)
  focusSearch()
}

/** The walk has gone on, or the filter is through. */
function onSearchNews() {
  if (!searching.value) return
  news.value++
  if (query.value.trim() === '') return

  const answer = JSON.parse(disk.searchResult())
  // an answer to what was typed before
  if (answer.query !== query.value) return
  answer.groups = answer.groups.map(group => ({ ...group, entries: withPaths(group.path, group.entries) }))
  results.value = answer
}

const suggestions = computed(() => {
  // counted anew as the walk goes on
  return news.value >= 0 && way.value === 'tags' ? JSON.parse(disk.suggestTags(query.value)) : []
})

const tagGroups = computed(() => {
  if (news.value < 0 || cover.value !== 'tags') return []

  const all = JSON.parse(disk.allTags(query.value))
  const groups = [
    ...all.groups.map(group => ({ key: `group-${group.title}`, title: group.title || t('SKUI.Files.Tags'), tags: group.tags })),
    { key: 'codes', title: t('SKUI.Files.Codes'), tags: all.codes },
    { key: 'years', title: t('SKUI.Files.Years'), tags: all.years },
    { key: 'others', title: all.hasList ? t('SKUI.Files.Not in the tag list') : t('SKUI.Files.Tags'), tags: all.others },
  ]
  return [{ key: 'chosen', title: t('SKUI.Files.Chosen'), tags: all.chosen }, ...groups].filter(group => group.tags.length > 0)
})

const filterGroups = computed(() => {
  if (!results.value) return []

  const chosenKind = chips.value.find(chip => chip.startsWith('k:')) ?? ''
  const kinds = new Map(results.value.kinds)
  if (chosenKind && !kinds.has(chosenKind.slice(2))) kinds.set(chosenKind.slice(2), 0)

  const tint = 'var(--skui-file-kinds)'
  const groups = []

  if (kinds.size > 0) {
    groups.push({
      key: 'kind',
      title: t('SKUI.Files.Kind'),
      icon: ['fas', 'shapes'],
      tint,
      multi: false,
      defaultValue: '',
      value: chosenKind,
      fixed: true,
      options: [
        { value: '', label: t('SKUI.Files.All kinds'), count: [...kinds.values()].reduce((sum, count) => sum + count, 0) },
        ...[...kinds].map(([kind, count]) => ({
          value: `k:${kind}`, label: t(`SKUI.Files.Kinds.${kind}`), icon: KINDS[kind].icon, tint: KINDS[kind].tint, count
        }))
      ]
    })
  }

  const counted = (key, title, icon, color, found, belongs) => {
    const counts = new Map(found.map(([tag, count]) => [`t:${tag}`, count]))
    const on = chips.value.filter(chip => chip.startsWith('t:') ? belongs(chip.slice(2)) : chip === 'u' && key === 'tags')
    // one that is on is always there, or it could not be switched off
    on.forEach(chip => { if (chip !== 'u' && !counts.has(chip)) counts.set(chip, 0) })
    const options = [...counts].map(([value, count]) => ({
      value, label: value.slice(2), count, help: t('SKUI.Files.Tag filter help', { tag: value.slice(2) })
    }))
    if (key === 'tags' && (results.value.untagged > 0 || on.includes('u'))) {
      options.unshift({ value: 'u', label: t('SKUI.Files.Untagged'), count: results.value.untagged, help: t('SKUI.Files.Untagged help') })
    }
    // found ones stand by how often they are used, which is not to be rearranged
    if (options.length > 0) groups.push({ key, title, icon, tint: color, multi: true, value: on, fixed: true, options })
  }
  const isCode = tag => tag.startsWith('[')
  const isYear = tag => tag.startsWith('(')
  counted('codes', t('SKUI.Files.Codes'), ['fas', 'bookmark'], 'var(--skui-file-codes)', results.value.codes, isCode)
  counted('years', t('SKUI.Files.Years'), ['fas', 'calendar-days'], 'var(--skui-file-years)', results.value.years, isYear)
  counted('tags', t('SKUI.Files.Tags'), ['fas', 'tag'], 'var(--skui-file-tags)', results.value.tags, tag => !isCode(tag) && !isYear(tag))
  return groups
})

const filtersOpen = ref(false)

/**
 * The filters are open on the folded or half-open screen: the head, the path and the storage bar
 * step aside, so that the list keeps its room (白い熊, 2026-12-31).
 */
const filtering = computed(() => {
  return filtersOpen.value && showsResults.value && filterGroups.value.length > 0 && cover.value === '' && tall.value < 1100
})

/** @param {string} key @param {string | string[]} value */
function setFilter(key, value) {
  const groupOf = (chip) => {
    if (chip.startsWith('k:')) return 'kind'
    if (chip.startsWith('t:[')) return 'codes'
    return chip.startsWith('t:(') ? 'years' : 'tags'
  }
  chips.value = chips.value.filter(chip => groupOf(chip) !== key).concat(value).filter(Boolean)
  search()
}

// ---- how to search -----------------------------------------------------------------------------

const coverTitle = computed(() => {
  if (cover.value === 'tags') return t('SKUI.Files.Choose tags')
  return {
    name: t('SKUI.Files.Search by name'),
    tags: t('SKUI.Files.Search by tags'),
    regex: t('SKUI.Files.Search by regular expression')
  }[way.value]
})

// The signs and examples are the same in every language, and stay out of the messages: “|”, “{”
// and “@” mean something to the message format.
const help = computed(() => {
  const says = key => t(`SKUI.Files.Help.${key}`)

  if (way.value === 'regex') {
    return {
      lines: [says('Regex')],
      signs: [
        { sign: '.   .*', says: says('Any') },
        { sign: '^   $', says: says('Ends') },
        { sign: '[abc]   [0-9]   \\d', says: says('Set') },
        { sign: '*   +   ?   {4}', says: says('Times') },
        { sign: 'a|b   ( )', says: says('Either sign') },
        { sign: '\\.   \\[   \\(', says: says('Itself') },
      ],
      examples: [
        { sign: '\\.pdf$', says: says('Regex pdf') },
        { sign: '^IMG_2026', says: says('Regex img') },
        { sign: '\\.(jpg|png)$', says: says('Regex pictures') },
        { sign: '\\[227\\]', says: says('Regex code') },
      ],
      notes: []
    }
  }

  if (way.value === 'tags') {
    return {
      lines: [says('Tags'), says('Form of a name')],
      signs: [],
      examples: [
        { sign: 'sumo -- 相撲', says: says('Tag and name') },
        { sign: '-- [227]', says: says('Tag code') },
        { sign: '-- 2019', says: says('Tag year') },
        { sign: '-- 相撲 歴史', says: says('Tag both') },
        { sign: '-- 相撲|歴史', says: says('Tag either') },
        { sign: '-- 相撲 -歴史', says: says('Tag without') },
        { sign: '--', says: says('Tag any') },
      ],
      notes: [says('Tag list'), says('No divider')]
    }
  }

  return {
    lines: [says('Name'), says('Name and tags'), says('Letters')],
    signs: [],
    examples: [],
    notes: []
  }
})

// ---- the list ----------------------------------------------------------------------------------

const scroller = useTemplateRef('scroller')
const box = reactive({ width: 0, height: 0 })

const isTiles = computed(() => look.value === 'tiles' || look.value === 'large')
/** on a narrow panel a compact line has room for the name and the size only */
const wide = computed(() => !narrow.value)

const columns = computed(() => {
  const least = { columns: 300, tiles: 104, large: 168 }[look.value]
  return least ? Math.max(1, Math.floor(box.width / dp.value / least)) : 1
})

const shown = computed(() => {
  return sortEntries((entries.value ?? []).filter(entry => hidden.value || !entry.name.startsWith('.')), order.value)
})

const blocks = computed(() => {
  // whole rows of the grid in every chunk
  const size = columns.value * Math.ceil((isTiles.value ? 24 : 48) / columns.value)
  const rowGuess = { compact: 19, tiles: 116, large: 170 }[look.value] ?? 41
  const cut = (list, key) => {
    const out = []
    for (let from = 0; from < list.length; from += size) {
      const part = list.slice(from, from + size)
      out.push({
        key: `${key}|${look.value}|${columns.value}|${from}`,
        entries: part,
        guess: Math.ceil(part.length / columns.value) * rowGuess * dp.value
      })
    }
    return out
  }

  if (!showsResults.value) return cut(shown.value, here.value)

  return results.value.groups.flatMap(group => [
    {
      key: `heading|${group.path}`,
      heading: `/ ${group.path.slice(here.value.length).split('/').filter(Boolean).join(' / ')}`,
      path: group.path,
      count: group.entries.length
    },
    ...cut(sortEntries(group.entries, order.value), group.path)
  ])
})

const number = value => new Intl.NumberFormat([locale.value, 'en']).format(value)

const listWords = computed(() => {
  if (showsResults.value) {
    const { found, listed, done } = results.value
    if (found > listed) return t('SKUI.Files.First results', { listed: number(listed), found: number(found) })
    return done ? t('SKUI.Files.Results') : t('SKUI.Files.Searching')
  }
  if (entries.value === null) return t('SKUI.Files.Reading')
  if (!readable.value) return ''
  const directories = shown.value.filter(entry => entry.dir).length
  return t('SKUI.Files.Directories and files', { directories: number(directories), files: number(shown.value.length - directories) })
})

const emptyWords = computed(() => {
  if (showsResults.value) {
    return results.value.done && results.value.found === 0 ? t('SKUI.Files.Nothing here fits') : ''
  }
  if (entries.value === null) return ''
  if (!readable.value) return t('SKUI.Files.Cannot be read')
  if (shown.value.length > 0) return ''
  return entries.value.length === 0 ? t('SKUI.Files.Nothing is here') : t('SKUI.Files.Nothing here fits')
})

function isTakable(entry) {
  return props.request.form === 'open' && (!props.request.endings || props.request.endings.includes(ending(entry.name)))
}

function tap(entry) {
  if (entry.dir) {
    go(entry.path)
  } else if (props.request.form === 'save') {
    // a file that is there lends its name
    name.value = entry.name
  } else {
    marked.value = entry.path
  }
}

// ---- the grip ----------------------------------------------------------------------------------

const grip = reactive({ size: 0, at: 0 })
const gripHeld = ref(false)
let gripFrom = 0

function followList() {
  const list = scroller.value
  if (!list) return

  const more = list.scrollHeight - list.clientHeight
  grip.size = more > 1 ? Math.min(72 * dp.value, list.clientHeight / 3) : 0
  // while it is held the grip follows the finger, and the list the grip
  if (!gripHeld.value) grip.at = more > 1 ? list.scrollTop / more * (list.clientHeight - grip.size) : 0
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
  const list = scroller.value
  const reach = Math.max(1, list.clientHeight - grip.size)
  grip.at = Math.min(reach, Math.max(0, event.clientY - gripFrom))
  list.scrollTop = grip.at / reach * (list.scrollHeight - list.clientHeight)
}

const boxObserver = new ResizeObserver(() => {
  const list = scroller.value
  if (!list) return
  box.width = list.clientWidth
  box.height = list.clientHeight
  followList()
})

watch(scroller, (list, before) => {
  if (before) boxObserver.unobserve(before)
  if (list) boxObserver.observe(list)
})

// a new list begins at its top; more results of the same search do not move it
watch([here, look, showsResults, query], () => nextTick(() => {
  if (scroller.value) scroller.value.scrollTop = 0
}))
watch(blocks, () => nextTick(() => requestAnimationFrame(followList)))

// ---- the operation -----------------------------------------------------------------------------

const title = computed(() => ({
  save: t('SKUI.Files.Save file'),
  directory: t('SKUI.Files.Choose directory'),
  open: t('SKUI.Files.Open file')
}[props.request.form]))

const formIcon = { save: ['fas', 'save'], directory: ['fas', 'folder'], open: ['fas', 'file'] }[props.request.form]

const doneLabel = computed(() => ({
  save: t('SKUI.Files.Save'),
  directory: t('SKUI.Files.Use this directory'),
  open: t('SKUI.Files.Open')
}[props.request.form]))

const ready = computed(() => {
  if (props.request.form === 'open') return marked.value !== ''
  if (props.request.form === 'directory') return readable.value
  return !['', '.', '..'].includes(name.value.trim())
})

function done() {
  if (props.request.form === 'save') {
    const wanted = `${here.value}/${cleanName(name.value)}`
    if (disk.exists(wanted)) {
      prompt.value = { kind: 'replace', path: wanted, text: t('SKUI.Files.Replace description', { name: cleanName(name.value) }) }
    } else {
      finish(wanted)
    }
  } else {
    finish(props.request.form === 'open' ? marked.value : here.value)
  }
}

/** @param {string} path */
function finish(path) {
  // a file found by the search may lie further down
  disk.keepDirectory(props.request.form === 'directory' ? path : path.slice(0, path.lastIndexOf('/')))
  props.request.finish(path)
}

// ---- the small questions: a new directory, a path, replacing a file ----------------------------

const prompt = ref(null)
const promptInput = useTemplateRef('promptInput')

const promptTitle = computed(() => ({
  directory: t('SKUI.Files.New directory'),
  path: t('SKUI.Files.Go to a path'),
  replace: t('SKUI.Files.Replace the file')
}[prompt.value.kind]))

const promptLabel = computed(() => ({
  directory: t('SKUI.Files.Create'),
  path: t('SKUI.Files.Go'),
  replace: t('SKUI.Files.Replace')
}[prompt.value.kind]))

function askNewDirectory() {
  prompt.value = { kind: 'directory', value: '', fault: '' }
  nextTick(() => promptInput.value.focus())
}

function askPath() {
  menu.value = ''
  prompt.value = { kind: 'path', value: here.value, fault: '' }
  nextTick(() => promptInput.value.focus())
}

function answerPrompt() {
  const asked = prompt.value

  if (asked.kind === 'replace') {
    prompt.value = null
    finish(asked.path)
  } else if (asked.kind === 'path') {
    const path = disk.typed(asked.value)
    if (path === '') {
      asked.fault = t('SKUI.Files.Nothing is at this path')
    } else {
      prompt.value = null
      go(path)
    }
  } else {
    const path = `${here.value}/${cleanName(asked.value)}`
    if (disk.exists(path)) {
      asked.fault = t('SKUI.Files.Already there', { name: cleanName(asked.value) })
    } else if (!disk.makeDirectory(path)) {
      asked.fault = t('SKUI.Files.Could not be made')
    } else {
      prompt.value = null
      go(path)
    }
  }
}

// ---- Back --------------------------------------------------------------------------------------

/** One step back: a question, the info, a menu, then the dialog itself. */
function back() {
  if (prompt.value) {
    prompt.value = null
  } else if (cover.value !== '') {
    cover.value = ''
  } else if (menu.value !== '') {
    menu.value = ''
  } else {
    props.request.finish(null)
    return
  }
  // MainActivity leaves the prompt mode on every Back; the dialog is still there
  android.enterPromptMode()
}

/** A dialog under this one listens to the same event, and must not close with it. */
function onExitPrompt(event) {
  event.stopImmediatePropagation()
  back()
}

/** @param {KeyboardEvent} event */
function onEscape(event) {
  if (event.key !== 'Escape' || event.isComposing) return
  event.preventDefault()
  event.stopImmediatePropagation()
  back()
}

onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('scroll', measure)
  window.addEventListener('file-dialog-search', onSearchNews)
  window.addEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.addEventListener('keydown', onEscape, { capture: true })
  if (scroller.value) boxObserver.observe(scroller.value)
  document.activeElement?.blur()
  android.enterPromptMode()
  read()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  window.visualViewport?.removeEventListener('resize', measure)
  window.visualViewport?.removeEventListener('scroll', measure)
  window.removeEventListener('file-dialog-search', onSearchNews)
  window.removeEventListener('exit-prompt', onExitPrompt, { capture: true })
  window.removeEventListener('keydown', onEscape, { capture: true })
  boxObserver.disconnect()
  clearTimeout(pathTimer)
  disk.searchClose()

  // Back belongs to the dialog this one was opened from, where there is one
  if (store.getters.isAnyPromptOpen) {
    android.enterPromptMode()
  } else {
    android.exitPromptMode()
  }
})
</script>

<style src="./SkuiFileDialog.scss" lang="scss" />
