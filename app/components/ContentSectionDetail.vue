<script setup lang="ts">
import type { ContentEntry, ContentSectionKey } from '~/types/content'

const props = defineProps<{ section: ContentSectionKey }>()
const { t, locale } = useI18n()
const route = useRoute()
const cfg = contentSections[props.section]

type PageQuery = {
  path: (p: string) => { first: () => Promise<(ContentEntry & Record<string, unknown>) | null> }
}

const contentPath = computed(() => `${cfg.contentPrefix}/${String(route.params.slug)}`)
const { data: page, pending } = await useAsyncData(
  () => `page-${contentPath.value}`,
  () =>
    (queryCollection(cfg.collection as 'methodologies') as unknown as PageQuery)
      .path(contentPath.value)
      .first(),
  { watch: [contentPath] },
)

watchEffect(() => {
  if (!pending.value && !page.value) {
    throw createError({ statusCode: 404, statusMessage: t('content.notFound'), fatal: true })
  }
})

useSeoMeta({
  title: () => (page.value ? `${page.value.title} · ${t('app.name')}` : t('app.name')),
  description: () => page.value?.summary,
  ogTitle: () => page.value?.title,
  ogDescription: () => page.value?.summary,
  ogType: 'article',
})
</script>

<template>
  <article v-if="page" class="space-y-6">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t(`nav.${section}`), to: cfg.route },
        { label: page.title },
      ]"
    />
    <header class="space-y-3">
      <h1 class="text-3xl font-bold">{{ page.title }}</h1>
      <p class="text-lg text-muted">{{ page.summary }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <UBadge :label="t(`level.${page.level}`)" color="primary" variant="subtle" />
        <TagChip v-for="a in page.ageGroups" :key="a" :label="t(`ages.${a}`)" />
        <TagChip v-for="tag in page.tags" :key="tag" :label="`#${tag}`" />
      </div>
      <p class="text-xs text-muted">
        {{ t('content.updated') }}: {{ new Date(page.updatedAt).toLocaleDateString(locale) }}
      </p>
      <SaveActions :path="page.path" />
    </header>
    <div class="prose-content space-y-3">
      <ContentRenderer :value="page" />
    </div>
    <RelatedContent :paths="page.related" />
  </article>
  <ListSkeleton v-else :count="2" />
</template>
