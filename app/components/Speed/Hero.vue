<script setup lang="ts">
  const props = defineProps({
    result: { type: Object as PropType<SpeedResult | null>, default: null },
    live: { type: Number, default: 0 },
    phase: { type: String as PropType<SpeedPhase>, required: true },
    running: { type: Boolean, default: false },
    waitSeconds: { type: Number, default: 0 },
    error: { type: String, default: '' },
    vsAverage: { type: Number, default: undefined },
  })

  const emit = defineEmits<{
    (event: 'start' | 'copySummary' | 'copyLink'): void
    (event: 'schedule', minutes: number): void
  }>()

  const agendarAberto = ref(false)

  const gaugeLabel = computed(() => (props.phase === 'upload' ? 'Upload' : 'Download'))
  const gaugeColor = computed(() =>
    props.phase === 'upload' ? 'stroke-upload' : 'stroke-download',
  )
  const gaugeValue = computed(() =>
    props.running ? props.live : (props.result?.downloadMbps ?? 0),
  )
  const overall = computed(() => (props.result ? overallLevel(props.result) : null))

  const botao = computed(() => {
    if (props.running) return phaseLabel[props.phase]
    if (props.waitSeconds > 0) return `Aguarde ${props.waitSeconds} s`
    return props.result ? 'Testar novamente' : 'Iniciar teste'
  })

  function agendar(minutos: number): void {
    agendarAberto.value = false
    emit('schedule', minutos)
  }
</script>

<template>
  <UiCard class="flex flex-col items-center gap-8 p-6 md:flex-row md:gap-10 md:p-10">
    <GaugeNeedle
      :value="gaugeValue"
      :max="1000"
      :label="gaugeLabel"
      unit="Mbps"
      :color="gaugeColor"
      class="shrink-0" />

    <div class="flex w-full min-w-0 flex-col gap-5">
      <p class="sr-only" aria-live="polite">{{ phaseLabel[phase] }}</p>

      <template v-if="running">
        <span class="text-xs tracking-[0.14em] text-muted uppercase">Em andamento</span>
        <p class="text-[32px] leading-none font-semibold text-ink">{{ phaseLabel[phase] }}…</p>
        <p class="text-sm text-soft">
          Não feche a página. O teste leva cerca de 30 segundos e usa bastante banda.
        </p>
      </template>

      <template v-else-if="result && overall">
        <SpeedQualityStatus
          :level="overall.level"
          :alerts="overall.alerts"
          :vs-average="vsAverage" />
        <p class="max-w-xl text-[15px] leading-relaxed text-soft">{{ heroSubtext(result) }}</p>
      </template>

      <template v-else>
        <SpeedQualityStatus :level="null" :alerts="[]" />
        <p class="max-w-xl text-[15px] leading-relaxed text-soft">
          Mede download, upload, latência, jitter e perda de pacotes entre o seu computador e o
          servidor do CBPF.
        </p>
      </template>

      <p v-if="error" role="alert" class="rounded-xl bg-warn-box px-4 py-3 text-sm text-warn">
        {{ error }}
      </p>

      <div class="flex flex-wrap gap-3">
        <UiButton :disabled="running || waitSeconds > 0" @click="emit('start')">
          {{ botao }}
        </UiButton>
      </div>

      <div v-if="result && !running" class="flex flex-wrap gap-x-5">
        <UiLinkButton @click="emit('copySummary')">Copiar resumo</UiLinkButton>
        <UiLinkButton @click="emit('copyLink')">Copiar link do teste</UiLinkButton>
        <UiPopover v-model:open="agendarAberto">
          <template #trigger>
            <UiLinkButton>Testar de novo em 10 min</UiLinkButton>
          </template>
          <p class="px-3 py-2 text-xs text-muted">Testar de novo em</p>
          <button
            v-for="m in [5, 10, 30]"
            :key="m"
            type="button"
            class="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-left text-sm text-ink outline-none hover:bg-active focus-visible:bg-active"
            @click="agendar(m)">
            {{ m }} minutos
          </button>
        </UiPopover>
      </div>
    </div>
  </UiCard>
</template>
