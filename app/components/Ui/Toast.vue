<script setup lang="ts">
  const { aberto, titulo, tipo } = useToast
</script>

<template>
  <ToastProvider swipe-direction="right" :duration="3000" label="Notificação">
    <ToastRoot
      v-model:open="aberto"
      class="flex items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 shadow-lg">
      <Icon
        :name="tipo === 'success' ? 'lucide:circle-check' : 'lucide:circle-alert'"
        :class="['size-5 shrink-0', tipo === 'success' ? 'text-good-soft' : 'text-bad']"
        aria-hidden="true" />
      <ToastTitle class="text-sm font-medium text-ink">{{ titulo }}</ToastTitle>
    </ToastRoot>
    <ToastViewport class="fixed right-6 bottom-6 z-60 flex flex-col gap-3 outline-none" />
  </ToastProvider>
</template>
