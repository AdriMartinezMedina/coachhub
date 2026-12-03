<script setup lang="ts">
const props = defineProps<{ section: string }>()
const { t } = useI18n()
const item = mainNav.find((i) => i.key === props.section)

useHead({ title: () => `${t(`nav.${props.section}`)} · ${t('app.name')}` })
</script>

<template>
  <section class="space-y-4">
    <div class="flex items-center gap-3">
      <UIcon :name="item?.icon ?? 'i-lucide-circle'" class="size-8 text-primary" />
      <h1 class="text-2xl font-bold">{{ t(`nav.${section}`) }}</h1>
    </div>
    <p class="text-muted">{{ t(`sections.${section}`) }}</p>
    <UCard>
      <p class="text-sm text-muted">{{ t('placeholder.soon') }}</p>
    </UCard>
  </section>
</template>
