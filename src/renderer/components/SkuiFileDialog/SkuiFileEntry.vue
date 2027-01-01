<!-- One entry of the file dialog's list, in one of its five looks. -->
<template>
  <button
    class="skfdEntry"
    :class="[`skfdEntry-${shape}`, { skfdBack: !bright, skfdLarge: look === 'large' }]"
    type="button"
    :disabled="!takable"
    :aria-pressed="marked"
    @click="$emit('tap')"
  >
    <span
      class="skfdMark"
      :class="{ skfdMarked: marked }"
    >
      <span
        v-if="shape === 'tile'"
        class="skfdPicture"
      >
        <img
          v-if="picture"
          :src="picture"
          alt=""
        >
        <FontAwesomeIcon
          v-else
          :icon="icon"
          class="skfdIcon"
          :class="{ skfdDirectoryIcon: entry.dir }"
        />
      </span>
      <FontAwesomeIcon
        v-else
        :icon="icon"
        class="skfdIcon"
        :class="{ skfdDirectoryIcon: entry.dir }"
      />
      <template v-if="shape === 'line'">
        <span class="skfdName skfdCut"><span class="skfdCutHead">{{ entry.name.slice(0, -TAIL) }}</span><span class="skfdCutTail">{{ entry.name.slice(-TAIL) }}</span></span>
        <span
          v-if="beside"
          class="skfdFacts"
        >{{ beside }}</span>
      </template>
      <span
        v-else-if="shape === 'row'"
        class="skfdText"
      >
        <span class="skfdName">{{ entry.name }}</span>
        <span class="skfdFacts">{{ entry.dir ? stamp : `${stamp} · ${size}` }}</span>
      </span>
      <template v-else>
        <span class="skfdName">{{ entry.name }}</span>
        <span
          v-if="look === 'large'"
          class="skfdFacts"
        >{{ entry.dir ? stamp : size }}</span>
      </template>
    </span>
  </button>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { fileIcon, fileSize, fileStamp, pictureOf } from './fileList'

const props = defineProps({
  /** @type {import('vue').PropType<import('./fileList').FileEntry>} */
  entry: {
    type: Object,
    required: true
  },
  look: {
    type: String,
    required: true
  },
  /** room for date and size on a compact line */
  wide: {
    type: Boolean,
    default: false
  },
  /** in full colour; otherwise it stands back */
  bright: {
    type: Boolean,
    default: true
  },
  takable: {
    type: Boolean,
    default: true
  },
  marked: {
    type: Boolean,
    default: false
  }
})

defineEmits(['tap'])

/** the end of a long name that a compact line keeps, so that it is cut in its middle */
const TAIL = 12

const shape = computed(() => {
  if (props.look === 'compact') return 'line'
  return props.look === 'tiles' || props.look === 'large' ? 'tile' : 'row'
})

const icon = computed(() => fileIcon(props.entry))
const stamp = computed(() => fileStamp(props.entry.time))
const size = computed(() => fileSize(props.entry.size))

const beside = computed(() => {
  if (props.wide) return props.entry.dir ? stamp.value : `${stamp.value} · ${size.value}`
  return props.entry.dir ? '' : size.value
})

const picture = ref('')
let gone = false

watch([() => props.entry, shape], async () => {
  picture.value = ''
  if (shape.value !== 'tile') return

  const entry = props.entry
  const made = await pictureOf(entry)
  if (!gone && entry === props.entry) picture.value = made
}, { immediate: true })

onBeforeUnmount(() => { gone = true })
</script>
