<template>
  <component
    :is="tag"
    class="skshPill"
    :class="{ skshThick: thick }"
    :style="{ borderColor: edit?.frame ? edit.color : undefined }"
  >
    <SkuiShareIcon
      :pill="pill"
      :edit="edit"
    />
    <span
      class="skshName"
      :style="{ color: edit?.text ? edit.color : undefined }"
    >{{ edit?.name ?? pill.name }}</span>
  </component>
</template>

<script setup>
import SkuiShareIcon from './SkuiShareIcon.vue'

defineProps({
  tag: {
    type: String,
    default: 'button'
  },
  pill: {
    type: Object,
    required: true
  },
  edit: {
    type: Object,
    default: null
  },
  thick: {
    type: Boolean,
    default: false
  }
})
</script>
