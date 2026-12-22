<script setup lang="ts">
  useSeoMeta({ title: 'Medidor de rede' })

  const route = useRoute()
  const { phase, live, result, error, waitSeconds, running, start, load } = useSpeedTest()
  const { entries, clear, vsAverage, betterThanPct } = useSpeedHistory()
  const { toast } = useToast
  const { proxy } = useScriptUmamiAnalytics()

  const section = ref('overview')

  const { data: contexto } = useApi<SpeedContextRes>('/speed/context', {
    server: false,
    lazy: true,
  })

  const context = computed<ConnectionContext | null>(() => {
    if (result.value) return result.value.context
    if (!contexto.value) return null

    return { ...contexto.value, link: 'desconhecido' }
  })

  const media = computed(() => (result.value ? vsAverage(result.value) : undefined))
  const melhorQue = computed(() => (result.value ? betterThanPct(result.value) : undefined))

  const nav = computed<NavItem[]>(() => {
    const r = result.value

    if (!r) return []

    const grade = loadedGrade(r)
    const est = stability(r.samples.download)
    const okChecks = r.checks.filter((c) => c.status === 'ok').length

    return [
      { id: 'overview', label: 'Visão geral' },
      {
        id: 'load',
        label: 'Latência sob carga',
        hint: grade,
        hintClass: grade === 'A' || grade === 'B' ? 'text-good-soft' : 'text-warn',
      },
      {
        id: 'stability',
        label: 'Estabilidade',
        hint: est.label.toLowerCase(),
        hintClass: est.label === 'Estável' ? 'text-good-soft' : 'text-warn',
      },
      {
        id: 'tasks',
        label: 'Tarefas reais',
        hint: `1 GB · ${formatDuration(transferSeconds(1, r.downloadMbps)).replace('~', '')}`,
        hintClass: 'text-muted',
      },
      {
        id: 'checks',
        label: 'Verificações',
        hint: `${okChecks}/${r.checks.length}`,
        hintClass: okChecks === r.checks.length ? 'text-good-soft' : 'text-warn',
      },
      { id: 'route', label: 'Rota', hint: `${r.route.length} saltos`, hintClass: 'text-muted' },
      {
        id: 'history',
        label: 'Histórico',
        hint:
          media.value === undefined ? undefined : `${media.value > 0 ? '+' : ''}${media.value} %`,
        hintClass: (media.value ?? 0) >= 0 ? 'text-good-soft' : 'text-warn',
      },
      { id: 'tech', label: 'Detalhes técnicos' },
    ]
  })

  onMounted(async () => {
    const id = route.query.teste

    if (typeof id === 'string' && !result.value) await load(id)
  })

  async function copiar(texto: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(texto)
      toast({ titulo: 'Copiado!' })
    } catch {
      toast({ titulo: 'Não foi possível copiar', tipo: 'error' })
    }
  }

  function linkTeste(r: SpeedResult): string {
    return `${globalThis.location.origin}/?teste=${r.id}`
  }

  async function iniciarTeste(): Promise<void> {
    proxy.track('iniciar teste', {})
    await start()
  }

  async function copiarResumo(): Promise<void> {
    proxy.track('copiar resumo', {})
    if (result.value) await copiar(buildSummary(result.value))
  }

  async function copiarLink(): Promise<void> {
    proxy.track('copiar link do teste', {})
    if (result.value) await copiar(linkTeste(result.value))
  }

  function agendar(minutos: number): void {
    proxy.track('agendar teste', { minutos })
    setTimeout(() => {
      void start()
    }, minutos * 60_000)
    toast({ titulo: `Novo teste em ${minutos} min. Deixe a página aberta.` })
  }
</script>

<template>
  <AppHeader>
    <span v-if="result">
      Teste <span class="font-mono text-ink">#{{ shortId(result.id) }}</span> ·
      {{ fmtDateTime(result.startedAt) }}
    </span>
    <UiButtonLink to="/relatorio" icon="lucide:file-chart-column">Relatório</UiButtonLink>
  </AppHeader>

  <SpeedConnectionContext :context="context" />

  <SpeedHero
    :result="result"
    :live="live"
    :phase="phase"
    :running="running"
    :wait-seconds="waitSeconds"
    :error="error"
    :vs-average="media"
    @start="iniciarTeste"
    @copy-summary="copiarResumo"
    @copy-link="copiarLink"
    @schedule="agendar" />

  <p v-if="result?.simulated" class="text-xs text-muted">
    Perda, rota e MTU simulados: o servidor de desenvolvimento não tem ping, mtr e tracepath.
  </p>

  <SpeedMiniGaugeGrid :result="running ? null : result" />

  <SpeedResultTabs v-if="result && !running" v-model="section" :items="nav">
    <template #overview>
      <SpeedSectionOverview
        :result="result"
        :vs-average="media"
        :better-than="melhorQue"
        @go="section = $event" />
    </template>
    <template #load><SpeedSectionLoadedLatency :result="result" /></template>
    <template #stability><SpeedSectionStability :result="result" /></template>
    <template #tasks><SpeedSectionTasks :result="result" /></template>
    <template #checks><SpeedSectionChecks :result="result" /></template>
    <template #route><SpeedSectionRoute :result="result" /></template>
    <template #history>
      <SpeedSectionHistory :entries="entries" :current-id="result.id" @clear="clear" />
    </template>
    <template #tech><SpeedSectionTech :result="result" /></template>
  </SpeedResultTabs>
</template>
