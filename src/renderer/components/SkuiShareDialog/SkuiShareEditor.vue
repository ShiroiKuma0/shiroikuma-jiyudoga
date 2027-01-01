<!--
  The editor of a pill of the share dialog (black-yellow-theme, "The editor of a share pill"):
  everything open, nothing behind a further tap. Nothing is written before Save. It opens by
  itself on a direct target that is not saved yet when its app says the destination is protected.
-->
<template>
  <div
    class="skshPanel skshEditor"
    role="dialog"
    aria-modal="true"
    :aria-label="t('SKUI.Share.Edit title')"
  >
    <div class="skshTitle">
      <FontAwesomeIcon :icon="['fas', 'pen']" />
      {{ t('SKUI.Share.Edit title') }}
    </div>
    <div class="skshForm">
      <p
        v-if="guarded"
        class="skshCaution"
      >
        <FontAwesomeIcon :icon="['fas', 'lock']" />
        {{ t('SKUI.Share.Protected') }}
      </p>
      <SkuiSharePill
        class="skshPreview"
        tag="div"
        :pill="pill"
        :edit="edit"
        thick
      />

      <template v-if="pill.link">
        <span class="skshCaption">{{ t('SKUI.Share.Send to') }}</span>
        <button
          type="button"
          class="skfdPill skshSendTo"
          @click="chooseDestination"
        >
          <SkuiShareIcon :pill="{ ...pill, link: null }" />
          <span class="skshName">{{ pill.link.name || pill.name }}</span>
          <FontAwesomeIcon
            :icon="['fas', 'chevron-right']"
            class="skshOpens"
          />
        </button>
      </template>

      <label class="skshNameField">
        <span class="skshCaption">{{ t('SKUI.Share.Name') }}</span>
        <input
          v-model="name"
          type="text"
          enterkeyhint="done"
          :placeholder="pill.name"
          @keydown.enter="$event.target.blur()"
        >
      </label>

      <span class="skshCaption">{{ t('SKUI.Share.Icon') }}</span>
      <div class="skshIcons">
        <button
          v-for="key in ['', ...Object.keys(GLYPHS)]"
          :key="key"
          type="button"
          class="skshIconChoice"
          :class="{ skshChosen: icon === key && image === '' }"
          :aria-pressed="icon === key && image === ''"
          :aria-label="key === '' ? t('SKUI.Share.Own icon') : key"
          @click="takeGlyph(key)"
        >
          <FontAwesomeIcon
            v-if="key !== ''"
            :icon="GLYPHS[key]"
            :style="{ color: color || undefined }"
          />
          <SkuiShareIcon
            v-else
            :pill="pill.link?.picture ? { ...pill, appIcon: '' } : pill"
          />
        </button>
      </div>

      <div class="skshImagePills">
        <button
          v-for="source in SOURCES"
          :key="source.from"
          type="button"
          class="skfdPill skshImagePill"
          :class="{ skfdMain: image !== '' && from === source.from }"
          @click="source.open"
        >
          <img
            v-if="image !== '' && from === source.from"
            class="skshImage"
            :src="image"
            alt=""
          >
          <FontAwesomeIcon
            v-else
            :icon="['fas', source.icon]"
            class="skfdIcon"
            :class="`skuiRole-${source.role}`"
          />
          {{ source.from === 'app' ? t('SKUI.Share.App icon…') : t('SKUI.Share.Picture…') }}
          <FontAwesomeIcon
            :icon="['fas', 'chevron-right']"
            class="skshOpens"
          />
        </button>
      </div>

      <span class="skshCaption">{{ t('SKUI.Share.Colour') }}</span>
      <div
        ref="colours"
        class="skshColours"
      >
        <button
          type="button"
          class="skshOwnColours"
          :class="{ skshChosen: color === '' }"
          :aria-pressed="color === ''"
          @click="color = ''"
        >
          <span
            class="skshSwatch"
            :class="icon === '' || image !== '' ? 'skshSwatchMany' : 'skshSwatchOwn'"
          />
          {{ t('SKUI.Share.Own colours') }}
        </button>
        <button
          v-for="value in SWATCHES"
          :key="value"
          type="button"
          class="skshSwatchButton"
          :class="{ skshChosen: color === value }"
          :aria-pressed="color === value"
          :aria-label="value"
          @click="color = value"
        >
          <span
            class="skshSwatch"
            :style="{ backgroundColor: value }"
          />
        </button>
        <button
          type="button"
          class="skshSwatchButton"
          :class="{ skshChosen: otherColour }"
          :aria-label="t('SKUI.Share.Other colour')"
          @click="layer = 'colour'"
        >
          <span
            class="skshSwatch"
            :style="{ backgroundColor: otherColour ? color : undefined }"
          >{{ ANY_COLOUR }}</span>
        </button>
      </div>
      <label
        class="skshSwitchRow"
        :class="{ skshDimmed: color === '' }"
      >
        <input
          v-model="frame"
          type="checkbox"
          class="skshSwitch"
          :disabled="color === ''"
        >
        {{ t('SKUI.Share.Colour the frame too') }}
      </label>
      <label
        class="skshSwitchRow"
        :class="{ skshDimmed: color === '' }"
      >
        <input
          v-model="text"
          type="checkbox"
          class="skshSwitch"
          :disabled="color === ''"
        >
        {{ t('SKUI.Share.Colour the text too') }}
      </label>
    </div>

    <div class="skshFoot">
      <button
        v-if="edit"
        type="button"
        class="skfdPill skshFootPill"
        @click="reset"
      >
        {{ t('SKUI.Share.Reset') }}
      </button>
      <span class="skshFootEnd">
        <button
          type="button"
          class="skfdPill skshFootPill"
          @click="emit('close')"
        >
          {{ t('Cancel') }}
        </button>
        <button
          type="button"
          class="skfdPill skshFootPill skfdMain"
          @click="save"
        >
          {{ fresh ? t('SKUI.Share.Add') : t('SKUI.Share.Save') }}
        </button>
      </span>
    </div>
  </div>
  <div
    v-if="layer !== ''"
    class="skshShade"
  >
    <SkuiShareApps
      v-if="layer === 'app'"
      @close="layer = ''"
      @take="png => takeImage('app', png)"
    />
    <SkuiShareColour
      v-else
      :start="color"
      :pill="pill"
      :edit="{ icon, image, frame, text, name: name.trim() || pill.name }"
      @close="layer = ''"
      @take="takeColour"
    />
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import SkuiShareApps from './SkuiShareApps.vue'
import SkuiShareColour from './SkuiShareColour.vue'
import SkuiShareIcon from './SkuiShareIcon.vue'
import SkuiSharePill from './SkuiSharePill.vue'

import { askOpenFile } from '../../helpers/android/fileDialog'
import { awaitAsyncResult } from '../../helpers/android/jsinterface'
import { share } from '../../helpers/android/shareDialog'
import { showToast } from '../../helpers/utils'
import { GLYPHS, SWATCHES, cleanEdit, linkKey, withEdit, withLink } from '../../helpers/skuiShare'

const props = defineProps({
  /** the pill as it is by itself */
  start: {
    type: Object,
    required: true
  },
  /** @type {import('vue').PropType<import('../../helpers/skuiShare').ShareState>} */
  state: {
    type: Object,
    required: true
  },
  /** a direct target that is not in the dialog yet */
  fresh: {
    type: Boolean,
    default: false
  },
  /** its app says that it is a protected contact */
  protectedContact: {
    type: Boolean,
    default: false
  },
  /** asks the app of a link for a destination: `(app, current) => Promise<{ link, guarded } | null>` */
  pick: {
    type: Function,
    required: true
  }
})

const emit = defineEmits(['close', 'save', 'taken'])

const { t } = useI18n()

const pill = shallowRef(props.start)
const guarded = ref(props.protectedContact)

const was = props.fresh ? null : props.state.edits[props.start.key]
const name = ref(was?.name ?? props.start.name)
const icon = ref(was?.icon ?? '')
const image = ref(was?.image ?? '')
const from = ref(was?.from ?? '')
const color = ref(was?.color ?? '')
const frame = ref(was?.frame ?? false)
const text = ref(was?.text ?? false)

/** what differs from the pill by itself; null for nothing */
const edit = computed(() => {
  const own = name.value.trim()
  return cleanEdit({
    name: own === pill.value.name ? '' : own,
    icon: icon.value,
    image: image.value,
    from: from.value,
    color: color.value,
    frame: frame.value,
    text: text.value
  })
})

/** what Android can draw as a picture */
const PICTURES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'heic', 'heif', 'avif']

const SOURCES = [
  { from: 'app', icon: 'mobile-screen', role: 'connect', open: () => { layer.value = 'app' } },
  { from: 'picture', icon: 'image', role: 'contact', open: choosePicture },
]

/** @param {string} value */
function takeColour(value) {
  layer.value = ''
  color.value = value
}

/** `app`, `picture`: where the icon came from when it is neither the pill's own nor a glyph */
function takeImage(source, png) {
  layer.value = ''
  image.value = png
  from.value = source
}

/** @param {string} key a glyph, or "" for the pill's own icon */
function takeGlyph(key) {
  icon.value = key
  image.value = ''
}

async function choosePicture() {
  const file = await askOpenFile(t('SKUI.Files.Purposes.Share picture'), PICTURES, ['image/*'])
  if (!file) return
  try {
    takeImage('picture', await awaitAsyncResult(share().square(file.uri)))
  } catch {
    showToast(t('SKUI.Share.Picture unreadable'))
  }
}

/** the sign on the last swatch */
const ANY_COLOUR = '…'
const otherColour = computed(() => color.value !== '' && !SWATCHES.includes(color.value))

/** the list of apps or the colour picker, over the editor */
const layer = ref('')

/** One step back inside the editor. @returns {boolean} false when it is the editor that closes */
function stepBack() {
  if (layer.value === '') return false
  layer.value = ''
  return true
}
defineExpose({ stepBack })

// the chosen one may stand further along the line
const colours = useTemplateRef('colours')
onMounted(() => {
  colours.value.querySelector('.skshChosen')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
})

// ---- the foot ----------------------------------------------------------------------------------

/** How the pill is by itself; its place in the order stays. */
function reset() {
  name.value = pill.value.name
  icon.value = ''
  color.value = ''
  frame.value = false
  text.value = false
  image.value = ''
}

async function chooseDestination() {
  const picked = await props.pick(pill.value.link.app, pill.value.link.destination)
  if (!picked) return

  const key = linkKey(picked.link)
  if (key !== props.start.key && props.state.links.some(link => linkKey(link) === key)) {
    emit('taken')
    return
  }
  // a name of one's own stays, the name of the old destination does not
  const keepsName = !!edit.value?.name
  pill.value = { ...pill.value, key, name: picked.link.name, link: picked.link }
  if (!keepsName) name.value = picked.link.name
  guarded.value = picked.guarded
}

function save() {
  const { key, link } = pill.value
  const state = link
    ? withLink(props.state, props.fresh ? null : props.start.key, link, edit.value)
    : withEdit(props.state, key, edit.value)
  if (state) {
    emit('save', state)
  } else {
    emit('taken')
  }
}
</script>
