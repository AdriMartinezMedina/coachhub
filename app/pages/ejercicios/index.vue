<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { ExerciseEntry, ExerciseFilters } from '~/types/exercise'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { data, pending } = useSectionEntries('exercises')
const entries = computed(() => (data.value ?? []) as unknown as ExerciseEntry[])
const isDesktop = useMediaQuery('(min-width: 64rem)')
const sheet = ref(false)

// Los filtros viven en la URL: se pueden compartir y sobreviven a recargas y a "atrás".
const filters = computed<ExerciseFilters>({
  get: () => filtersFromQuery(route.query),
  set: (value) => {
    router.replace({ query: filtersToQuery(value) })
  },
})
const filtered = computed(() => filterExercises(entries.value, filters.value))
const active = computed(() => activeFilterCount(filters.value))
/** Filtros de la hoja (sin el texto ni la categoría, que se ven fuera). */
const sheetCount = computed(() => {
  const { q: _q, cat: _c, ...rest } = filtersToQuery(filters.value)
  return Object.keys(rest).length
})
const set = <K extends keyof ExerciseFilters>(key: K, value: ExerciseFilters[K]) => {
  filters.value = { ...filters.value, [key]: value }
}
const clear = () => (filters.value = defaultExerciseFilters())

const categoryChips = computed(() => [
  { value: 'all', label: t('filters.all') },
  ...exerciseCategories.map((c) => ({ value: c, label: t(`exercises.category.${c}`) })),
])

/** Chips de filtros activos, quitables uno a uno. */
const activeChips = computed(() => {
  const f = filters.value
  const chips: { key: keyof ExerciseFilters; label: string }[] = []
  if (f.category !== 'all')
    chips.push({ key: 'category', label: t(`exercises.category.${f.category}`) })
  if (f.level !== 'all') chips.push({ key: 'level', label: t(`level.${f.level}`) })
  if (f.age !== 'all') chips.push({ key: 'age', label: t(`ages.${f.age}`) })
  if (f.intensity !== 'all')
    chips.push({
      key: 'intensity',
      label: `${t('exercises.intensityLabel')}: ${t(`exercises.intensity.${f.intensity}`)}`,
    })
  if (f.players) chips.push({ key: 'players', label: t('exercises.nPlayers', { n: f.players }) })
  if (f.maxDuration)
    chips.push({ key: 'maxDuration', label: t('exercises.upTo', { n: f.maxDuration }) })
  return chips
})
const removeChip = (key: keyof ExerciseFilters) => {
  const d = defaultExerciseFilters()
  set(key, d[key])
}

const title = computed(() => t('nav.exercises'))
useSeoMeta({
  title: () => `${title.value} · ${t('app.name')}`,
  description: () => t('sections.exercises'),
  ogTitle: () => title.value,
  ogDescription: () => t('sections.exercises'),
})
</script>

<template>
  <section>
    <PageHeader
      :title="title"
      :description="t('sections.exercises')"
      :icon="contentSections.exercises.icon"
      :breadcrumbs="[{ label: t('nav.home'), to: '/' }, { label: title }]"
    />

    <div class="grid gap-6 lg:grid-cols-[288px_minmax(0,1fr)]">
      <aside v-if="isDesktop">
        <div class="card sticky top-24 space-y-4 p-5">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold">{{ t('filters.title') }}</h2>
            <UButton
              v-if="active"
              color="neutral"
              variant="link"
              class="min-h-9 px-0"
              @click="clear"
            >
              {{ t('filters.clear') }}
            </UButton>
          </div>
          <ExerciseFilters v-model="filters" :entries="entries" show-search />
        </div>
      </aside>

      <div class="min-w-0 space-y-4">
        <template v-if="!isDesktop">
          <div class="flex gap-2">
            <UInput
              :model-value="filters.q"
              icon="i-lucide-search"
              :placeholder="t('filters.text')"
              :aria-label="t('filters.text')"
              class="flex-1"
              @update:model-value="set('q', String($event))"
            />
            <UDrawer v-model:open="sheet" :title="t('filters.title')">
              <UButton
                icon="i-lucide-sliders-horizontal"
                color="neutral"
                variant="outline"
                data-testid="filters-open"
              >
                {{ t('filters.title') }}
                <span
                  v-if="sheetCount"
                  class="grid size-5 place-items-center rounded-full bg-primary text-xs text-inverted"
                >
                  {{ sheetCount }}
                </span>
              </UButton>
              <template #body>
                <ExerciseFilters v-model="filters" :entries="entries" />
              </template>
              <template #footer>
                <div class="grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)]">
                  <UButton color="neutral" variant="ghost" class="justify-center" @click="clear">
                    {{ t('filters.clear') }}
                  </UButton>
                  <UButton class="justify-center" @click="sheet = false">
                    {{ t('filters.showResults', filtered.length) }}
                  </UButton>
                </div>
              </template>
            </UDrawer>
          </div>
          <div
            class="scroll-x -mx-4 px-4 md:mx-0 md:px-0"
            role="group"
            :aria-label="t('exercises.categoryLabel')"
          >
            <div class="flex gap-2">
              <button
                v-for="c in categoryChips"
                :key="c.value"
                type="button"
                class="min-h-11 flex-none rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors"
                :class="
                  filters.category === c.value
                    ? 'border-primary bg-primary text-inverted'
                    : 'border-default bg-default text-toned'
                "
                :aria-pressed="filters.category === c.value"
                @click="set('category', c.value)"
              >
                {{ c.label }}
              </button>
            </div>
          </div>
        </template>

        <div class="flex flex-wrap items-center gap-2">
          <p class="mr-2 text-sm font-semibold text-toned" role="status">
            {{ t('exercises.count', { n: filtered.length }) }}
          </p>
          <button
            v-for="c in activeChips"
            :key="c.key"
            type="button"
            class="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary-soft py-1 pr-2 pl-3 text-sm font-semibold text-primary"
            :aria-label="t('filters.remove', { label: c.label })"
            @click="removeChip(c.key)"
          >
            {{ c.label }}
            <UIcon name="i-lucide-x" class="size-4" />
          </button>
          <UButton
            v-if="active"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            class="ml-auto"
            @click="clear"
          >
            {{ t('exercises.clearFilters', { n: active }) }}
          </UButton>
        </div>

        <ListSkeleton v-if="pending" />
        <EmptyState
          v-else-if="!filtered.length"
          :title="t('content.empty')"
          :description="t('content.emptyHint')"
        >
          <UButton color="neutral" variant="outline" icon="i-lucide-x" @click="clear">
            {{ t('filters.clear') }}
          </UButton>
        </EmptyState>
        <ul v-else class="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          <li v-for="e in filtered" :key="e.path" class="flex">
            <ExerciseCard :entry="e" class="w-full" />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
