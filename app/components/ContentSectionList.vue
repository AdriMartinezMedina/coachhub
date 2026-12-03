<script setup lang="ts">
import type { ContentEntry, ContentSectionKey } from '~/types/content'

const props = defineProps<{ section: ContentSectionKey }>()
const { t } = useI18n()
const cfg = contentSections[props.section]
const { data, pending } = useSectionEntries(props.section)

const text = ref('')
const level = ref('all')
const age = ref('all')

const entries = computed<ContentEntry[]>(() => data.value ?? [])
const filtered = computed(() => {
  const q = text.value.trim().toLowerCase()
  return entries.value.filter(
    (e) =>
      (level.value === 'all' || e.level === level.value) &&
      (age.value === 'all' || e.ageGroups.includes(age.value) || !e.ageGroups.length) &&
      (!q || `${e.title} ${e.summary} ${e.tags.join(' ')}`.toLowerCase().includes(q)),
  )
})

const title = computed(() => t(`nav.${props.section}`))
useSeoMeta({
  title: () => `${title.value} · ${t('app.name')}`,
  description: () => t(`sections.${props.section}`),
  ogTitle: () => title.value,
  ogDescription: () => t(`sections.${props.section}`),
})
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs :items="[{ label: t('nav.home'), to: '/' }, { label: title }]" />
    <div class="flex items-center gap-3">
      <UIcon :name="cfg.icon" class="size-8 text-primary" />
      <h1 class="text-2xl font-bold">{{ title }}</h1>
    </div>
    <p class="text-muted">{{ t(`sections.${section}`) }}</p>
    <FilterBar v-model:text="text" v-model:level="level" v-model:age="age" :entries="entries" />
    <ContentList :entries="filtered" :pending="pending" />
  </section>
</template>
