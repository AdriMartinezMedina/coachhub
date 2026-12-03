<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

defineProps<{ entries: ContentEntry[]; pending?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <ListSkeleton v-if="pending" />
  <EmptyState
    v-else-if="!entries.length"
    :title="t('content.empty')"
    :description="t('content.emptyHint')"
  />
  <div v-else class="grid gap-3 sm:grid-cols-2">
    <ContentCard v-for="entry in entries" :key="entry.path" :entry="entry" />
  </div>
</template>
