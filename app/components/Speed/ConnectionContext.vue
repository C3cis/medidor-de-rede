<script setup lang="ts">
  const props = defineProps({
    context: { type: Object as PropType<ConnectionContext | null>, default: null },
  })

  const chips = computed(() => {
    const c = props.context

    return [
      {
        key: 'Conexão',
        value: c ? linkLabel[c.link] : '—',
        tip: 'Detectado pelo navegador. Só navegadores Chromium informam cabo ou Wi-Fi.',
      },
      {
        key: 'Rede',
        value: c ? networkLabel[c.network] : '—',
        tip: 'Interna quando seu IP é de uma faixa do CBPF.',
      },
      {
        key: 'Provedor',
        value: c?.provider ? [c.provider, c.city].filter(Boolean).join(' · ') : '—',
        tip: 'Estimado pelo DNS reverso do seu IP.',
      },
      { key: 'IP', value: c?.ip ?? '—', tip: 'IP que chegou ao servidor do CBPF.', mono: true },
    ]
  })
</script>

<template>
  <ul class="flex flex-wrap gap-2" aria-label="Contexto da conexão">
    <li v-for="chip in chips" :key="chip.key">
      <UiTooltip :text="chip.tip">
        <button
          type="button"
          class="flex min-h-9 items-center gap-2 rounded-full border border-line bg-raised px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-download">
          <span class="text-muted">{{ chip.key }}</span>
          <span :class="['font-medium text-ink', chip.mono && 'font-mono']">{{ chip.value }}</span>
        </button>
      </UiTooltip>
    </li>
  </ul>
</template>
