<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { useUserDataStore } from '~/stores/userData'
import { matchMinute, score } from '~/utils/team'

const { t, locale } = useI18n()
const userData = useUserDataStore()
const toolDocs = useToolDocsStore()
useHead({ title: () => t('app.name') })

const name = computed(() => userData.settings.displayName.trim())
const today = computed(() => {
  const s = new Date().toLocaleDateString(locale.value, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return s.charAt(0).toUpperCase() + s.slice(1)
})

const liveMatch = computed(() => toolDocs.matches.find((m) => m.data.status === 'live'))
const liveScore = computed(() => (liveMatch.value ? score(liveMatch.value.data.events) : null))
const liveMinute = computed(() =>
  liveMatch.value ? matchMinute(liveMatch.value.data.clock, Date.now()) : 0,
)
const squadSize = computed(() => toolDocs.squad?.data.players.length ?? 0)

const quick = computed(() => [
  {
    key: 'newSession',
    to: '/herramientas/sesiones',
    icon: 'i-lucide-list-plus',
    hint: t('home.quickHint.newSession'),
  },
  {
    key: 'board',
    to: '/herramientas/pizarra',
    icon: 'i-lucide-presentation',
    hint: t('home.quickHint.board'),
  },
  {
    key: 'timer',
    to: '/herramientas/cronometro',
    icon: 'i-lucide-timer',
    hint: t('home.quickHint.timer'),
  },
  {
    key: 'team',
    to: '/herramientas/equipo',
    icon: 'i-lucide-users',
    hint: squadSize.value
      ? t('home.quickHint.players', { n: squadSize.value })
      : t('home.quickHint.team'),
  },
])

const know = navGroups.find((g) => g.area === 'know')!
const prepare = navGroups.find((g) => g.area === 'prepare')!
const manage = navGroups.find((g) => g.area === 'manage')!
</script>

<template>
  <section class="space-y-8 lg:space-y-10">
    <header>
      <p class="eyebrow text-primary">{{ today }}</p>
      <h1
        class="mt-1 text-[28px] leading-9 font-extrabold tracking-tight md:text-4xl md:leading-[44px]"
      >
        {{ name ? t('zone.hello', { name }) : t('home.title') }}
      </h1>
      <p class="mt-1.5 max-w-xl text-base text-muted md:text-lg">{{ t('home.subtitle') }}</p>
    </header>

    <div
      v-if="liveMatch && liveScore"
      class="card flex flex-col gap-4 rounded-3xl p-4 md:flex-row md:items-center md:gap-6 lg:px-6 lg:py-5"
      data-testid="home-live-match"
    >
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <span
          class="shrink-0 rounded-full bg-bib px-2.5 py-1 text-xs font-extrabold tracking-wider text-on-bib"
        >
          {{ t('home.live') }}
        </span>
        <div class="min-w-0">
          <h2 class="truncate text-[17px] font-semibold">
            {{ t('home.liveMatch', { rival: liveMatch.data.rival }) }}
          </h2>
          <p class="text-sm text-muted">
            <span class="font-mono tabular-nums">{{ liveMinute }}′</span>
          </p>
        </div>
        <p
          class="ml-auto font-mono text-3xl font-extrabold text-highlighted tabular-nums lg:text-4xl"
        >
          {{ liveScore.for }}–{{ liveScore.against }}
        </p>
      </div>
      <UButton
        :to="`/herramientas/equipo/partidos/${liveMatch.id}`"
        size="xl"
        trailing-icon="i-lucide-arrow-right"
        class="min-h-14 justify-center max-md:w-full"
      >
        {{ t('home.backToMatch') }}
      </UButton>
    </div>

    <section aria-labelledby="field-title" class="space-y-3">
      <h2 id="field-title" class="eyebrow text-muted">{{ t('home.field') }}</h2>
      <ul class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <li v-for="q in quick" :key="q.key">
          <NuxtLink
            :to="q.to"
            class="card-link flex h-full min-h-28 flex-col gap-3 p-4 md:min-h-22 md:flex-row md:items-center md:px-5"
          >
            <span class="icon-tile size-12 rounded-2xl"
              ><UIcon :name="q.icon" class="size-6"
            /></span>
            <span class="min-w-0">
              <span class="block text-[17px] leading-6 font-semibold text-highlighted">
                {{ t(`home.quick.${q.key}`) }}
              </span>
              <span class="block text-sm text-muted">{{ q.hint }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section aria-labelledby="explore-title" class="space-y-3">
      <h2 id="explore-title" class="text-xl font-bold tracking-tight">{{ t('home.explore') }}</h2>
      <div class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <HomeAreaCard :group="know" class="order-3 md:order-1 md:col-span-2" wide />
        <div class="order-1 contents md:order-2 lg:flex lg:flex-col lg:gap-3">
          <HomeAreaCard :group="prepare" class="order-1 lg:flex-1" />
          <HomeAreaCard :group="manage" class="order-2" />
        </div>
      </div>
    </section>

    <RecommendedForYou />
  </section>
</template>
