<!--
  One fold of the watch page's side column (白い熊, 2026-12-27): the settled section heading
  of the UI page — icon in its section colour at the left, bold accent title underlined to the
  text, › folded / ⌄ open at the right. A tap folds or unfolds; the state is a setting, so
  the column looks the same on the next video.
-->
<template>
  <section
    class="skuiWatchFold"
    :class="{ skuiWatchFoldOpen: open }"
  >
    <button
      class="skuiWatchFoldHeader"
      type="button"
      :aria-expanded="open"
      @click="emit('toggle')"
    >
      <FontAwesomeIcon
        :icon="['fas', icon]"
        class="skuiWatchFoldIcon"
      />
      <h3 class="skuiWatchFoldTitle">
        {{ title }}
      </h3>
      <span
        class="skuiWatchFoldMark"
        :class="{ skuiWatchFoldMarkOpen: open }"
        aria-hidden="true"
      />
    </button>
    <div
      v-if="open"
      class="skuiWatchFoldBody"
    >
      <slot />
    </div>
  </section>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

defineProps({
  title: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  open: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['toggle'])
</script>

<style scoped>

.skuiWatchFoldHeader {
  display: flex;
  align-items: center;
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
  font: inherit;
  inline-size: 100%;
  padding: 0;
  text-align: start;
}

.skuiWatchFoldIcon {
  flex: 0 0 auto;
  color: var(--skui-section-words, var(--primary-color));
  font-size: max(1.25em, 18px);
  margin-inline: 0.6em 0.5em;
}

.skuiWatchFoldTitle {
  display: inline-block;
  border-block-end: 2px solid var(--primary-color);
  color: var(--primary-color);
  font-size: 1.2em;
  font-weight: 700;
  margin-block: 0.5em 0.35em;
  padding-block-end: 2px;
}

.skuiWatchFoldMark {
  color: var(--primary-color);
  font-size: 1.4em;
  line-height: 1;
  margin-inline: auto 0.6em;
}

.skuiWatchFoldMark::after {
  content: '›';
}

.skuiWatchFoldMarkOpen::after {
  content: '⌄';
}
</style>
