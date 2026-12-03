<script setup lang="ts">
import type { ExerciseEntry, ExerciseFilters } from '~/types/exercise'

const props = defineProps<{ entries: ExerciseEntry[] }>()
const filters = defineModel<ExerciseFilters>({ required: true })
const { t } = useI18n()

const set = <K extends keyof ExerciseFilters>(key: K, value: ExerciseFilters[K]) => {
  filters.value = { ...filters.value, [key]: value }
}

const withAll = (all: string, values: readonly string[], label: (v: string) => string) => [
  { label: all, value: 'all' },
  ...values.map((v) => ({ label: label(v), value: v })),
]

const categories = computed(() =>
  withAll(t('exercises.allCategories'), exerciseCategories, (v) => t(`exercises.category.${v}`)),
)
const levels = computed(() =>
  withAll(t('filters.allLevels'), ['basic', 'intermediate', 'advanced'], (v) => t(`level.${v}`)),
)
const intensities = computed(() =>
  withAll(t('exercises.allIntensities'), exerciseIntensities, (v) => t(`exercises.intensity.${v}`)),
)
const ages = computed(() =>
  withAll(t('filters.allAges'), [...new Set(props.entries.flatMap((e) => e.ageGroups))], (v) =>
    t(`ages.${v}`),
  ),
)
const durations = computed(() => [
  { label: t('exercises.anyDuration'), value: 'all' },
  ...[15, 20, 30, 45].map((m) => ({ label: t('exercises.upTo', { n: m }), value: String(m) })),
])

const players = computed({
  get: () => (filters.value.players ? String(filters.value.players) : ''),
  set: (v: string) => set('players', Number(v) > 0 ? Math.floor(Number(v)) : null),
})
const duration = computed({
  get: () => (filters.value.maxDuration ? String(filters.value.maxDuration) : 'all'),
  set: (v: string) => set('maxDuration', v === 'all' ? null : Number(v)),
})
const active = computed(() => activeFilterCount(filters.value))
</script>

<template>
  <div class="space-y-2" role="group" :aria-label="t('filters.label')">
    <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <UInput
        :model-value="filters.q"
        icon="i-lucide-filter"
        :placeholder="t('filters.text')"
        :aria-label="t('filters.text')"
        class="sm:col-span-2"
        @update:model-value="set('q', String($event))"
      />
      <USelect
        :model-value="filters.category"
        :items="categories"
        :aria-label="t('exercises.categoryLabel')"
        @update:model-value="set('category', String($event))"
      />
      <USelect
        :model-value="filters.level"
        :items="levels"
        :aria-label="t('filters.level')"
        @update:model-value="set('level', String($event))"
      />
      <USelect
        :model-value="filters.age"
        :items="ages"
        :aria-label="t('filters.age')"
        @update:model-value="set('age', String($event))"
      />
      <USelect
        :model-value="filters.intensity"
        :items="intensities"
        :aria-label="t('exercises.intensityLabel')"
        @update:model-value="set('intensity', String($event))"
      />
      <UInput
        v-model="players"
        type="number"
        min="1"
        inputmode="numeric"
        :placeholder="t('exercises.playersPlaceholder')"
        :aria-label="t('exercises.playersLabel')"
      />
      <USelect v-model="duration" :items="durations" :aria-label="t('exercises.durationLabel')" />
    </div>
    <UButton
      v-if="active"
      icon="i-lucide-x"
      color="neutral"
      variant="subtle"
      size="sm"
      @click="filters = defaultExerciseFilters()"
    >
      {{ t('exercises.clearFilters', { n: active }) }}
    </UButton>
  </div>
</template>
