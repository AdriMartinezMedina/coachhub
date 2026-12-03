<script setup lang="ts">
import type { ContentSectionKey } from '~/types/content'
import type { SearchDoc } from '~/utils/search'

const { t } = useI18n()
const route = useRoute()
const term = computed(() => String(route.query.q ?? ''))
const results = ref<Partial<Record<ContentSectionKey, SearchDoc[]>>>({})
const loading = ref(false)

watch(
  term,
  async (q) => {
    loading.value = true
    results.value = await searchContent(q)
    loading.value = false
  },
  { immediate: true },
)

const groups = computed(() => contentSectionKeys.filter((k) => results.value[k]?.length))
useHead({ title: () => `${t('search.title')} · ${t('app.name')}` })
</script>

<template>
  <section class="space-y-6">
    <h1 class="text-2xl font-bold">{{ t('search.title') }}</h1>
    <p v-if="term" class="text-muted">{{ t('search.resultsFor', { term }) }}</p>
    <ListSkeleton v-if="loading" :count="2" />
    <EmptyState v-else-if="!term" icon="i-lucide-search" :title="t('search.typeSomething')" />
    <EmptyState
      v-else-if="!groups.length"
      :title="t('search.noResults')"
      :description="t('content.emptyHint')"
    />
    <template v-else>
      <section v-for="key in groups" :key="key" class="space-y-3">
        <h2 class="flex items-center gap-2 text-lg font-semibold">
          <UIcon :name="contentSections[key].icon" class="size-5 text-primary" />
          {{ t(`nav.${key}`) }}
          <UBadge :label="String(results[key]?.length)" color="neutral" variant="subtle" />
        </h2>
        <ul class="space-y-2">
          <li v-for="doc in results[key]" :key="doc.path">
            <NuxtLink
              :to="contentPathToRoute(doc.path)"
              class="block min-h-11 rounded-lg border border-default p-3 hover:border-primary"
            >
              <span class="font-medium">{{ doc.title }}</span>
              <span class="block text-sm text-muted">{{ doc.summary }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
