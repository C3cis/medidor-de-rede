<script setup lang="ts">
  const props = defineProps({
    value: { type: Number, required: true },
    max: { type: Number, required: true },
    label: { type: String, required: true },
    unit: { type: String, required: true },
    color: { type: String, default: 'stroke-download' },
    size: { type: String as PropType<'lg' | 'sm'>, default: 'lg' },
    majorTicks: { type: Number, default: 5 },
    warn: { type: Boolean, default: false },
    display: { type: String, default: undefined },
  })

  const R = 168
  const CIRC = 2 * Math.PI * R
  const ARC = CIRC * 0.75

  const frac = computed(() => Math.min(Math.max(props.value / props.max, 0), 1))
  const angle = computed(() => -135 + frac.value * 270)
  const dash = computed(() => `${frac.value * ARC} ${CIRC}`)
  const texto = computed(() => props.display ?? fmtNumber(props.value))

  function polar(deg: number, r: number): { x: number; y: number } {
    const rad = (deg * Math.PI) / 180

    return { x: 200 + r * Math.sin(rad), y: 200 - r * Math.cos(rad) }
  }

  const ticks = computed(() => {
    const n = props.majorTicks

    return Array.from({ length: n * 2 + 1 }, (_, i) => {
      const deg = -135 + (i * 270) / (n * 2)
      const major = i % 2 === 0

      return {
        i,
        major,
        outer: polar(deg, 156),
        inner: polar(deg, major ? 136 : 146),
        text: polar(deg, 118),
        label: Math.round((props.max * i) / (n * 2)),
      }
    })
  })

  const majors = computed(() => ticks.value.filter((t) => t.major))
</script>

<template>
  <div class="relative aspect-square" :class="size === 'lg' ? 'w-105 max-w-full' : 'w-40'">
    <svg
      viewBox="0 0 400 400"
      class="size-full"
      role="img"
      :aria-label="`${label}: ${texto} ${unit}, escala de 0 a ${max}`">
      <circle
        cx="200"
        cy="200"
        :r="R"
        fill="none"
        class="stroke-track"
        :stroke-width="size === 'lg' ? 6 : 10"
        :stroke-dasharray="`${ARC} ${CIRC}`"
        transform="rotate(135 200 200)" />
      <circle
        cx="200"
        cy="200"
        :r="R"
        fill="none"
        :class="[color, 'transition-[stroke-dasharray] duration-500 ease-out']"
        :stroke-width="size === 'lg' ? 6 : 10"
        :stroke-dasharray="dash"
        transform="rotate(135 200 200)" />
      <line
        v-for="t in ticks"
        :key="t.i"
        :x1="t.outer.x"
        :y1="t.outer.y"
        :x2="t.inner.x"
        :y2="t.inner.y"
        stroke-linecap="round"
        :class="t.major ? 'stroke-tick' : 'stroke-line-strong'"
        :stroke-width="t.major ? 3 : 2" />
      <template v-if="size === 'lg'">
        <text
          v-for="t in majors"
          :key="`l${t.i}`"
          :x="t.text.x"
          :y="t.text.y + 4"
          text-anchor="middle"
          class="fill-muted font-mono text-[13px]">
          {{ t.label }}
        </text>
      </template>
      <line
        x1="200"
        y1="200"
        x2="200"
        y2="62"
        stroke-linecap="round"
        class="stroke-ink transition-transform duration-600 ease-[cubic-bezier(.2,.8,.2,1)]"
        :stroke-width="size === 'lg' ? 4 : 6"
        :style="{
          transform: `rotate(${angle}deg)`,
          transformOrigin: '200px 200px',
          transformBox: 'view-box',
        }" />
      <circle cx="200" cy="200" :r="size === 'lg' ? 12 : 16" class="fill-ink" />
      <circle cx="200" cy="200" :r="size === 'lg' ? 5 : 7" class="fill-surface" />
    </svg>
    <div
      class="absolute inset-x-0 flex flex-col items-center"
      :class="size === 'lg' ? 'bottom-[7%]' : 'bottom-0'"
      aria-hidden="true">
      <span
        class="leading-none font-semibold"
        :class="[size === 'lg' ? 'text-[54px]' : 'text-2xl', warn ? 'text-warn' : 'text-ink']">
        {{ texto }}
        <span v-if="size === 'sm'" class="text-xs font-normal text-muted">{{ unit }}</span>
      </span>
      <span v-if="size === 'lg'" class="mt-1 text-sm text-muted">
        {{ unit }} de {{ label.toLowerCase() }}
      </span>
    </div>
  </div>
</template>
