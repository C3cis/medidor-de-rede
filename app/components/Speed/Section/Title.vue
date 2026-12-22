<script setup lang="ts">
  defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
  })
</script>

<template>
  <div class="mb-5 flex flex-col gap-1">
    <h2 class="text-xl font-semibold text-ink">{{ title }}</h2>
    <p v-if="subtitle" class="text-sm text-muted">{{ subtitle }}</p>
  </div>
</template>
