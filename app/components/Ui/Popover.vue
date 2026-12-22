<script setup lang="ts">
  const aberto = defineModel<boolean>('open', { default: false })
</script>

<template>
  <PopoverRoot v-model:open="aberto">
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        :side-offset="8"
        align="start"
        class="z-50 rounded-xl border border-line bg-raised p-2 shadow-lg outline-none">
        <slot />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
