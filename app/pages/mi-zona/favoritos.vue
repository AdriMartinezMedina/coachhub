<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const store = useUserDataStore()
const { data: entries, pending } = useContentEntries(() => store.favorites)
useSeoMeta({ title: () => `${t('zone.favorites')} · ${t('app.name')}` })
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.favorites') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('zone.favorites') }}</h1>
    <ListSkeleton v-if="pending && !entries.length" />
    <EmptyState
      v-else-if="!entries.length"
      icon="i-lucide-heart"
      :title="t('zone.noFavorites')"
      :description="t('zone.noFavoritesHint')"
    />
    <div v-else class="grid gap-3 sm:grid-cols-2">
      <ContentCard v-for="e in entries" :key="e.path" :entry="e" />
    </div>
  </section>
</template>
