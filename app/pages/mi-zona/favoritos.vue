<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const store = useUserDataStore()
const { data: entries, pending } = useContentEntries(() => store.favorites)
useSeoMeta({ title: () => `${t('zone.favorites')} · ${t('app.name')}` })
</script>

<template>
  <section>
    <PageHeader
      :title="t('zone.favorites')"
      :description="
        store.favorites.length ? t('zone.favoritesCount', { n: store.favorites.length }) : undefined
      "
      icon="i-lucide-heart"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.favorites') },
      ]"
    />
    <ListSkeleton v-if="pending && !entries.length" :count="3" />
    <EmptyState
      v-else-if="!entries.length"
      icon="i-lucide-heart"
      :title="t('zone.noFavorites')"
      :description="t('zone.noFavoritesHint')"
    >
      <UButton to="/ejercicios" color="primary" variant="soft" icon="i-lucide-dumbbell">
        {{ t('zone.exploreExercises') }}
      </UButton>
    </EmptyState>
    <div v-else class="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
      <ContentCard v-for="e in entries" :key="e.path" :entry="e" show-section>
        <template #action>
          <UButton
            icon="i-lucide-heart"
            color="primary"
            variant="ghost"
            square
            class="size-11 justify-center"
            :ui="{ leadingIcon: 'fill-current' }"
            aria-pressed="true"
            :aria-label="t('zone.removeFavorite', { title: e.title })"
            @click="store.toggleFavorite(e.path)"
          />
        </template>
      </ContentCard>
    </div>
  </section>
</template>
