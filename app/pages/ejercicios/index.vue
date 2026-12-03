<script setup lang="ts">
import type { ExerciseEntry, ExerciseFilters } from '~/types/exercise'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { data, pending } = useSectionEntries('exercises')
const entries = computed(() => (data.value ?? []) as unknown as ExerciseEntry[])

// Los filtros viven en la URL: se pueden compartir y sobreviven a recargas y a "atrás".
const filters = computed<ExerciseFilters>({
  get: () => filtersFromQuery(route.query),
  set: (value) => {
    router.replace({ query: filtersToQuery(value) })
  },
})
const filtered = computed(() => filterExercises(entries.value, filters.value))

const title = computed(() => t('nav.exercises'))
useSeoMeta({
  title: () => `${title.value} · ${t('app.name')}`,
  description: () => t('sections.exercises'),
  ogTitle: () => title.value,
  ogDescription: () => t('sections.exercises'),
})
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs :items="[{ label: t('nav.home'), to: '/' }, { label: title }]" />
    <div class="flex items-center gap-3">
      <UIcon :name="contentSections.exercises.icon" class="size-8 text-primary" />
      <h1 class="text-2xl font-bold">{{ title }}</h1>
    </div>
    <p class="text-muted">{{ t('sections.exercises') }}</p>
    <ExerciseFilters v-model="filters" :entries="entries" />
    <p class="text-sm text-muted" aria-live="polite">
      {{ t('exercises.count', { n: filtered.length }) }}
    </p>
    <ListSkeleton v-if="pending" />
    <EmptyState
      v-else-if="!filtered.length"
      :title="t('content.empty')"
      :description="t('content.emptyHint')"
    />
    <div v-else class="grid gap-3 sm:grid-cols-2">
      <ExerciseCard v-for="e in filtered" :key="e.path" :entry="e" />
    </div>
  </section>
</template>
