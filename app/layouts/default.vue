<template>
  <TooltipProvider :delay-duration="300">
    <div class="mx-auto flex min-h-dvh max-w-[1200px] flex-col gap-5 px-4 py-6 sm:px-6">
      <slot />
      <footer class="mt-auto pt-6 text-center text-xs text-muted print:pt-2">
        Centro Brasileiro de Pesquisas Físicas
      </footer>
    </div>
    <UiToast />
  </TooltipProvider>
</template>
