<script setup lang="ts">
  const props = defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const grade = computed(() => loadedGrade(props.result))
  const linhas = computed(() => {
    const { latencyMs: l, jitterMs: j } = props.result
    const maximo = Math.max(l.idle, l.download, l.upload, 1)

    return [
      {
        label: 'Rede ociosa',
        ms: l.idle,
        jitter: j.idle,
        pct: (l.idle / maximo) * 100,
        cls: 'bg-good',
      },
      {
        label: 'Durante o download',
        ms: l.download,
        jitter: j.download,
        pct: (l.download / maximo) * 100,
        cls: 'bg-download',
      },
      {
        label: 'Durante o upload',
        ms: l.upload,
        jitter: j.upload,
        pct: (l.upload / maximo) * 100,
        cls: 'bg-upload',
      },
    ]
  })
</script>

<template>
  <SpeedSectionTitle
    title="Latência sob carga"
    subtitle="Quanto a latência sobe quando a rede está ocupada (bufferbloat)." />
  <div class="flex flex-wrap items-center gap-6">
    <div
      class="grid size-24 place-items-center rounded-2xl text-5xl font-semibold"
      :class="
        grade === 'A' || grade === 'B' ? 'bg-good-bg text-good-soft' : 'bg-warn-bg text-warn'
      ">
      {{ grade }}
    </div>
    <p class="max-w-md text-sm text-soft">
      Nota A: sobe menos de 5 ms. B: até 30 ms. C: até 60 ms. D: até 200 ms. F: acima disso. Notas
      altas mantêm chamadas e acesso remoto fluidos mesmo com downloads rodando.
    </p>
  </div>
  <ul class="mt-6 flex flex-col gap-4">
    <li v-for="l in linhas" :key="l.label" class="flex flex-col gap-1.5">
      <div class="flex justify-between text-sm">
        <span class="text-soft">{{ l.label }}</span>
        <span class="font-mono text-ink"
          >{{ fmtNumber(l.ms) }} ms · jitter {{ fmtNumber(l.jitter) }} ms</span
        >
      </div>
      <div class="h-2 rounded-full bg-track">
        <div class="h-2 rounded-full" :class="l.cls" :style="{ width: `${Math.max(l.pct, 2)}%` }" />
      </div>
    </li>
  </ul>
</template>
