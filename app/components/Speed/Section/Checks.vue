<script setup lang="ts">
  defineProps({ result: { type: Object as PropType<SpeedResult>, required: true } })

  const prefixo: Record<CheckStatus, string> = { ok: 'Ok', warn: 'Atenção', fail: 'Falhou' }
</script>

<template>
  <SpeedSectionTitle title="Verificações" />
  <ul class="grid gap-3 sm:grid-cols-2">
    <li
      v-for="c in result.checks"
      :key="c.id"
      class="flex items-start gap-3 rounded-xl border border-line bg-raised px-4 py-3">
      <Icon
        :name="checkIcon[c.status]"
        :class="['mt-0.5 size-4 shrink-0', checkText[c.status]]"
        aria-hidden="true" />
      <div>
        <p class="text-sm text-ink">
          <span class="sr-only">{{ prefixo[c.status] }}: </span>{{ c.name }}
        </p>
        <p class="text-xs text-muted">{{ c.detail }}</p>
      </div>
    </li>
  </ul>
</template>
