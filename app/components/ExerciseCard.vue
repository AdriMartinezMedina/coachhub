<script setup lang="ts">
import type { ExerciseEntry } from '~/types/exercise'

defineProps<{ entry: ExerciseEntry }>()
const { t } = useI18n()
</script>

<template>
  <article class="card-link relative flex h-full flex-col gap-3 p-4">
    <div class="flex items-start gap-3">
      <span
        class="size-14 flex-none overflow-hidden rounded-xl bg-primary-soft md:size-16"
        :class="entry.diagram ? '' : 'grid place-items-center text-primary'"
      >
        <ExerciseDiagram v-if="entry.diagram" :diagram="entry.diagram" :label="entry.title" thumb />
        <UIcon v-else :name="contentSections.exercises.icon" class="size-6" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-medium text-muted">
          {{ t(`exercises.category.${entry.category}`) }}
        </p>
        <h3 class="text-[17px] leading-6 font-semibold">
          <NuxtLink :to="contentPathToRoute(entry.path)" class="stretched-link">
            {{ entry.title }}
          </NuxtLink>
        </h3>
        <p class="mt-1 line-clamp-2 text-sm text-muted">{{ entry.summary }}</p>
      </div>
    </div>
    <ul
      class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-muted"
    >
      <li>
        <UBadge :label="t(`level.${entry.level}`)" color="primary" variant="subtle" />
      </li>
      <li class="flex items-center gap-1.5">
        <UIcon name="i-lucide-users" class="size-4" />
        {{ entry.players.min }}–{{ entry.players.max }}
      </li>
      <li class="flex items-center gap-1.5">
        <UIcon name="i-lucide-clock" class="size-4" />
        {{ t('exercises.minutes', { n: entry.durationMin }) }}
      </li>
      <li class="flex items-center gap-1.5">
        <UIcon name="i-lucide-flame" class="size-4" />
        {{ t(`exercises.intensity.${entry.intensity}`) }}
      </li>
    </ul>
  </article>
</template>
