<script setup lang="ts">
  const props = defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const tarefas = computed(() => realTasks(props.result))
</script>

<template>
  <SpeedSectionTitle title="Tarefas reais" subtitle="O que a sua conexão aguenta no dia a dia." />
  <ul class="flex flex-col divide-y divide-track">
    <li v-for="t in tarefas" :key="t.name" class="flex items-center justify-between gap-4 py-3.5">
      <div class="flex items-start gap-3">
        <Icon
          :name="checkIcon[t.status]"
          :class="['mt-0.5 size-4 shrink-0', checkText[t.status]]"
          aria-hidden="true" />
        <div>
          <p class="text-[15px] text-ink">{{ t.name }}</p>
          <p class="text-xs text-muted">{{ t.detail }}</p>
        </div>
      </div>
      <span class="shrink-0 font-mono text-sm" :class="checkText[t.status]">{{ t.value }}</span>
    </li>
  </ul>
</template>
