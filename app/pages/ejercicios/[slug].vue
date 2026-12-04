<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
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

const notFound = computed(() => !pending.value && !page.value)

useSeoMeta({
  title: () =>
    page.value
      ? `${page.value.title} · ${t('app.name')}`
      : `${t('content.notFound')} · ${t('app.name')}`,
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
  ]
})
/** Una sola instancia de acciones y valoración (evita testids duplicados). */
const isDesktop = useMediaQuery('(min-width: 64rem)')
const ages = computed(() => sortAges(page.value?.ageGroups ?? []))
const updated = computed(() =>
  page.value ? new Date(page.value.updatedAt).toLocaleDateString(locale.value) : '',
)
const LEGEND = [
  { color: '#2563eb', key: 'player' },
  { color: '#dc2626', key: 'opponent' },
  { color: '#eab308', key: 'neutral' },
  { color: '#16a34a', key: 'gk' },
] as const
const LINES = [
  { key: 'pass', dash: '5 3', width: 2 },
  { key: 'run', dash: '1.5 3', width: 2.5 },
  { key: 'dribble', dash: undefined, width: 2 },
  { key: 'shot', dash: undefined, width: 4 },
] as const
</script>

<template>
  <article v-if="page">
    <PageHeader
      :title="page.title"
      :description="page.summary"
      :icon="contentSections.exercises.icon"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.exercises'), to: cfg.route },
        { label: page.title },
      ]"
    >
      <div class="flex flex-wrap items-center gap-1.5">
        <UBadge :label="t(`exercises.category.${page.category}`)" color="primary" />
        <UBadge :label="t(`level.${page.level}`)" color="primary" variant="subtle" />
      </div>
    </PageHeader>

    <div
      class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,720px)_320px] xl:justify-between"
    >
      <div class="min-w-0 space-y-6">
        <!-- Ficha y acciones antes del contenido en móvil/tablet -->
        <div v-if="!isDesktop" class="space-y-4">
          <dl class="grid grid-cols-2 gap-2 md:grid-cols-4">
            <div v-for="f in facts" :key="f.label" class="card p-3">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-muted">
                <UIcon :name="f.icon" class="size-4" /> {{ f.label }}
              </dt>
              <dd class="mt-1 font-mono text-lg leading-6 font-bold text-highlighted">
                {{ f.value }}
              </dd>
            </div>
            <div class="card p-3">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-muted">
                <UIcon name="i-lucide-ruler" class="size-4" /> {{ t('exercises.space') }}
              </dt>
              <dd class="mt-1 text-sm leading-snug font-semibold text-highlighted">
                {{ page.space }}
              </dd>
            </div>
          </dl>
          <SaveActions :path="page.path" />
        </div>

        <section
          v-if="page.diagram"
          class="card -mx-4 overflow-hidden rounded-none border-x-0 md:mx-0 md:rounded-2xl md:border-x"
          aria-labelledby="ex-diagram"
        >
          <h2 id="ex-diagram" class="sr-only">{{ t('exercises.diagram') }}</h2>
          <div class="bg-[#4ade80] p-2 md:p-3">
            <ExerciseDiagram
              :diagram="page.diagram"
              :label="t('exercises.diagramLabel', { title: page.title })"
            />
          </div>
          <div
            class="flex flex-wrap gap-x-4 gap-y-2 p-4 text-xs font-medium text-toned"
            :aria-label="t('exercises.legendLabel')"
          >
            <span v-for="l in LEGEND" :key="l.key" class="inline-flex items-center gap-1.5">
              <span
                class="size-3 rounded-full ring-2 ring-white"
                :style="{ background: l.color }"
              />
              {{ t(`exercises.legendItems.${l.key}`) }}
            </span>
            <span v-for="l in LINES" :key="l.key" class="inline-flex items-center gap-1.5">
              <svg width="22" height="8" aria-hidden="true">
                <line
                  x1="1"
                  y1="4"
                  x2="21"
                  y2="4"
                  stroke="currentColor"
                  :stroke-width="l.width"
                  :stroke-dasharray="l.dash"
                  stroke-linecap="round"
                />
              </svg>
              {{ t(`exercises.legendItems.${l.key}`) }}
            </span>
          </div>
        </section>

        <section class="rounded-2xl bg-primary-soft p-5" aria-labelledby="ex-objective">
          <h2 id="ex-objective" class="eyebrow flex items-center gap-2 text-primary">
            <UIcon name="i-lucide-target" class="size-4" />
            {{ t('exercises.objective') }}
          </h2>
          <p class="mt-2 text-lg leading-7 font-semibold text-highlighted">{{ page.objective }}</p>
        </section>

        <div class="prose-content space-y-3">
          <ContentRenderer :value="page" />
        </div>

        <section v-if="page.video" class="space-y-2">
          <h2 class="text-xl font-bold">{{ t('exercises.video') }}</h2>
          <ExerciseVideo :id="page.video" :title="page.title" />
        </section>

        <div v-if="!isDesktop" class="space-y-4">
          <section v-if="page.material.length" class="space-y-2">
            <h2 class="eyebrow text-muted">{{ t('exercises.material') }}</h2>
            <ul class="flex flex-wrap gap-2">
              <li v-for="m in page.material" :key="m"><TagChip :label="m" /></li>
            </ul>
          </section>
          <RatingStars :path="page.path" />
          <p class="text-xs text-muted">{{ t('content.updated') }}: {{ updated }}</p>
        </div>

        <RelatedContent :paths="page.related" />
      </div>

      <aside v-if="isDesktop">
        <div class="sticky top-24 space-y-4">
          <div class="card space-y-5 p-5">
            <h2 class="eyebrow text-muted">{{ t('content.sheet') }}</h2>
            <dl class="grid grid-cols-2 gap-2">
              <div v-for="f in facts" :key="f.label" class="rounded-xl bg-elevated p-3">
                <dt class="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <UIcon :name="f.icon" class="size-4" /> {{ f.label }}
                </dt>
                <dd class="mt-1 font-mono text-[22px] leading-7 font-bold text-highlighted">
                  {{ f.value }}
                </dd>
              </div>
              <div class="rounded-xl bg-elevated p-3">
                <dt class="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <UIcon name="i-lucide-ruler" class="size-4" /> {{ t('exercises.space') }}
                </dt>
                <dd class="mt-1 leading-snug font-semibold text-highlighted">{{ page.space }}</dd>
              </div>
            </dl>
            <div v-if="ages.length" class="space-y-2">
              <h3 class="text-sm font-semibold">{{ t('filters.age') }}</h3>
              <ul class="flex flex-wrap gap-1.5">
                <li v-for="a in ages" :key="a"><TagChip :label="t(`ages.${a}`)" /></li>
              </ul>
            </div>
            <div v-if="page.material.length" class="space-y-2">
              <h3 class="text-sm font-semibold">{{ t('exercises.material') }}</h3>
              <ul class="space-y-1 text-sm text-toned">
                <li v-for="m in page.material" :key="m" class="flex items-center gap-2">
                  <UIcon name="i-lucide-check" class="size-4 text-primary" /> {{ m }}
                </li>
              </ul>
            </div>
            <SaveActions :path="page.path" vertical />
          </div>
          <div class="card space-y-2 p-5">
            <RatingStars :path="page.path" />
            <p class="text-xs text-muted">{{ t('content.updated') }}: {{ updated }}</p>
          </div>
        </div>
      </aside>
    </div>
  </article>

  <section v-else-if="notFound" class="mx-auto max-w-xl py-10">
    <EmptyState
      icon="i-lucide-file-question"
      :title="t('content.notFound')"
      :description="t('content.notFoundHint')"
      heading="h1"
    >
      <UButton :to="cfg.route" icon="i-lucide-arrow-left">
        {{ t('content.backTo', { section: t('nav.exercises') }) }}
      </UButton>
    </EmptyState>
  </section>
  <ListSkeleton v-else :count="2" />
</template>
