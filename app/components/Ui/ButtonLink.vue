<script setup lang="ts">
  defineProps({
    to: { type: String, required: true },
    icon: { type: String, default: '' },
    external: { type: Boolean, default: false },
  })
</script>

<template>
  <NuxtLink
    :to="to"
    :external="external"
    class="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium text-ink outline-none hover:bg-raised focus-visible:ring-2 focus-visible:ring-download-soft">
    <Icon v-if="icon" :name="icon" class="size-4" aria-hidden="true" />
    <slot />
  </NuxtLink>
</template>
