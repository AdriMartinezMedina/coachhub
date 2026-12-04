<script setup lang="ts">
import type { ContentEntry, ContentSectionKey } from '~/types/content'

const props = defineProps<{ section: ContentSectionKey }>()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const cfg = contentSections[props.section]
const { data, pending } = useSectionEntries(props.section)

const isGlossary = props.section === 'glossary'
const isSituations = props.section === 'matchSituations'
const isTactics = props.section === 'tactics'
/** Orden fijo de imprevistos: de lo más urgente a lo menos. */
const SITUATION_ORDER = [
  'lesion-de-jugador',
  'portero-lesionado-sin-suplente',
  'expulsion-propia',
  'conflicto-arbitro',
  'ir-perdiendo',
]

const q = (k: string) => (typeof route.query[k] === 'string' ? (route.query[k] as string) : '')
const text = ref(q('q'))
const level = ref(q('lvl') || 'all')
const age = ref(q('age') || 'all')
const tab = ref(q('tab') || 'all')

watch([text, level, age, tab], () => {
  const query: Record<string, string> = {}
  if (text.value.trim()) query.q = text.value.trim()
  if (level.value !== 'all') query.lvl = level.value
  if (age.value !== 'all') query.age = age.value
  if (tab.value !== 'all') query.tab = tab.value
  router.replace({ query })
})

const entries = computed<ContentEntry[]>(() => {
  const list = data.value ?? []
  if (!isSituations) return list
  const slug = (e: ContentEntry) => e.path.split('/').pop() ?? ''
  const rank = (e: ContentEntry) => {
    const i = SITUATION_ORDER.indexOf(slug(e))
    return i === -1 ? 99 : i
  }
  return [...list].sort((a, b) => rank(a) - rank(b))
})
const filtered = computed(() => {
  const s = text.value.trim().toLowerCase()
  return entries.value.filter(
    (e) =>
      (level.value === 'all' || e.level === level.value) &&
      (age.value === 'all' || e.ageGroups.includes(age.value) || !e.ageGroups.length) &&
      (!isTactics || tab.value === 'all' || e.category === tab.value) &&
      (!s || `${e.title} ${e.summary} ${e.tags.join(' ')}`.toLowerCase().includes(s)),
  )
})

/* Tácticas: pestañas por categoría y agrupación en «Todo». */
const TACTIC_GROUPS = ['system', 'phase', 'principle'] as const
const tacticTabs = computed(() => [
  { label: t('tactics.tabs.all'), value: 'all' },
  ...TACTIC_GROUPS.filter((g) => entries.value.some((e) => e.category === g)).map((g) => ({
    label: t(`tactics.tabs.${g}`),
    value: g,
  })),
])
const tacticGroups = computed(() =>
  TACTIC_GROUPS.map((g) => ({
    key: g,
    items: filtered.value.filter((e) => e.category === g),
  })).filter((g) => g.items.length),
)
/** «Sistema 1-4-3-3» → «4-3-3» para la baldosa. */
const formation = (e: ContentEntry) => /1-(\d(?:-\d)+)/.exec(e.title)?.[1]

/* Glosario: índice A–Z. */
const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('')
const initial = (e: ContentEntry) => {
  const c = e.title.charAt(0).toLocaleUpperCase('es')
  return c === 'Ñ' ? c : c.normalize('NFD').charAt(0)
}
const letterGroups = computed(() =>
  LETTERS.map((l) => ({ letter: l, items: filtered.value.filter((e) => initial(e) === l) })).filter(
    (g) => g.items.length,
  ),
)
const available = computed(() => new Set(letterGroups.value.map((g) => g.letter)))
function jump(letter: string) {
  document.getElementById(`letra-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const title = computed(() => t(`nav.${props.section}`))
useSeoMeta({
  title: () => `${title.value} · ${t('app.name')}`,
  description: () => t(`sections.${props.section}`),
  ogTitle: () => title.value,
  ogDescription: () => t(`sections.${props.section}`),
})
</script>

<template>
  <section>
    <PageHeader
      :title="title"
      :description="t(`sections.${section}`)"
      :icon="cfg.icon"
      :breadcrumbs="[{ label: t('nav.home'), to: '/' }, { label: title }]"
    />
    <div class="space-y-5">
      <SegmentedControl
        v-if="isTactics && tacticTabs.length > 2"
        v-model="tab"
        :items="tacticTabs"
        :label="t('tactics.tabs.label')"
        class="w-full sm:w-auto"
      />
      <FilterBar
        v-model:text="text"
        v-model:level="level"
        v-model:age="age"
        :entries="entries"
        :count="filtered.length"
        :show-level="!isGlossary && !isSituations"
        :show-age="!isGlossary"
        :placeholder="isSituations ? t('situations.placeholder') : undefined"
      />

      <nav
        v-if="isGlossary && !pending && entries.length"
        :aria-label="t('glossary.index')"
        class="scroll-x -mx-4 px-4 md:mx-0 md:px-0"
      >
        <ul class="flex gap-1.5 md:flex-wrap">
          <li v-for="l in LETTERS" :key="l">
            <button
              type="button"
              class="grid size-11 place-items-center rounded-xl font-mono font-bold transition-colors"
              :class="
                available.has(l)
                  ? 'bg-primary-soft text-primary hover:bg-primary hover:text-inverted'
                  : 'cursor-not-allowed text-dimmed opacity-55'
              "
              :disabled="!available.has(l)"
              @click="jump(l)"
            >
              {{ l }}
            </button>
          </li>
        </ul>
      </nav>

      <p class="text-sm font-medium text-muted" role="status">
        {{ t('content.count', filtered.length) }}
      </p>

      <ListSkeleton v-if="pending" />
      <EmptyState
        v-else-if="!filtered.length"
        icon="i-lucide-search-x"
        :title="t('content.empty')"
      />

      <!-- Glosario: una tarjeta con filas agrupadas por letra -->
      <div v-else-if="isGlossary" class="card divide-y divide-default overflow-hidden">
        <section
          v-for="g in letterGroups"
          :id="`letra-${g.letter}`"
          :key="g.letter"
          class="grid scroll-mt-24 grid-cols-[3rem_1fr] gap-x-2 px-4 py-3 md:grid-cols-[4rem_1fr] md:px-6"
        >
          <h2 class="pt-3 font-mono text-[28px] leading-none font-bold text-primary">
            {{ g.letter }}
          </h2>
          <ul class="divide-y divide-default">
            <li v-for="e in g.items" :key="e.path">
              <NuxtLink
                :to="contentPathToRoute(e.path)"
                class="group flex min-h-14 items-center gap-3 py-2"
              >
                <span class="min-w-0 flex-1">
                  <span class="block font-semibold text-highlighted group-hover:text-primary">{{
                    e.title
                  }}</span>
                  <span class="line-clamp-1 text-sm text-muted">{{ e.summary }}</span>
                </span>
                <UIcon name="i-lucide-chevron-right" class="size-5 flex-none text-dimmed" />
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>

      <!-- Imprevistos: filas grandes, pensadas para el banquillo -->
      <template v-else-if="isSituations">
        <ul class="grid gap-3 lg:grid-cols-2">
          <li v-for="e in filtered" :key="e.path">
            <article class="card-link relative flex min-h-[88px] items-center gap-4 p-4">
              <span class="icon-tile size-12">
                <UIcon name="i-lucide-siren" class="size-6" />
              </span>
              <div class="min-w-0 flex-1">
                <h2 class="text-lg leading-snug font-bold">
                  <NuxtLink :to="contentPathToRoute(e.path)" class="stretched-link">
                    {{ e.title }}
                  </NuxtLink>
                </h2>
                <p class="mt-0.5 line-clamp-2 text-sm text-muted">{{ e.summary }}</p>
              </div>
              <span
                class="grid size-11 flex-none place-items-center rounded-xl bg-elevated"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-chevron-right" class="size-5" />
              </span>
            </article>
          </li>
        </ul>
        <p class="flex items-start gap-3 rounded-2xl bg-elevated p-4 text-sm text-toned">
          <UIcon name="i-lucide-wifi-off" class="mt-0.5 size-5 flex-none text-primary" />
          {{ t('situations.offlineTip') }}
        </p>
      </template>

      <!-- Tácticas en «Todo»: agrupadas por categoría -->
      <div v-else-if="isTactics && tab === 'all'" class="space-y-8">
        <section v-for="g in tacticGroups" :key="g.key" class="space-y-3">
          <h2 class="text-lg font-bold">{{ t(`tactics.tabs.${g.key}`) }}</h2>
          <ul class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <li v-for="e in g.items" :key="e.path" class="flex">
              <ContentCard :entry="e" :formation="formation(e)" />
            </li>
          </ul>
        </section>
      </div>
      <ContentList v-else :entries="filtered" :pending="false" compact />
    </div>
  </section>
</template>
