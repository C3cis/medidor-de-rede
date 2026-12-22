<script setup lang="ts">
  useSeoMeta({ title: 'Relatório' })

  const { proxy } = useScriptUmamiAnalytics()

  const { data, error, status } = await useApi<RelatorioPage>('/relatorio')

  const geradoEm = ref('')

  // O navegador usa o título da página como nome do PDF.
  function exportar(): void {
    proxy.track('exportar relatório pdf', {})

    const titulo = document.title
    const agora = new Date()

    geradoEm.value = fmtDateTime(agora.toISOString())
    document.title = `relatorio-rede-${agora.toLocaleDateString('sv-SE')}`

    globalThis.addEventListener(
      'afterprint',
      () => {
        document.title = titulo
      },
      { once: true },
    )

    nextTick(() => globalThis.print())
  }

  const mensagemErro = computed(() => {
    const corpo: unknown = error.value?.data

    if (
      typeof corpo === 'object' &&
      corpo !== null &&
      'message' in corpo &&
      typeof corpo.message === 'string'
    ) {
      return corpo.message
    }

    return 'Não foi possível carregar o relatório.'
  })

  const resumo = computed(() => data.value?.resumo)
  const total = computed(() => resumo.value?.total ?? 0)

  const qualidade = computed(() => {
    const r = resumo.value

    if (!r || r.total === 0) return []

    return [
      { level: 'boa' as const, n: r.boa, cls: 'bg-good' },
      { level: 'regular' as const, n: r.regular, cls: 'bg-warn' },
      { level: 'ruim' as const, n: r.ruim, cls: 'bg-bad' },
    ].map((q) => Object.assign(q, { pct: (q.n / r.total) * 100 }))
  })

  function grupos(g: RelatorioGrupo[] | undefined, rotulo: (chave: string) => string): BarItem[] {
    return (g ?? []).map((i) => ({
      label: rotulo(i.chave),
      value: i.downloadMbps,
      sub: `${i.total} teste${i.total === 1 ? '' : 's'}`,
    }))
  }

  const porDia = computed(() =>
    grupos(data.value?.porDia, (c) => c.split('-').toReversed().slice(0, 2).join('/')),
  )
  const porHora = computed(() => grupos(data.value?.porHora, (c) => `${c}h`))
  const porRede = computed(() =>
    grupos(data.value?.porRede, (c) => networkLabel[c as ConnectionContext['network']] ?? c),
  )
</script>

<template>
  <AppHeader>
    <UiButtonLink to="/" icon="lucide:gauge" class="print:hidden">Medidor</UiButtonLink>
  </AppHeader>

  <div class="flex flex-wrap items-end justify-between gap-3">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-semibold text-ink">Seu relatório</h1>
      <p class="text-sm text-soft">
        Testes feitos a partir do seu IP
        <span v-if="data?.ip" class="font-mono">{{ data.ip }}</span>
        · Datas no horário de Brasília.
      </p>
      <p v-if="geradoEm" class="hidden text-sm text-soft print:block">Gerado em {{ geradoEm }}.</p>
    </div>
    <UiButton v-if="total > 0" variant="secondary" class="print:hidden" @click="exportar">
      <Icon name="lucide:file-down" class="size-4" aria-hidden="true" />
      Exportar PDF
    </UiButton>
  </div>

  <p v-if="error" role="alert" class="rounded-xl bg-warn-box px-4 py-3 text-sm text-warn">
    {{ mensagemErro }}
  </p>

  <UiCard v-else-if="resumo && total === 0" class="flex flex-col items-start gap-4 p-6">
    <p class="text-sm text-soft">
      Você ainda não tem testes a partir deste IP. Faça um teste no medidor e ele aparece aqui.
    </p>
    <UiButtonLink to="/" icon="lucide:gauge">Fazer um teste</UiButtonLink>
  </UiCard>

  <template v-else-if="resumo">
    <div
      class="grid grid-cols-2 gap-4 lg:grid-cols-5 print:grid-cols-3"
      :class="status === 'pending' && 'opacity-60'">
      <RelatorioStat label="Testes" :value="String(total)" />
      <RelatorioStat
        label="Download médio"
        :value="fmtNumber(resumo.downloadMbps)"
        unit="Mbps"
        :sub="`mediana ${fmtNumber(resumo.downloadMediana)} Mbps`" />
      <RelatorioStat label="Upload médio" :value="fmtNumber(resumo.uploadMbps)" unit="Mbps" />
      <RelatorioStat label="Latência média" :value="fmtNumber(resumo.latenciaMs)" unit="ms" />
      <RelatorioStat
        label="Jitter médio"
        :value="fmtNumber(resumo.jitterMs)"
        unit="ms"
        :sub="`perda média ${fmtNumber(resumo.perdaPct)} %`" />
    </div>

    <UiCard v-if="qualidade.length > 0" class="flex flex-col gap-3 p-5 md:p-6">
      <h2 class="text-base font-semibold text-ink">Qualidade da conexão</h2>
      <div class="flex h-3 overflow-hidden rounded-full bg-track" aria-hidden="true">
        <div v-for="q in qualidade" :key="q.level" :class="q.cls" :style="{ width: `${q.pct}%` }" />
      </div>
      <ul class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <li v-for="q in qualidade" :key="q.level">
          <span :class="levelText[q.level]">{{ levelLabel[q.level] }}</span>
          <span class="ml-1 text-soft">{{ q.n }} ({{ fmtNumber(q.pct) }} %)</span>
        </li>
      </ul>
    </UiCard>

    <div class="grid gap-5 lg:grid-cols-2 print:grid-cols-1">
      <RelatorioBarChart title="Download médio por dia" :items="porDia" unit="Mbps" />
      <RelatorioBarChart
        title="Download médio por hora do dia"
        :items="porHora"
        unit="Mbps"
        color="bg-download-soft" />
    </div>

    <RelatorioBarChart
      title="Download médio por rede"
      :items="porRede"
      unit="Mbps"
      color="bg-good" />

    <UiCard class="p-5 md:p-6">
      <h2 class="mb-4 text-base font-semibold text-ink">Últimos testes</h2>
      <p v-if="data?.recentes.length === 0" class="text-sm text-muted">Nenhum teste ainda.</p>
      <div v-else class="overflow-x-auto print:overflow-visible">
        <table class="w-full min-w-180 text-left text-sm print:min-w-0 print:text-xs">
          <thead class="text-xs text-muted">
            <tr>
              <th class="py-2 font-normal">Data</th>
              <th class="py-2 font-normal">Rede</th>
              <th class="py-2 font-normal">Provedor</th>
              <th class="py-2 text-right font-normal">Download</th>
              <th class="py-2 text-right font-normal">Upload</th>
              <th class="py-2 text-right font-normal">Latência</th>
              <th class="py-2 text-right font-normal">Jitter</th>
              <th class="py-2 text-right font-normal">Perda</th>
              <th class="py-2 text-right font-normal">Qualidade</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-track">
            <tr v-for="t in data?.recentes" :key="t.id">
              <td class="py-2.5">
                <NuxtLink :to="`/?teste=${t.id}`" class="text-download-soft hover:underline">
                  {{ fmtDateTime(t.concluidoEm) }}
                </NuxtLink>
              </td>
              <td class="py-2.5 text-soft">
                {{ networkLabel[t.rede] }}
              </td>
              <td class="py-2.5 text-soft">{{ t.provedor || '—' }}</td>
              <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(t.downloadMbps) }}</td>
              <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(t.uploadMbps) }}</td>
              <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(t.latenciaMs) }}</td>
              <td class="py-2.5 text-right font-mono text-ink">{{ fmtNumber(t.jitterMs) }}</td>
              <td class="py-2.5 text-right font-mono text-ink">
                {{ t.perdaPct === null ? '—' : `${fmtNumber(t.perdaPct)} %` }}
              </td>
              <td class="py-2.5 text-right" :class="levelText[t.qualidade]">
                {{ levelLabel[t.qualidade] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UiCard>
  </template>
</template>
