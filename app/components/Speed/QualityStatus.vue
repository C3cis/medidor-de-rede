<script setup lang="ts">
  defineProps({
    level: { type: String as PropType<QualityLevel | null>, default: null },
    alerts: { type: Array as PropType<string[]>, default: () => [] },
    vsAverage: { type: Number, default: undefined },
  })

  const order: QualityLevel[] = ['ruim', 'regular', 'boa']
  const barColor: Record<QualityLevel, string> = {
    ruim: 'bg-bad',
    regular: 'bg-warn',
    boa: 'bg-good',
  }
</script>

<template>
  <div class="flex flex-col gap-2.5">
    <span class="text-xs tracking-[0.14em] text-muted uppercase">Qualidade da conexão</span>
    <div class="flex flex-wrap items-center gap-5">
      <span
        class="text-[40px] leading-none font-semibold"
        :class="level ? levelText[level] : 'text-muted'">
        {{ level ? levelLabel[level] : '—' }}
      </span>
      <div class="grid grid-cols-[repeat(3,44px)] gap-1" aria-hidden="true">
        <div
          v-for="l in order"
          :key="l"
          class="h-1.5 rounded-full"
          :class="[barColor[l], l === level ? 'opacity-100' : 'opacity-35']" />
      </div>
    </div>
    <p v-if="alerts.length > 0 || vsAverage !== undefined" class="text-sm text-soft">
      <template v-for="(a, i) in alerts" :key="a">
        <span class="text-warn">
          <Icon
            name="lucide:alert-triangle"
            class="mr-0.5 inline size-3.5 align-[-2px]"
            aria-hidden="true" />{{ a }}
        </span>
        <span v-if="i < alerts.length - 1"> · </span>
      </template>
      <span v-if="vsAverage !== undefined">
        <template v-if="alerts.length > 0"> · </template>
        download {{ vsAverage > 0 ? '+' : '' }}{{ vsAverage }} % vs. sua média
      </span>
    </p>
  </div>
</template>
