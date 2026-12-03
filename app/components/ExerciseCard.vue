<script setup lang="ts">
import type { ExerciseEntry } from '~/types/exercise'

defineProps<{ entry: ExerciseEntry }>()
const { t } = useI18n()
</script>

<template>
  <NuxtLink
    :to="contentPathToRoute(entry.path)"
    class="flex min-h-11 flex-col gap-2 rounded-lg border border-default p-4 transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
  >
    <div class="flex items-start justify-between gap-2">
      <h3 class="font-semibold">{{ entry.title }}</h3>
      <UBadge :label="t(`exercises.category.${entry.category}`)" color="primary" variant="subtle" />
    </div>
    <p class="line-clamp-2 text-sm text-muted">{{ entry.summary }}</p>
    <ul class="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      <li class="flex items-center gap-1">
        <UIcon name="i-lucide-users" class="size-4" />
        {{ entry.players.min }}–{{ entry.players.max }}
      </li>
      <li class="flex items-center gap-1">
        <UIcon name="i-lucide-clock" class="size-4" />
        {{ t('exercises.minutes', { n: entry.durationMin }) }}
      </li>
      <li class="flex items-center gap-1">
        <UIcon name="i-lucide-flame" class="size-4" />
        {{ t(`exercises.intensity.${entry.intensity}`) }}
      </li>
      <li>{{ t(`level.${entry.level}`) }}</li>
    </ul>
  </NuxtLink>
</template>
