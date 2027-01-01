<!--
  "…" of the pill editor: any colour. The pill itself on top follows every movement; swatches,
  sliders and the hex field follow each other. Cancel changes nothing.
-->
<template>
  <div
    class="skshPanel skshPicker"
    role="dialog"
    aria-modal="true"
    :aria-label="t('SKUI.Share.Colour')"
  >
    <div class="skshTitle">
      <FontAwesomeIcon :icon="['fas', 'palette']" />
      {{ t('SKUI.Share.Colour') }}
    </div>
    <div class="skshForm">
      <SkuiSharePill
        class="skshPreview"
        tag="div"
        :pill="pill"
        :edit="{ ...edit, color: value }"
        thick
      />
      <div class="skshPickerSwatches">
        <button
          v-for="swatch in SWATCHES"
          :key="swatch"
          type="button"
          class="skshSwatchButton"
          :class="{ skshChosen: value === swatch }"
          :aria-pressed="value === swatch"
          :aria-label="swatch"
          @click="set(swatch)"
        >
          <span
            class="skshSwatch"
            :style="{ backgroundColor: swatch }"
          />
        </button>
      </div>
      <div class="skshMixer">
        <template
          v-for="(channel, index) in CHANNELS"
          :key="channel"
        >
          <span aria-hidden="true">{{ channel }}</span>
          <input
            type="range"
            min="0"
            max="255"
            :aria-label="channel"
            :value="channels[index]"
            @input="mix(index, Number($event.target.value))"
          >
          <span>{{ channels[index] }}</span>
        </template>
      </div>
      <label class="skshNameField">
        <span class="skshCaption">{{ t('SKUI.Share.Hex') }}</span>
        <input
          type="text"
          inputmode="text"
          maxlength="7"
          autocapitalize="characters"
          :value="hex"
          @input="typeHex($event.target.value)"
          @blur="hex = value.toUpperCase()"
          @keydown.enter="$event.target.blur()"
        >
      </label>
    </div>
    <div class="skshFoot">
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
          @click="emit('take', value)"
        >
          {{ t('SKUI.Share.Use colour') }}
        </button>
      </span>
    </div>
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import SkuiSharePill from './SkuiSharePill.vue'

import { SWATCHES } from '../../helpers/skuiShare'

const props = defineProps({
  start: {
    type: String,
    default: ''
  },
  pill: {
    type: Object,
    required: true
  },
  /** the pill's edits so far, with its two switches; the colour comes from here */
  edit: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'take'])

const { t } = useI18n()

const CHANNELS = ['R', 'G', 'B']

const value = ref(props.start || '#ffff00')
/** as it is typed, which is not always a colour */
const hex = ref(value.value.toUpperCase())

const channels = computed(() => [1, 3, 5].map(at => parseInt(value.value.slice(at, at + 2), 16)))

/** @param {string} color */
function set(color) {
  value.value = color
  hex.value = color.toUpperCase()
}

/** @param {number} index @param {number} level */
function mix(index, level) {
  set(`#${channels.value.with(index, level).map(channel => channel.toString(16).padStart(2, '0')).join('')}`)
}

/** @param {string} typed */
function typeHex(typed) {
  hex.value = typed
  const digits = typed.trim().replace(/^#/, '')
  if (/^[\da-f]{6}$/i.test(digits)) value.value = `#${digits.toLowerCase()}`
}
</script>
