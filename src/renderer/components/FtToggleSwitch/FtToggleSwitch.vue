<template>
  <div
    class="switch-ctn"
    :data-settings-search-label="label"
    :class="{
      compact,
      disabled: disabled,
      containsTooltip: tooltip.length > 0
    }"
  >
    <input
      :id="id"
      v-model="currentValue"
      type="checkbox"
      name="set-name"
      class="switch-input"
      :checked="currentValue"
      :disabled="disabled"
      @change="change"
    >
    <label
      :for="id"
      class="switch-label"
    >
      <span class="switch-label-text">
        <FontAwesomeIcon
          v-if="skuiRowIcon"
          :icon="skuiRowIcon.icon"
          class="skuiUpstreamRowIcon"
          :class="skuiRowIcon.role"
        />
        {{ label }}
      </span>
      <FtTooltip
        v-if="tooltip !== ''"
        class="selectTooltip"
        :position="tooltipPosition"
        :tooltip="tooltip"
      />
    </label>
  </div>
</template>

<script setup>
import { ref, useId, watch } from 'vue'

import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

import FtTooltip from '../FtTooltip/FtTooltip.vue'
import { useSkuiRowIcon } from '../../helpers/skuiRowIcons'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  defaultValue: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  tooltip: {
    type: String,
    default: ''
  },
  tooltipPosition: {
    type: String,
    default: 'bottom-left'
  },
})

// shiroikuma: the row's icon inside a settings section, by its label (helpers/skuiRowIcons.js)
const skuiRowIcon = useSkuiRowIcon(() => props.label)

const emit = defineEmits(['change'])

const id = useId()

const currentValue = ref(props.defaultValue)

watch(() => props.defaultValue, (value) => {
  currentValue.value = value
})

function change() {
  emit('change', currentValue.value)
}
</script>

<style scoped lang="scss" src="./FtToggleSwitch.scss" />
