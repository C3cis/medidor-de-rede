<script setup lang="ts">
  const props = defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const series = computed(() => {
    const { download, upload } = props.result.samples
    const todos = [...download, ...upload]
    const maxMbps = Math.max(...todos.map((s) => s.mbps), 1)

    function caminho(samples: SpeedSample[]): string {
      if (samples.length === 0) return ''

      const maxT = Math.max(...samples.map((s) => s.t), 1)

      return samples
        .map(
          (s, i) =>
            `${i === 0 ? 'M' : 'L'}${((s.t / maxT) * 600).toFixed(1)},${(160 - (s.mbps / maxMbps) * 150).toFixed(1)}`,
        )
        .join(' ')
    }

    return [
      {
        label: 'Download',
        path: caminho(download),
        cls: 'stroke-download',
        est: stability(download),
      },
      { label: 'Upload', path: caminho(upload), cls: 'stroke-upload', est: stability(upload) },
    ]
  })
</script>

<template>
  <SpeedSectionTitle
    title="Estabilidade"
    subtitle="Velocidade medida a cada 200 ms durante o teste." />
  <svg
    viewBox="0 0 600 170"
    class="h-44 w-full"
    role="img"
    aria-label="Velocidade ao longo do teste">
    <line
      v-for="y in [10, 47.5, 85, 122.5, 160]"
      :key="y"
      x1="0"
      x2="600"
      :y1="y"
      :y2="y"
      class="stroke-track" />
    <path
      v-for="s in series"
      :key="s.label"
      :d="s.path"
      fill="none"
      stroke-width="2.5"
      stroke-linejoin="round"
      :class="s.cls" />
  </svg>
  <div class="mt-5 grid gap-4 sm:grid-cols-2">
    <div v-for="s in series" :key="s.label" class="rounded-xl border border-line bg-raised p-4">
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-ink">{{ s.label }}</span>
        <span class="text-sm" :class="s.est.label === 'Estável' ? 'text-good-soft' : 'text-warn'">
          {{ s.est.label }}
        </span>
      </div>
      <dl class="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <dt class="text-xs text-muted">Mínima</dt>
          <dd class="font-mono text-ink">{{ fmtNumber(s.est.min) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">Mediana</dt>
          <dd class="font-mono text-ink">{{ fmtNumber(s.est.median) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">Máxima</dt>
          <dd class="font-mono text-ink">{{ fmtNumber(s.est.max) }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>
