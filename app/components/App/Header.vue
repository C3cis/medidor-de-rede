<script setup lang="ts">
  import { getAssetsUrl } from '~/utils/servidores'

  const { production } = useRuntimeConfig().public
  const { assetsApiUrl } = getAssetsUrl(production)
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3">
    <NuxtLink
      to="/"
      class="flex items-center gap-2 rounded text-lg outline-none focus-visible:ring-2 focus-visible:ring-download">
      <img :src="`${assetsApiUrl}/logos/speed.svg`" alt="" width="28" height="28" class="size-7" />
      <span>
        <span class="font-bold text-ink">CBPF</span>
        <span class="text-muted"> / medidor de rede</span>
      </span>
    </NuxtLink>
    <div class="flex flex-wrap items-center gap-4 text-sm text-muted">
      <slot />
    </div>
  </header>
</template>
