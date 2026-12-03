<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const store = useUserDataStore()
const { data } = useContentIndex()

const items = computed(() => {
  const all = Object.values(data.value ?? {})
    .flat()
    .filter((e) => sectionFromContentPath(e.path) && sectionFromContentPath(e.path) !== 'glossary')
    .map((e) => ({
      ...e,
      tags: e.tags ?? [],
      ageGroups: e.ageGroups ?? [],
      related: e.related ?? [],
    }))
  return recommend(all, store.settings.ageGroup, store.favorites, 6)
})
</script>

<template>
  <section v-if="items.length" aria-labelledby="reco-title" class="space-y-3">
    <h2 id="reco-title" class="text-lg font-semibold">{{ t('home.recommended') }}</h2>
    <p class="text-sm text-muted">
      {{
        store.settings.ageGroup === 'all'
          ? t('home.recommendedAll')
          : t('home.recommendedFor', { age: t(`ages.${store.settings.ageGroup}`) })
      }}
    </p>
    <div class="grid gap-3 sm:grid-cols-2" data-testid="recommended">
      <ContentCard v-for="e in items" :key="e.path" :entry="e" />
    </div>
  </section>
</template>
