<script setup lang="ts">
  const props = defineProps({
    result: { type: Object as PropType<SpeedResult | null>, default: null },
  })

  const minis = computed(() => {
    const r = props.result
    const m = r ? metricLevels(r) : null

    return [
      {
        label: 'Upload',
        value: r?.uploadMbps ?? 0,
        max: 100,
        unit: 'Mbps',
        color: 'stroke-upload',
        ticks: 4,
        warn: false,
        caption: r ? miniCaption('upload', r) : '—',
      },
      {
        label: 'Latência',
        value: r?.latencyMs.idle ?? 0,
        max: 200,
        unit: 'ms',
        color: levelStroke(m?.latency ?? 'boa'),
        ticks: 4,
        warn: m ? m.latency !== 'boa' : false,
        caption: r ? miniCaption('latency', r) : '—',
      },
      {
        label: 'Jitter',
        value: r?.jitterMs.idle ?? 0,
        max: 60,
        unit: 'ms',
        color: levelStroke(m?.jitter ?? 'boa'),
        ticks: 2,
        warn: m ? m.jitter !== 'boa' : false,
        caption: r ? miniCaption('jitter', r) : '—',
      },
      {
        label: 'Perda de pacotes',
        value: r?.lossPct ?? 0,
        max: 5,
        unit: '%',
        color: levelStroke(m?.loss ?? 'boa'),
        ticks: 2,
        warn: m ? m.loss !== 'boa' : false,
        caption: r ? miniCaption('loss', r) : '—',
        display: r && r.lossPct === null ? '—' : undefined,
      },
    ]
  })
</script>

<template>
  <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
    <UiCard
      v-for="g in minis"
      :key="g.label"
      class="flex flex-col items-center gap-1 px-4 pt-4 pb-3">
      <div class="flex w-full items-baseline justify-between text-sm">
        <span class="font-semibold text-ink">{{ g.label }}</span>
        <span class="font-mono text-xs whitespace-nowrap text-muted">0–{{ g.max }}</span>
      </div>
      <GaugeNeedle
        size="sm"
        :value="g.value"
        :max="g.max"
        :label="g.label"
        :unit="g.unit"
        :color="g.color"
        :major-ticks="g.ticks"
        :warn="g.warn"
        :display="g.display"
        class="max-w-full" />
      <span class="text-xs text-muted">{{ g.caption }}</span>
    </UiCard>
  </div>
</template>
