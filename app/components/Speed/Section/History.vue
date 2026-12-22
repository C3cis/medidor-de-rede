<script setup lang="ts">
  defineProps({
    entries: { type: Array as PropType<HistoryEntry[]>, default: () => [] },
    currentId: { type: String, default: '' },
  })

  const emit = defineEmits<(event: 'clear') => void>()
</script>

<template>
  <SpeedSectionTitle
    title="Histórico"
    subtitle="Seus últimos 20 testes, guardados só neste navegador." />
  <p v-if="entries.length === 0" class="text-sm text-muted">Nenhum teste salvo ainda.</p>
  <div v-else class="overflow-x-auto">
    <table class="w-full min-w-120 text-left text-sm">
      <thead class="text-xs text-muted">
        <tr>
          <th class="py-2 font-normal">Data</th>
          <th class="py-2 text-right font-normal">Download</th>
          <th class="py-2 text-right font-normal">Upload</th>
          <th class="py-2 text-right font-normal">Latência</th>
          <th class="py-2 text-right font-normal">Jitter</th>
          <th class="py-2 text-right font-normal">Qualidade</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-track">
        <tr v-for="e in entries" :key="e.id" :class="e.id === currentId && 'bg-raised'">
          <td class="py-2.5 text-soft">{{ fmtDateTime(e.startedAt) }}</td>
          <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(e.downloadMbps) }}</td>
          <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(e.uploadMbps) }}</td>
          <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(e.latencyMs) }}</td>
          <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(e.jitterMs) }}</td>
          <td class="py-2.5 text-right" :class="levelText[e.level]">{{ levelLabel[e.level] }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <UiLinkButton v-if="entries.length > 0" class="mt-4" @click="emit('clear')"
    >Apagar histórico</UiLinkButton
  >
</template>
