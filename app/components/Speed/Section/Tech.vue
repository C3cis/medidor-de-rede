<script setup lang="ts">
  defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const aberto = ref(false)
</script>

<template>
  <SpeedSectionTitle title="Detalhes técnicos" />
  <CollapsibleRoot v-model:open="aberto" class="md:hidden">
    <CollapsibleTrigger
      class="mb-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-download-soft outline-none focus-visible:ring-2 focus-visible:ring-download">
      <Icon
        :name="aberto ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        class="size-4"
        aria-hidden="true" />
      {{ aberto ? 'Esconder detalhes' : 'Mostrar detalhes' }}
    </CollapsibleTrigger>
    <CollapsibleContent>
      <dl class="flex flex-col divide-y divide-track">
        <div v-for="t in result.tech" :key="t.key" class="flex flex-col gap-0.5 py-2.5">
          <dt class="text-xs text-muted">{{ t.key }}</dt>
          <dd class="font-mono text-sm break-all text-ink">{{ t.value }}</dd>
        </div>
      </dl>
    </CollapsibleContent>
  </CollapsibleRoot>
  <dl class="hidden divide-y divide-track md:flex md:flex-col">
    <div v-for="t in result.tech" :key="t.key" class="grid grid-cols-[180px_1fr] gap-4 py-2.5">
      <dt class="text-sm text-muted">{{ t.key }}</dt>
      <dd class="font-mono text-sm break-all text-ink">{{ t.value }}</dd>
    </div>
  </dl>
</template>
