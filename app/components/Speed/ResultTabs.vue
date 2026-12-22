<script setup lang="ts">
  defineProps({
    items: { type: Array as PropType<NavItem[]>, default: () => [] },
  })

  const active = defineModel<string>({ default: 'overview' })
</script>

<template>
  <TabsRoot v-model="active" orientation="vertical" class="flex flex-wrap items-start gap-5">
    <TabsList
      aria-label="Seções do resultado"
      class="flex min-w-0 flex-[1_1_230px] flex-col gap-0.5 rounded-2xl border border-line bg-surface p-2.5">
      <TabsTrigger
        v-for="item in items"
        :key="item.id"
        :value="item.id"
        class="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[15px] text-menu outline-none hover:bg-raised focus-visible:ring-2 focus-visible:ring-download data-[state=active]:bg-active data-[state=active]:font-semibold data-[state=active]:text-ink">
        <span>{{ item.label }}</span>
        <span v-if="item.hint" class="text-xs font-normal" :class="item.hintClass">{{
          item.hint
        }}</span>
      </TabsTrigger>
    </TabsList>

    <div
      class="min-h-110 min-w-0 flex-[999_1_600px] rounded-2xl border border-line bg-surface p-5 md:p-7">
      <TabsContent v-for="item in items" :key="item.id" :value="item.id" class="outline-none">
        <slot :name="item.id" />
      </TabsContent>
    </div>
  </TabsRoot>
</template>
