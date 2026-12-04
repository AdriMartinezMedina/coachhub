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
  <section v-if="items.length" aria-labelledby="reco-title" class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 id="reco-title" class="text-xl font-bold tracking-tight">
          {{ t('home.recommended') }}
        </h2>
        <p class="mt-0.5 text-sm text-muted">
          {{
            store.settings.ageGroup === 'all'
              ? t('home.recommendedAll')
              : t('home.recommendedFor', { age: t(`ages.${store.settings.ageGroup}`) })
          }}
        </p>
      </div>
      <UButton
        to="/mi-zona/ajustes"
        color="neutral"
        variant="ghost"
        trailing-icon="i-lucide-chevron-right"
      >
        <span class="md:hidden">{{ t('home.change') }}</span>
        <span class="hidden md:inline">{{ t('home.changeCategory') }}</span>
      </UButton>
    </div>
    <div
      class="scroll-x -mx-4 flex snap-x snap-mandatory gap-3 px-4 pb-1 md:mx-0 md:grid md:grid-cols-2 md:px-0 lg:grid-cols-3"
      data-testid="recommended"
    >
      <ContentCard
        v-for="e in items"
        :key="e.path"
        :entry="e"
        show-section
        class="w-[300px] shrink-0 snap-start md:w-auto"
      />
    </div>
  </section>
</template>
