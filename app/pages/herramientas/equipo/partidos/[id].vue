<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import type { MatchData } from '~/types/tools'
import { newMatch, sortPlayers } from '~/utils/team'

const { t } = useI18n()
const route = useRoute()
const store = useToolDocsStore()
const id = computed(() => String(route.params.id))

const data = ref<MatchData>(newMatch('', '', true))
const found = ref(false)
const tab = ref<'callup' | 'live' | 'report'>('callup')
const players = computed(() => sortPlayers(store.squad?.data.players ?? []))

useSeoMeta({
  title: () => `${t('tools.team.vs', { rival: data.value.rival })} · ${t('app.name')}`,
})

function load() {
  const doc = store.get(id.value)
  found.value = doc?.kind === 'match'
  if (doc?.kind !== 'match') return
  data.value = doc.data
  if (doc.data.status !== 'scheduled') tab.value = doc.data.status === 'live' ? 'live' : 'report'
}
watch(
  () => [store.ready, id.value] as const,
  ([ready]) => ready && load(),
  { immediate: true },
)

let timer: ReturnType<typeof setTimeout> | undefined
async function persist() {
  const doc = store.get(id.value)
  if (doc?.kind !== 'match') return
  await store.save({ ...doc, data: data.value })
}
function update(next: MatchData) {
  const previous = data.value
  const wasScheduled = previous.status === 'scheduled'
  data.value = next
  if (wasScheduled && next.status === 'live') tab.value = 'live'
  if (next.status === 'finished') tab.value = 'report'
  clearTimeout(timer)
  timer = undefined
  // El texto libre se agrupa; el resto de cambios (eventos, convocatoria) se guardan al momento.
  if (next.report !== previous.report) timer = setTimeout(() => void persist(), 300)
  else void persist()
}
onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer)
    void persist()
  }
})

const { locale } = useI18n()
const dateLabel = computed(() =>
  data.value.date
    ? new Date(`${data.value.date}T12:00:00`).toLocaleDateString(locale.value, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : '',
)
const crumbs = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.tools'), to: '/herramientas' },
  { label: t('tools.team.title'), to: '/herramientas/equipo' },
  { label: t('tools.team.matches'), to: '/herramientas/equipo/partidos' },
  { label: t('tools.team.vs', { rival: data.value.rival }) },
])
function onTabKey(e: KeyboardEvent, i: number) {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!step) return
  const next = tabs.value[(i + step + tabs.value.length) % tabs.value.length]!
  tab.value = next.key
  document.getElementById(`match-tab-${next.key}`)?.focus()
}

const tabs = computed(() =>
  (['callup', 'live', 'report'] as const).map((key) => ({
    key,
    label: t(`tools.team.tabs.${key}`),
  })),
)
</script>

<template>
  <section v-if="!found" class="mx-auto max-w-xl py-10">
    <EmptyState icon="i-lucide-trophy" :title="t('tools.team.matchNotFound')" heading="h1">
      <UButton to="/herramientas/equipo/partidos" icon="i-lucide-arrow-left">
        {{ t('tools.team.backToList', { list: t('tools.team.matches') }) }}
      </UButton>
    </EmptyState>
  </section>

  <section v-else>
    <div class="print:hidden">
      <PageHeader
        :title="t('tools.team.vs', { rival: data.rival })"
        icon="i-lucide-trophy"
        area="manage"
        :breadcrumbs="crumbs"
      >
        <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span
            v-if="data.status === 'live'"
            class="eyebrow inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bib)] px-2.5 py-1 text-[var(--color-on-bib)]"
          >
            <span class="size-1.5 animate-pulse rounded-full bg-current" />
            {{ t('tools.team.matchStatus.live') }}
          </span>
          <span
            v-else
            class="rounded-full bg-elevated px-2.5 py-1 text-xs font-semibold text-toned"
          >
            {{ t(`tools.team.matchStatus.${data.status}`) }}
          </span>
          <span class="inline-flex items-center gap-1"
            ><UIcon name="i-lucide-calendar" class="size-4" />{{ dateLabel }}</span
          >
          <span class="inline-flex items-center gap-1">
            <UIcon name="i-lucide-map-pin" class="size-4" />
            {{ t(`tools.team.homeAway.${data.home ? 'home' : 'away'}`) }}
          </span>
        </div>
      </PageHeader>
      <div
        class="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-elevated p-1 sm:inline-grid"
        role="tablist"
        :aria-label="t('tools.team.title')"
      >
        <button
          v-for="(item, i) in tabs"
          :id="`match-tab-${item.key}`"
          :key="item.key"
          type="button"
          role="tab"
          :aria-selected="tab === item.key"
          :tabindex="tab === item.key ? 0 : -1"
          class="flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold transition sm:px-6"
          :class="
            tab === item.key
              ? 'bg-default text-highlighted shadow-card ring-1 ring-default'
              : 'text-muted hover:text-highlighted'
          "
          :data-testid="`match-tab-${item.key}`"
          @click="tab = item.key"
          @keydown="onTabKey($event, i)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <EmptyState v-if="!players.length" icon="i-lucide-users" :title="t('tools.team.needSquad')">
      <UButton to="/herramientas/equipo" icon="i-lucide-users">{{
        t('tools.team.goSquad')
      }}</UButton>
    </EmptyState>
    <div v-else role="tabpanel" :aria-labelledby="`match-tab-${tab}`">
      <MatchCallup
        v-if="tab === 'callup'"
        class="print:hidden"
        :model-value="data"
        :players="players"
        @update:model-value="update"
      />
      <MatchLive
        v-else-if="tab === 'live'"
        class="print:hidden"
        :model-value="data"
        :players="players"
        @update:model-value="update"
      />
      <MatchReport v-else :model-value="data" :players="players" @update:model-value="update" />
    </div>
  </section>
</template>
