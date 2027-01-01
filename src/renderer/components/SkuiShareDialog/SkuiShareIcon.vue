<template>
  <span
    class="skshIcon"
    :class="{ skshWithApp: badge }"
  >
    <FontAwesomeIcon
      v-if="glyph"
      :icon="glyph"
      class="skshIconBase"
      :style="{ color: edit?.color }"
    />
    <img
      v-else
      class="skshIconBase"
      :src="edit?.image || pill.link?.picture || pill.appIcon"
      alt=""
    >
    <!-- where the item goes, whenever the pill does not show the app's own icon -->
    <span
      v-if="badge"
      class="skshBadge"
    >
      <img
        :src="pill.appIcon"
        alt=""
      >
    </span>
  </span>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { computed } from 'vue'

import { GLYPHS } from '../../helpers/skuiShare'

const props = defineProps({
  /** `{ key, name, appIcon, link? }`: the pill as it is by itself */
  pill: {
    type: Object,
    required: true
  },
  /** what was changed on it */
  edit: {
    type: Object,
    default: null
  }
})

const glyph = computed(() => {
  if (props.edit?.icon) return GLYPHS[props.edit.icon]
  return props.edit?.image || props.pill.link?.picture || props.pill.appIcon ? null : ['fas', 'share-alt']
})

const badge = computed(() => props.pill.appIcon !== '' && !!(props.edit?.icon || props.edit?.image || props.pill.link?.picture))
</script>
