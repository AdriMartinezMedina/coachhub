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

const tabs = computed(() =>
  (['callup', 'live', 'report'] as const).map((key) => ({
    key,
    label: t(`tools.team.tabs.${key}`),
  })),
)
</script>

<template>
  <EmptyState v-if="!found" icon="i-lucide-trophy" :title="t('tools.team.matchNotFound')">
    <UButton to="/herramientas/equipo/partidos" color="neutral" variant="soft">
      {{ t('tools.team.matches') }}
    </UButton>
  </EmptyState>

  <section v-else class="space-y-4">
    <div class="space-y-4 print:hidden">
      <Breadcrumbs
        :items="[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.tools'), to: '/herramientas' },
          { label: t('tools.team.title'), to: '/herramientas/equipo' },
          { label: t('tools.team.matches'), to: '/herramientas/equipo/partidos' },
          { label: t('tools.team.vs', { rival: data.rival }) },
        ]"
      />
      <TeamNav />
      <div class="flex flex-wrap items-center gap-3">
        <h1 class="text-2xl font-bold">{{ t('tools.team.vs', { rival: data.rival }) }}</h1>
        <UBadge
          :label="t(`tools.team.matchStatus.${data.status}`)"
          color="neutral"
          variant="subtle"
        />
        <span class="text-sm text-muted">{{ data.date }}</span>
      </div>
      <div class="flex flex-wrap gap-2" role="tablist">
        <UButton
          v-for="item in tabs"
          :key="item.key"
          role="tab"
          :aria-selected="tab === item.key"
          :color="tab === item.key ? 'primary' : 'neutral'"
          :variant="tab === item.key ? 'solid' : 'soft'"
          :data-testid="`match-tab-${item.key}`"
          @click="tab = item.key"
        >
          {{ item.label }}
        </UButton>
      </div>
    </div>

    <EmptyState v-if="!players.length" icon="i-lucide-users" :title="t('tools.team.needSquad')">
      <UButton to="/herramientas/equipo" color="neutral" variant="soft">
        {{ t('tools.team.goSquad') }}
      </UButton>
    </EmptyState>
    <template v-else>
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
    </template>
  </section>
</template>
