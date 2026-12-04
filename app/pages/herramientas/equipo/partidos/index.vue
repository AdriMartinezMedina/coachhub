<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { matchResult, score, todayIso } from '~/utils/team'

const { t } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('tools.team.matches')} · ${t('app.name')}` })

const rival = ref('')
const date = ref(todayIso())
const home = ref(true)

const venue = computed({
  get: () => (home.value ? 'home' : 'away'),
  set: (v: 'home' | 'away') => (home.value = v === 'home'),
})
const venues = computed(() => [
  { label: t('tools.team.homeAway.home'), value: 'home' as const },
  { label: t('tools.team.homeAway.away'), value: 'away' as const },
])
/** En juego primero; luego por fecha (store ya ordena de más reciente a más antiguo). */
const sorted = computed(() => [
  ...store.matches.filter((m) => m.data.status === 'live'),
  ...store.matches.filter((m) => m.data.status !== 'live'),
])
const RESULT_CLS = {
  win: 'bg-primary-soft text-primary',
  draw: 'bg-elevated text-toned',
  loss: 'bg-error/10 text-error',
} as const

async function create() {
  if (!rival.value.trim() || !date.value) return
  const id = await store.createMatch(rival.value, date.value, home.value)
  rival.value = ''
  await navigateTo(`/herramientas/equipo/partidos/${id}`)
}
</script>

<template>
  <TeamLayout :crumb="t('tools.team.matches')">
    <template #form>
      <form class="space-y-4" @submit.prevent="create">
        <h2 class="text-base font-bold">{{ t('tools.team.newMatch') }}</h2>
        <UFormField :label="t('tools.team.rival')">
          <UInput v-model="rival" maxlength="60" class="w-full" data-testid="match-rival" />
        </UFormField>
        <UFormField :label="t('tools.team.matchDate')">
          <UInput v-model="date" type="date" class="w-full" data-testid="match-date" />
        </UFormField>
        <SegmentedControl v-model="venue" :items="venues" :label="t('tools.team.venue')" />
        <UButton type="submit" icon="i-lucide-plus" block :disabled="!rival.trim() || !date">
          {{ t('tools.team.createMatch') }}
        </UButton>
      </form>
    </template>

    <EmptyState
      v-if="!store.matches.length"
      icon="i-lucide-trophy"
      :title="t('tools.team.matchesEmpty')"
      :description="t('tools.team.matchesEmptyHint')"
    />
    <ul v-else class="space-y-3">
      <li v-for="m in sorted" :key="m.id">
        <article
          class="card-link relative flex min-h-[88px] items-center gap-4 p-3 pr-2 md:p-4 md:pr-3"
          :class="m.data.status === 'live' ? '!border-primary' : ''"
        >
          <DateTile :date="m.data.date" />
          <div class="min-w-0 flex-1 space-y-1">
            <h2 class="truncate text-base font-bold">
              <NuxtLink :to="`/herramientas/equipo/partidos/${m.id}`" class="stretched-link">
                {{ t('tools.team.vs', { rival: m.data.rival }) }}
              </NuxtLink>
            </h2>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
              <span
                v-if="m.data.status === 'live'"
                class="eyebrow inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bib)] px-2 py-0.5 text-[var(--color-on-bib)]"
              >
                <span class="size-1.5 animate-pulse rounded-full bg-current" />
                {{ t('tools.team.matchStatus.live') }}
              </span>
              <span
                v-else-if="m.data.status === 'finished'"
                class="rounded-full px-2 py-0.5 text-xs font-bold"
                :class="RESULT_CLS[matchResult(m.data.events)]"
              >
                {{ t(`tools.team.result.${matchResult(m.data.events)}`) }}
              </span>
              <span
                v-else
                class="rounded-full bg-elevated px-2 py-0.5 text-xs font-semibold text-toned"
              >
                {{ t('tools.team.matchStatus.scheduled') }}
              </span>
              <span class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-map-pin" class="size-3.5" />
                {{ t(`tools.team.homeAway.${m.data.home ? 'home' : 'away'}`) }}
              </span>
            </div>
          </div>
          <span
            v-if="m.data.status !== 'scheduled'"
            class="font-mono text-2xl font-bold text-highlighted tabular-nums"
          >
            {{ score(m.data.events).for }}-{{ score(m.data.events).against }}
          </span>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            class="relative z-10 size-11 justify-center"
            :aria-label="`${t('tools.team.deleteItem')}: ${m.data.rival}`"
            @click="store.remove(m.id)"
          />
        </article>
      </li>
    </ul>
  </TeamLayout>
</template>
