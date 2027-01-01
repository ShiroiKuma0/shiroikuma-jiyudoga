<!-- the icon of an installed app in the long list: fetched when its row comes near the screen -->
<template>
  <span
    ref="box"
    class="skshIcon"
  >
    <img
      v-if="source"
      class="skshIconBase"
      :src="source"
      alt=""
    >
  </span>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { awaitAsyncResult } from '../../helpers/android/jsinterface'
import { share } from '../../helpers/android/shareDialog'

const props = defineProps({
  app: {
    type: String,
    required: true
  }
})

const box = useTemplateRef('box')
const source = ref('')
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(async (seen) => {
    if (!seen.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    source.value = await awaitAsyncResult(share().loadIcon(props.app)).catch(() => '')
  }, { rootMargin: '200px' })
  observer.observe(box.value)
})

onBeforeUnmount(() => observer.disconnect())
</script>
