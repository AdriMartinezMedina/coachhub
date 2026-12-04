<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { ContentEntry, ContentSectionKey } from '~/types/content'

const props = defineProps<{ section: ContentSectionKey }>()
const { t, locale } = useI18n()
const route = useRoute()
const cfg = contentSections[props.section]

type Page = ContentEntry & { body?: MinimarkBody } & Record<string, unknown>
type PageQuery = { path: (p: string) => { first: () => Promise<Page | null> } }

const contentPath = computed(() => `${cfg.contentPrefix}/${String(route.params.slug)}`)
const { data: page, pending } = await useAsyncData(
  () => `page-${contentPath.value}`,
  () =>
    (queryCollection(cfg.collection as 'methodologies') as unknown as PageQuery)
      .path(contentPath.value)
      .first(),
  { watch: [contentPath] },
)
/** El lateral solo existe en xl: así no se duplican las acciones (ni sus testids). */
const isWide = useMediaQuery('(min-width: 80rem)')
const notFound = computed(() => !pending.value && !page.value)

const sectionLabel = computed(() => t(`nav.${props.section}`))
const crumbs = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: sectionLabel.value, to: cfg.route },
  ...(page.value ? [{ label: page.value.title }] : []),
])
const ages = computed(() => ageRange(page.value?.ageGroups ?? [], (a) => t(`ages.${a}`)))
const minutes = computed(() => readingMinutes(page.value?.body))
const updated = computed(() =>
  page.value ? new Date(page.value.updatedAt).toLocaleDateString(locale.value) : '',
)
const toc = computed(() => (page.value?.body?.toc?.links ?? []).filter((l) => l.depth === 2))

/* Imprevistos: la decisión recomendada va primero, el resto en secciones con icono. */
const isSituation = props.section === 'matchSituations'
const SECTION_ICONS: Record<string, { icon: string; tone?: string }> = {
  situacion: { icon: 'i-lucide-info' },
  senales: { icon: 'i-lucide-eye' },
  opciones: { icon: 'i-lucide-list-checks' },
  'errores-a-evitar': { icon: 'i-lucide-circle-x', tone: 'bg-error/10 text-error' },
}
/** Los ids de los h2 conservan tildes («situación»): se comparan sin ellas. */
const plain = (id: string) => id.normalize('NFD').replace(/\p{Diacritic}/gu, '')
const sectionIcon = (id: string) => SECTION_ICONS[plain(id)]
const situation = computed(() => {
  if (!isSituation || !page.value?.body) return null
  const all = splitSections(page.value.body)
  const decision = all.find((s) => plain(s.id) === 'decision-recomendada')
  return { decision, rest: all.filter((s) => s !== decision) }
})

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
</script>

<template>
  <article v-if="page">
    <PageHeader
      :title="page.title"
      :description="page.summary"
      :icon="cfg.icon"
      :breadcrumbs="crumbs"
    >
      <div class="flex flex-wrap items-center gap-1.5">
        <UBadge :label="t(`level.${page.level}`)" color="primary" variant="subtle" />
        <TagChip v-if="ages" :label="ages" />
        <span class="inline-flex items-center gap-1 px-1 text-sm text-muted">
          <UIcon name="i-lucide-clock" class="size-4" />
          {{ t('content.readingTime', { n: minutes }) }}
        </span>
      </div>
    </PageHeader>

    <!-- md/lg: tira de ficha + acciones (en xl van al lateral) -->
    <div class="mb-6 space-y-3 xl:hidden">
      <dl class="card hidden grid-cols-3 divide-x divide-default md:grid">
        <div class="px-4 py-3">
          <dt class="text-xs text-muted">{{ t('filters.level') }}</dt>
          <dd class="font-semibold text-highlighted">{{ t(`level.${page.level}`) }}</dd>
        </div>
        <div class="px-4 py-3">
          <dt class="text-xs text-muted">{{ t('filters.age') }}</dt>
          <dd class="font-semibold text-highlighted">{{ ages || '—' }}</dd>
        </div>
        <div class="px-4 py-3">
          <dt class="text-xs text-muted">{{ t('content.updated') }}</dt>
          <dd class="font-semibold text-highlighted">{{ updated }}</dd>
        </div>
      </dl>
    </div>

    <div class="grid gap-8 xl:grid-cols-[minmax(0,720px)_320px] xl:justify-between">
      <div class="min-w-0 space-y-8">
        <SaveActions v-if="!isWide" :path="page.path" />

        <template v-if="situation">
          <section
            v-if="situation.decision"
            :aria-labelledby="situation.decision.id"
            class="rounded-3xl bg-primary-soft p-5 md:p-6"
          >
            <h2 :id="situation.decision.id" class="eyebrow flex items-center gap-2 text-primary">
              <UIcon name="i-lucide-badge-check" class="size-4" />
              {{ t('content.decision') }}
            </h2>
            <div class="decision mt-2 text-xl leading-7 font-[650] text-highlighted">
              <ContentRenderer
                :value="{ ...page, body: bodyWith(page.body!, situation.decision.nodes) }"
              />
            </div>
          </section>
          <section
            v-for="s in situation.rest"
            :key="s.id || 'intro'"
            :aria-labelledby="s.id || undefined"
            class="flex gap-4"
          >
            <span v-if="s.id" class="icon-tile size-10" :class="sectionIcon(s.id)?.tone">
              <UIcon :name="sectionIcon(s.id)?.icon ?? 'i-lucide-circle'" class="size-5" />
            </span>
            <div class="prose-content min-w-0 flex-1 [&_p:first-child]:mt-0">
              <h2 v-if="s.id" :id="s.id" class="!mt-1.5">{{ s.title }}</h2>
              <ContentRenderer :value="{ ...page, body: bodyWith(page.body!, s.nodes) }" />
            </div>
          </section>
        </template>
        <div v-else class="prose-content space-y-3">
          <ContentRenderer :value="page" />
        </div>

        <section v-if="page.tags.length" class="space-y-2">
          <h2 class="eyebrow text-muted">{{ t('content.tags') }}</h2>
          <ul class="flex flex-wrap gap-2">
            <li v-for="tag in page.tags" :key="tag">
              <NuxtLink
                :to="{ path: '/buscar', query: { q: tag } }"
                class="inline-flex min-h-11 items-center rounded-full border border-default bg-default px-4 text-sm font-medium hover:border-primary hover:text-primary"
              >
                #{{ tag }}
              </NuxtLink>
            </li>
          </ul>
        </section>

        <RelatedContent v-if="!isWide" :paths="page.related" />
      </div>

      <aside v-if="isWide">
        <div class="sticky top-24 space-y-4">
          <div class="card space-y-4 p-5">
            <h2 class="eyebrow text-muted">{{ t('content.sheet') }}</h2>
            <dl class="space-y-3 text-sm">
              <div>
                <dt class="text-muted">{{ t('filters.level') }}</dt>
                <dd class="font-semibold text-highlighted">{{ t(`level.${page.level}`) }}</dd>
              </div>
              <div v-if="ages">
                <dt class="text-muted">{{ t('filters.age') }}</dt>
                <dd class="font-semibold text-highlighted">{{ ages }}</dd>
              </div>
              <div>
                <dt class="text-muted">{{ t('content.updated') }}</dt>
                <dd class="font-semibold text-highlighted">{{ updated }}</dd>
              </div>
            </dl>
            <SaveActions :path="page.path" vertical />
          </div>
          <nav v-if="toc.length > 1" class="card p-5" :aria-label="t('content.onThisPage')">
            <h2 class="eyebrow mb-2 text-muted">{{ t('content.onThisPage') }}</h2>
            <ul class="-mx-2 text-sm">
              <li v-for="l in toc" :key="l.id">
                <a
                  :href="`#${l.id}`"
                  class="flex min-h-10 items-center rounded-lg px-2 text-toned hover:bg-elevated hover:text-primary"
                >
                  {{ l.text }}
                </a>
              </li>
            </ul>
          </nav>
          <RelatedContent :paths="page.related" variant="rows" class="card p-5" />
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
        {{ t('content.backTo', { section: sectionLabel }) }}
      </UButton>
      <UButton to="/buscar" color="neutral" variant="outline" icon="i-lucide-search">
        {{ t('content.search') }}
      </UButton>
    </EmptyState>
  </section>

  <div v-else class="space-y-4" aria-busy="true">
    <span class="sr-only" role="status">{{ t('content.loading') }}</span>
    <USkeleton class="h-14 w-2/3 rounded-2xl" />
    <USkeleton class="h-5 w-full max-w-xl" />
    <USkeleton class="h-64 w-full max-w-3xl rounded-2xl" />
  </div>
</template>

<style scoped>
.decision :deep(p) {
  margin: 0;
}
.decision :deep(strong) {
  color: var(--ui-primary);
}
</style>
