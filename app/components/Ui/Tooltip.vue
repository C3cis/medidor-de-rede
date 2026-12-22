<script setup lang="ts">
  defineProps({
    text: { type: String, required: true },
  })
</script>

<template>
  <TooltipRoot>
    <TooltipTrigger as-child>
      <slot />
    </TooltipTrigger>
    <TooltipPortal>
      <TooltipContent
        :side-offset="6"
        class="z-50 max-w-72 rounded-lg border border-line bg-raised px-3 py-2 text-xs text-soft shadow-lg">
        {{ text }}
        <TooltipArrow class="fill-raised" />
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>
