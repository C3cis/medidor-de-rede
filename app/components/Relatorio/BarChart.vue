<script setup lang="ts">
  const props = defineProps({
    title: { type: String, required: true },
    items: { type: Array as PropType<BarItem[]>, default: () => [] },
    unit: { type: String, required: true },
    color: { type: String, default: 'bg-download' },
  })

  const maximo = computed(() => Math.max(...props.items.map((i) => i.value ?? 0), 1))
</script>

<template>
  <UiCard class="p-5 md:p-6">
    <h2 class="mb-4 text-base font-semibold text-ink">{{ title }}</h2>
    <p v-if="items.length === 0" class="text-sm text-muted">Nenhum teste ainda.</p>
    <ul v-else class="flex flex-col gap-2.5">
      <li
        v-for="i in items"
        :key="i.label"
        class="grid grid-cols-[88px_1fr_auto] items-center gap-3 text-sm">
        <span class="truncate font-mono text-xs text-soft">{{ i.label }}</span>
        <div class="h-2.5 rounded-full bg-track">
          <div
            class="h-2.5 rounded-full"
            :class="color"
            :style="{ width: `${Math.max(((i.value ?? 0) / maximo) * 100, 1)}%` }" />
        </div>
        <span class="text-right font-mono text-xs text-ink">
          {{ fmtNumber(i.value) }} {{ unit
          }}<span v-if="i.sub" class="text-muted"> · {{ i.sub }}</span>
        </span>
      </li>
    </ul>
  </UiCard>
</template>
