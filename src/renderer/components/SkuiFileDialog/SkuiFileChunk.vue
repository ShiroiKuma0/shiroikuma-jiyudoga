<!--
  A stretch of a long list: drawn only while it is near the screen, its height kept while it is
  not. A directory of thousands of files stays as quick as one of ten.
-->
<template>
  <div
    ref="root"
    :style="near ? null : { blockSize: `${height}px` }"
  >
    <slot v-if="near" />
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const props = defineProps({
  /** drawn at once, without waiting to be seen: the first ones of a list */
  first: {
    type: Boolean,
    default: false
  },
  /** the height before it was ever drawn, in px */
  guess: {
    type: Number,
    required: true
  }
})

const root = useTemplateRef('root')
const near = ref(props.first)
const height = ref(props.guess)

let observer = null

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (near.value && !entry.isIntersecting && entry.boundingClientRect.height > 0) {
      height.value = entry.boundingClientRect.height
    }
    near.value = entry.isIntersecting
  }, { root: root.value.closest('.skfdScroll'), rootMargin: '400px 0px' })
  observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
