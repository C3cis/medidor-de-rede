<script setup lang="ts">
  const props = defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const pior = computed(() => worstHop(props.result.route))
</script>

<template>
  <SpeedSectionTitle
    title="Rota"
    subtitle="Caminho de volta, do servidor do CBPF até você (o navegador não consegue fazer traceroute)." />
  <p v-if="result.route.length === 0" class="text-sm text-muted">
    O servidor não conseguiu traçar a rota até o seu IP.
  </p>
  <ol v-else class="flex flex-wrap items-center gap-2">
    <li v-for="(h, i) in result.route" :key="h.hop" class="flex items-center gap-2">
      <div
        class="flex flex-col gap-0.5 rounded-xl border px-3 py-2"
        :class="h.hop === pior.hop ? 'border-warn bg-warn-box' : 'border-line bg-raised'">
        <span class="text-xs text-muted">Salto {{ h.hop }}</span>
        <span class="font-mono text-xs break-all text-ink">{{ h.host || '???' }}</span>
        <span class="font-mono text-xs" :class="h.hop === pior.hop ? 'text-warn' : 'text-soft'">
          {{ fmtNumber(h.ms) }} ms
        </span>
      </div>
      <Icon
        v-if="i < result.route.length - 1"
        name="lucide:arrow-right"
        class="size-4 text-tick"
        aria-hidden="true" />
    </li>
  </ol>
  <p v-if="pior.hop > 0" class="mt-5 text-sm text-soft">
    O maior aumento de atraso foi no salto {{ pior.hop }} (+{{ fmtNumber(pior.delta) }} ms),
    destacado em amarelo.
  </p>
  <p v-if="result.mtu" class="mt-2 text-sm text-soft">
    MTU do caminho: <span class="font-mono">{{ result.mtu }}</span> bytes.
  </p>
</template>
