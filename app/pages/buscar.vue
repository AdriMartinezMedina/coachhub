<script setup lang="ts">
import type { ContentSectionKey } from '~/types/content'
import type { SearchDoc } from '~/utils/search'

const { t } = useI18n()
const route = useRoute()
const term = computed(() => String(route.query.q ?? ''))
const results = ref<Partial<Record<ContentSectionKey, SearchDoc[]>>>({})
const loading = ref(false)
const expanded = ref<Set<ContentSectionKey>>(new Set())
const MOBILE_LIMIT = 3

watch(
  term,
  async (q) => {
    loading.value = true
    expanded.value = new Set()
    results.value = await searchContent(q)
    loading.value = false
  },
  { immediate: true },
)

const groups = computed(() => contentSectionKeys.filter((k) => results.value[k]?.length))
const total = computed(() => groups.value.reduce((n, k) => n + (results.value[k]?.length ?? 0), 0))
const suggestions = ['rondo', 'presión', 'portero', 'calentamiento']

/** Parte el texto para resaltar el término (sin distinguir mayúsculas ni tildes). */
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
function highlight(text: string): { text: string; hit: boolean }[] {
  const q = fold(term.value.trim())
  if (!q) return [{ text, hit: false }]
  const folded = fold(text)
  const parts: { text: string; hit: boolean }[] = []
  let from = 0
  for (let i = folded.indexOf(q); i !== -1; i = folded.indexOf(q, from)) {
    if (i > from) parts.push({ text: text.slice(from, i), hit: false })
    parts.push({ text: text.slice(i, i + q.length), hit: true })
    from = i + q.length
  }
  if (from < text.length) parts.push({ text: text.slice(from), hit: false })
  return parts
}

function toggle(key: ContentSectionKey) {
  const next = new Set(expanded.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expanded.value = next
}
useHead({ title: () => `${t('search.title')} · ${t('app.name')}` })
</script>

<template>
  <section class="mx-auto max-w-[840px]">
    <PageHeader
      :title="term ? t('search.resultsFor', { term }) : t('search.title')"
      :description="
        term && !loading && groups.length
          ? t('search.summary', { n: total, s: groups.length })
          : undefined
      "
      icon="i-lucide-search"
    />

    <div v-if="loading" class="space-y-6" role="status" :aria-label="t('search.searching')">
      <div v-for="n in 2" :key="n" class="space-y-3">
        <USkeleton class="h-7 w-48" />
        <div class="card divide-y divide-default">
          <div v-for="m in 3" :key="m" class="space-y-2 p-4">
            <USkeleton class="h-4 w-1/2" />
            <USkeleton class="h-3 w-5/6" />
          </div>
        </div>
      </div>
    </div>

    <EmptyState
      v-else-if="!term"
      icon="i-lucide-search"
      :title="t('search.typeSomething')"
      :description="t('search.hint')"
    >
      <UButton
        v-for="s in suggestions"
        :key="s"
        :to="{ path: '/buscar', query: { q: s } }"
        color="neutral"
        variant="outline"
        class="rounded-full"
      >
        {{ s }}
      </UButton>
    </EmptyState>

    <EmptyState
      v-else-if="!groups.length"
      :title="t('search.noResults')"
      :description="t('content.emptyHint')"
    >
      <UButton to="/buscar" color="neutral" variant="soft" icon="i-lucide-x">
        {{ t('search.clear') }}
      </UButton>
    </EmptyState>

    <template v-else>
      <nav
        class="scroll-x -mx-4 mb-6 flex gap-2 px-4 md:mx-0 md:flex-wrap md:px-0"
        :aria-label="t('search.jumpTo')"
      >
        <a
          v-for="key in groups"
          :key="key"
          :href="`#grupo-${key}`"
          class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-accented bg-default px-4 text-sm font-semibold text-highlighted hover:border-primary"
        >
          {{ t(`nav.${key}`) }}
          <span class="font-mono text-xs text-muted">{{ results[key]?.length }}</span>
        </a>
      </nav>

      <div class="space-y-8">
        <section
          v-for="key in groups"
          :id="`grupo-${key}`"
          :key="key"
          class="scroll-mt-24 space-y-3"
        >
          <div class="flex items-center gap-3">
            <span class="icon-tile size-8 rounded-lg">
              <UIcon :name="contentSections[key].icon" class="size-4" />
            </span>
            <h2 class="text-lg font-bold tracking-tight">{{ t(`nav.${key}`) }}</h2>
            <span class="rounded-full bg-elevated px-2 font-mono text-xs font-semibold text-toned">
              {{ results[key]?.length }}
            </span>
            <UButton
              :to="contentSections[key].route"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-chevron-right"
              class="ml-auto hidden md:inline-flex"
            >
              {{ t('search.seeAllIn', { section: t(`nav.${key}`) }) }}
            </UButton>
          </div>
          <ul class="card divide-y divide-default overflow-hidden">
            <li
              v-for="(doc, i) in results[key]"
              :key="doc.path"
              :class="i >= MOBILE_LIMIT && !expanded.has(key) ? 'max-md:hidden' : ''"
            >
              <NuxtLink
                :to="contentPathToRoute(doc.path)"
                class="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-elevated focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span class="min-w-0 flex-1">
                  <span class="block font-semibold text-highlighted">
                    <template v-for="(p, j) in highlight(doc.title)" :key="j">
                      <mark v-if="p.hit" class="rounded bg-primary-soft px-0.5 text-inherit">{{
                        p.text
                      }}</mark>
                      <template v-else>{{ p.text }}</template>
                    </template>
                  </span>
                  <span class="line-clamp-2 text-sm text-muted md:line-clamp-1">
                    {{ doc.summary }}
                  </span>
                </span>
                <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
              </NuxtLink>
            </li>
          </ul>
          <UButton
            v-if="(results[key]?.length ?? 0) > MOBILE_LIMIT"
            color="neutral"
            variant="soft"
            block
            class="md:hidden"
            :trailing-icon="expanded.has(key) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
            @click="toggle(key)"
          >
            {{
              expanded.has(key)
                ? t('search.seeLess')
                : t('search.seeMore', { n: results[key]?.length, section: t(`nav.${key}`) })
            }}
          </UButton>
        </section>
      </div>
    </template>
  </section>
</template>
