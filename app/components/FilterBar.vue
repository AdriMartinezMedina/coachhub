<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

const props = defineProps<{ entries: ContentEntry[] }>()
const text = defineModel<string>('text', { default: '' })
const level = defineModel<string>('level', { default: 'all' })
const age = defineModel<string>('age', { default: 'all' })
const { t } = useI18n()

const levels = computed(() => [
  { label: t('filters.allLevels'), value: 'all' },
  ...(['basic', 'intermediate', 'advanced'] as const).map((l) => ({
    label: t(`level.${l}`),
    value: l,
  })),
])
const ages = computed(() => {
  const set = new Set(props.entries.flatMap((e) => e.ageGroups))
  return [
    { label: t('filters.allAges'), value: 'all' },
    ...[...set].map((a) => ({ label: t(`ages.${a}`), value: a })),
  ]
})
</script>

<template>
  <div class="flex flex-col gap-2 sm:flex-row" role="group" :aria-label="t('filters.label')">
    <UInput
      v-model="text"
      icon="i-lucide-filter"
      :placeholder="t('filters.text')"
      :aria-label="t('filters.text')"
      class="flex-1"
    />
    <USelect v-model="level" :items="levels" :aria-label="t('filters.level')" class="sm:w-44" />
    <USelect v-model="age" :items="ages" :aria-label="t('filters.age')" class="sm:w-44" />
  </div>
</template>
