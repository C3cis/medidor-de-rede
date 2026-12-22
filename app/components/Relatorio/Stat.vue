<script setup lang="ts">
  defineProps({
    label: { type: String, required: true },
    value: { type: String, required: true },
    unit: { type: String, default: '' },
    sub: { type: String, default: '' },
  })
</script>

<template>
  <UiCard class="flex flex-col gap-1.5 p-5">
    <span class="text-xs text-muted">{{ label }}</span>
    <span class="text-3xl leading-none font-semibold text-ink">
      {{ value }}<span v-if="unit" class="ml-1 text-sm font-normal text-muted">{{ unit }}</span>
    </span>
    <span v-if="sub" class="text-xs text-soft">{{ sub }}</span>
  </UiCard>
</template>
