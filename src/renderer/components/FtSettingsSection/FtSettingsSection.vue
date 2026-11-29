<template>
  <div
    class="settingsSection"
  >
    <div class="sectionBody">
      <h3 class="sectionTitle">
        {{ title }}
      </h3>
      <slot />
    </div>
  </div>
</template>

<script setup>
import { provideSkuiSettingsRows } from '../../helpers/skuiRowIcons'

// shiroikuma: every row widget inside a settings section shows a role-coloured icon
provideSkuiSettingsRows()

defineProps({
  title: {
    type: String,
    required: true
  }
})
</script>

<style scoped src="./FtSettingsSection.scss" lang="scss" />
