<script setup lang="ts">
  const props = defineProps({
    result: { type: Object as PropType<SpeedResult>, required: true },
    vsAverage: { type: Number, default: undefined },
    betterThan: { type: Number, default: undefined },
  })

  const emit = defineEmits<(event: 'go', id: string) => void>()

  const cards = computed(() => {
    const r = props.result
    const grade = loadedGrade(r)
    const est = stability(r.samples.download)
    const ok = r.checks.filter((c) => c.status === 'ok').length
    const atencao = r.checks.length - ok
    const pior = worstHop(r.route)
    const piorHost = r.route.find((h) => h.hop === pior.hop)?.host ?? ''

    let historicoTitulo = 'Primeiro teste'
    let historicoClasse = 'text-ink'

    if (props.vsAverage !== undefined) {
      historicoTitulo = `${props.vsAverage > 0 ? '+' : ''}${props.vsAverage} % no download`
      historicoClasse = props.vsAverage >= 0 ? 'text-good-soft' : 'text-warn'
    }

    return [
      {
        id: 'load',
        label: 'Latência sob carga',
        title: `Nota ${grade}`,
        cls: grade === 'A' || grade === 'B' ? 'text-good-soft' : 'text-warn',
        sub:
          grade === 'A' || grade === 'B'
            ? 'Não trava com a rede ocupada'
            : 'A latência sobe com a rede ocupada',
      },
      {
        id: 'stability',
        label: 'Estabilidade',
        title: est.label,
        cls: est.label === 'Estável' ? 'text-good-soft' : 'text-warn',
        sub:
          est.label === 'Estável'
            ? 'Velocidade constante no teste'
            : 'A velocidade variou durante o teste',
      },
      {
        id: 'tasks',
        label: 'Tarefas reais',
        title: `1 GB em ${formatDuration(transferSeconds(1, r.downloadMbps))}`,
        cls: 'text-ink',
        sub: videoCallOk(r) ? 'Videochamada HD estável' : 'Videochamada HD pode travar',
      },
      {
        id: 'checks',
        label: 'Verificações',
        title: `${ok} de ${r.checks.length} ok`,
        cls: atencao === 0 ? 'text-good-soft' : 'text-warn',
        sub:
          atencao > 0
            ? `${atencao} pede${atencao > 1 ? 'm' : ''} atenção`
            : 'Tudo dentro do esperado',
      },
      {
        id: 'history',
        label: 'Histórico',
        title: historicoTitulo,
        cls: historicoClasse,
        sub:
          props.betterThan === undefined
            ? 'Os próximos testes entram na comparação'
            : `Melhor que ${props.betterThan} % dos seus testes`,
      },
      {
        id: 'route',
        label: 'Rota',
        title: `${r.route.length} saltos`,
        cls: 'text-ink',
        sub:
          pior.hop === 0
            ? 'Sem atraso relevante'
            : `Maior atraso ${insideCbpf(piorHost) ? 'dentro' : 'fora'} do CBPF`,
      },
    ]
  })
</script>

<template>
  <SpeedSectionTitle title="Visão geral" />
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <button
      v-for="c in cards"
      :key="c.id"
      type="button"
      class="flex cursor-pointer flex-col gap-1.5 rounded-xl border border-line bg-raised p-4 text-left outline-none hover:border-line-strong focus-visible:ring-2 focus-visible:ring-download"
      @click="emit('go', c.id)">
      <span class="text-xs text-muted">{{ c.label }}</span>
      <span class="text-lg font-semibold" :class="c.cls">{{ c.title }}</span>
      <span class="text-xs text-soft">{{ c.sub }}</span>
    </button>
  </div>
</template>
