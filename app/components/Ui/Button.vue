<script setup lang="ts">
  defineProps({
    variant: { type: String as PropType<'primary' | 'secondary'>, default: 'primary' },
    disabled: { type: Boolean, default: false },
  })
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :class="[
      'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-download-soft disabled:cursor-not-allowed disabled:opacity-50',
      variant === 'primary'
        ? 'bg-download font-bold text-page hover:bg-download-soft'
        : 'border border-line-strong font-medium text-ink hover:bg-raised',
    ]">
    <slot />
  </button>
</template>
