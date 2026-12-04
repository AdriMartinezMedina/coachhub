<script setup lang="ts">
import type { ExerciseEntry, ExerciseFilters } from '~/types/exercise'

/** Campos de filtro apilados: se usan en el lateral (lg) y en la hoja de filtros (móvil). */
const props = defineProps<{ entries: ExerciseEntry[]; showSearch?: boolean }>()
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
  withAll(t('filters.all'), exerciseIntensities, (v) => t(`exercises.intensity.${v}`)),
)
const ages = computed(() =>
  withAll(
    t('filters.allAges'),
    sortAges([...new Set(props.entries.flatMap((e) => e.ageGroups))]),
    (v) => t(`ages.${v}`),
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
const step = (d: number) => set('players', Math.max(0, (filters.value.players ?? 0) + d) || null)
const duration = computed(() =>
  filters.value.maxDuration ? String(filters.value.maxDuration) : 'all',
)
const chip = (active: boolean) =>
  active
    ? 'border-primary bg-primary-soft text-primary'
    : 'border-default bg-default text-toned hover:border-accented'
</script>

<template>
  <div class="space-y-5" role="group" :aria-label="t('filters.label')">
    <UFormField v-if="showSearch" :label="t('content.search')">
      <UInput
        :model-value="filters.q"
        icon="i-lucide-search"
        :placeholder="t('filters.text')"
        :aria-label="t('filters.text')"
        class="w-full"
        @update:model-value="set('q', String($event))"
      />
    </UFormField>
    <UFormField :label="t('exercises.categoryLabel')">
      <USelect
        :model-value="filters.category"
        :items="categories"
        :aria-label="t('exercises.categoryLabel')"
        class="w-full"
        @update:model-value="set('category', String($event))"
      />
    </UFormField>
    <div class="space-y-5">
      <UFormField :label="t('filters.level')">
        <USelect
          :model-value="filters.level"
          :items="levels"
          :aria-label="t('filters.level')"
          class="w-full"
          @update:model-value="set('level', String($event))"
        />
      </UFormField>
      <UFormField :label="t('filters.age')">
        <USelect
          :model-value="filters.age"
          :items="ages"
          :aria-label="t('filters.age')"
          class="w-full"
          @update:model-value="set('age', String($event))"
        />
      </UFormField>
    </div>
    <fieldset>
      <legend class="mb-2 text-sm font-semibold text-highlighted">
        {{ t('exercises.intensityLabel') }}
      </legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="i in intensities"
          :key="i.value"
          type="button"
          class="min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors"
          :class="chip(filters.intensity === i.value)"
          :aria-pressed="filters.intensity === i.value"
          @click="set('intensity', i.value)"
        >
          {{ i.label }}
        </button>
      </div>
    </fieldset>
    <div>
      <label for="ex-players" class="mb-2 block text-sm font-semibold text-highlighted">
        {{ t('exercises.playersLabel') }}
      </label>
      <div class="flex items-center gap-2">
        <UButton
          icon="i-lucide-minus"
          color="neutral"
          variant="outline"
          class="size-11 justify-center"
          :aria-label="t('exercises.fewerPlayers')"
          :disabled="!filters.players"
          @click="step(-1)"
        />
        <UInput
          id="ex-players"
          v-model="players"
          type="number"
          min="1"
          inputmode="numeric"
          :placeholder="t('exercises.anyPlayers')"
          class="flex-1"
          :ui="{ base: 'text-center font-mono' }"
        />
        <UButton
          icon="i-lucide-plus"
          color="neutral"
          variant="outline"
          class="size-11 justify-center"
          :aria-label="t('exercises.morePlayers')"
          @click="step(1)"
        />
      </div>
    </div>
    <fieldset>
      <legend class="mb-2 text-sm font-semibold text-highlighted">
        {{ t('exercises.durationLabel') }}
      </legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="d in durations"
          :key="d.value"
          type="button"
          class="min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors"
          :class="chip(duration === d.value)"
          :aria-pressed="duration === d.value"
          @click="set('maxDuration', d.value === 'all' ? null : Number(d.value))"
        >
          {{ d.label }}
        </button>
      </div>
    </fieldset>
  </div>
</template>
