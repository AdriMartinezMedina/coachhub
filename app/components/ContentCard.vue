<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

defineProps<{
  entry: Pick<ContentEntry, 'path' | 'title' | 'summary' | 'tags' | 'level'>
  icon?: string
}>()
const { t } = useI18n()
</script>

<template>
  <NuxtLink
    :to="contentPathToRoute(entry.path)"
    class="flex min-h-11 flex-col gap-2 rounded-lg border border-default p-4 transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
  >
    <div class="flex items-start justify-between gap-2">
      <h3 class="font-semibold">{{ entry.title }}</h3>
      <UBadge :label="t(`level.${entry.level}`)" color="primary" variant="subtle" />
    </div>
    <p class="line-clamp-2 text-sm text-muted">{{ entry.summary }}</p>
    <div v-if="entry.tags.length" class="mt-auto flex flex-wrap gap-1">
      <TagChip v-for="tag in entry.tags.slice(0, 3)" :key="tag" :label="tag" />
    </div>
  </NuxtLink>
</template>
