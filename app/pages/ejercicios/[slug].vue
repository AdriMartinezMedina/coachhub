<script setup lang="ts">
import { useAnalyticsStore } from '~/stores/analytics'
import type { ExerciseEntry } from '~/types/exercise'

const { t, locale } = useI18n()
const route = useRoute()
const cfg = contentSections.exercises

type PageQuery = { path: (p: string) => { first: () => Promise<ExerciseEntry | null> } }

const contentPath = computed(() => `${cfg.contentPrefix}/${String(route.params.slug)}`)
const { data: page, pending } = await useAsyncData(
  () => `page-${contentPath.value}`,
  () => (queryCollection('exercises') as unknown as PageQuery).path(contentPath.value).first(),
  { watch: [contentPath] },
)

const analytics = useAnalyticsStore()
watch(
  () => page.value?.path,
  (path) => path && analytics.track('exercise_view', { path }),
  { immediate: true },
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

const facts = computed(() => {
  const p = page.value
  if (!p) return []
  return [
    {
      icon: 'i-lucide-users',
      label: t('exercises.playersLabel'),
      value: `${p.players.min}–${p.players.max}`,
    },
    {
      icon: 'i-lucide-clock',
      label: t('exercises.durationLabel'),
      value: t('exercises.minutes', { n: p.durationMin }),
    },
    {
      icon: 'i-lucide-flame',
      label: t('exercises.intensityLabel'),
      value: t(`exercises.intensity.${p.intensity}`),
    },
    { icon: 'i-lucide-ruler', label: t('exercises.space'), value: p.space },
  ]
})
</script>

<template>
  <article v-if="page" class="space-y-6">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.exercises'), to: cfg.route },
        { label: page.title },
      ]"
    />
    <header class="space-y-3">
      <h1 class="text-3xl font-bold">{{ page.title }}</h1>
      <p class="text-lg text-muted">{{ page.summary }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <UBadge :label="t(`exercises.category.${page.category}`)" color="primary" />
        <UBadge :label="t(`level.${page.level}`)" color="primary" variant="subtle" />
        <TagChip v-for="a in page.ageGroups" :key="a" :label="t(`ages.${a}`)" />
        <TagChip v-for="tag in page.tags" :key="tag" :label="`#${tag}`" />
      </div>
      <SaveActions :path="page.path" />
      <RatingStars :path="page.path" />
    </header>

    <dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="f in facts" :key="f.label" class="rounded-lg border border-default p-3">
        <dt class="flex items-center gap-1 text-xs text-muted">
          <UIcon :name="f.icon" class="size-4" /> {{ f.label }}
        </dt>
        <dd class="font-medium">{{ f.value }}</dd>
      </div>
    </dl>

    <section class="space-y-1">
      <h2 class="text-xl font-semibold">{{ t('exercises.objective') }}</h2>
      <p>{{ page.objective }}</p>
    </section>

    <section v-if="page.material.length" class="space-y-1">
      <h2 class="text-xl font-semibold">{{ t('exercises.material') }}</h2>
      <ul class="flex flex-wrap gap-2">
        <TagChip v-for="m in page.material" :key="m" :label="m" />
      </ul>
    </section>

    <section v-if="page.video" class="space-y-2">
      <h2 class="text-xl font-semibold">{{ t('exercises.video') }}</h2>
      <ExerciseVideo :id="page.video" :title="page.title" />
    </section>

    <section v-if="page.diagram" class="space-y-2">
      <h2 class="text-xl font-semibold">{{ t('exercises.diagram') }}</h2>
      <ExerciseDiagram
        :diagram="page.diagram"
        :label="t('exercises.diagramLabel', { title: page.title })"
      />
      <p class="text-xs text-muted">{{ t('exercises.legend') }}</p>
    </section>

    <div class="prose-content space-y-3">
      <ContentRenderer :value="page" />
    </div>
    <p class="text-xs text-muted">
      {{ t('content.updated') }}: {{ new Date(page.updatedAt).toLocaleDateString(locale) }}
    </p>
    <RelatedContent :paths="page.related" />
  </article>
  <ListSkeleton v-else :count="2" />
</template>
