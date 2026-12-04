<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'

const { t, locale } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('nav.tools')} · ${t('app.name')}` })

const tools = computed(() => [
  {
    key: 'board',
    to: '/herramientas/pizarra',
    icon: 'i-lucide-presentation',
    stat: t('tools.hub.boardsN', store.boards.length),
  },
  {
    key: 'sessions',
    to: '/herramientas/sesiones',
    icon: 'i-lucide-list-checks',
    stat: t('tools.hub.sessionsN', store.sessions.length),
  },
  {
    key: 'timer',
    to: '/herramientas/cronometro',
    icon: 'i-lucide-timer',
    stat: t('tools.hub.timerStat'),
  },
  {
    key: 'team',
    to: '/herramientas/equipo',
    icon: 'i-lucide-users',
    stat: t('tools.hub.playersN', store.squad?.data.players.length ?? 0),
  },
])

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'short' })
const nextMatch = computed(
  () =>
    store.matches.find((m) => m.data.status === 'live') ??
    [...store.matches].reverse().find((m) => m.data.status === 'scheduled'),
)
const resume = computed(() =>
  [
    store.sessions[0] && {
      key: 'lastSession',
      to: `/herramientas/sesiones/${store.sessions[0].id}`,
      icon: 'i-lucide-list-checks',
      title: store.sessions[0].name,
      meta: t('tools.hub.edited', { date: fmt(store.sessions[0].updatedAt) }),
    },
    store.boards[0] && {
      key: 'lastBoard',
      to: `/herramientas/pizarra?id=${store.boards[0].id}`,
      icon: 'i-lucide-presentation',
      title: store.boards[0].name,
      meta: t('tools.hub.edited', { date: fmt(store.boards[0].updatedAt) }),
    },
    nextMatch.value && {
      key: nextMatch.value.data.status === 'live' ? 'liveMatch' : 'nextMatch',
      to: `/herramientas/equipo/partidos/${nextMatch.value.id}`,
      icon: 'i-lucide-trophy',
      title: `vs ${nextMatch.value.data.rival}`,
      meta: fmt(nextMatch.value.data.date),
    },
  ].filter((r): r is NonNullable<typeof r> => !!r),
)
</script>

<template>
  <section class="space-y-8">
    <PageHeader
      :title="t('nav.tools')"
      :description="t('sections.tools')"
      icon="i-lucide-wrench"
      area="prepare"
      :breadcrumbs="[{ label: t('nav.home'), to: '/' }, { label: t('nav.tools') }]"
    />

    <section v-if="resume.length" class="space-y-3" aria-labelledby="resume-title">
      <h2 id="resume-title" class="text-lg font-bold">{{ t('tools.hub.resume') }}</h2>
      <ul class="grid gap-3 md:grid-cols-3">
        <li v-for="r in resume" :key="r.key">
          <NuxtLink :to="r.to" class="card-link flex min-h-[72px] items-center gap-3 p-4">
            <span
              class="icon-tile size-11"
              :class="
                r.key === 'liveMatch' ? '!bg-[var(--color-bib)] !text-[var(--color-on-bib)]' : ''
              "
            >
              <UIcon :name="r.icon" class="size-5" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="eyebrow block text-muted">{{ t(`tools.hub.${r.key}`) }}</span>
              <span class="block truncate font-semibold text-highlighted">{{ r.title }}</span>
              <span class="block text-sm text-muted">{{ r.meta }}</span>
            </span>
            <UIcon name="i-lucide-chevron-right" class="size-5 flex-none text-dimmed" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="space-y-3" aria-labelledby="tools-title">
      <h2 id="tools-title" class="text-lg font-bold">{{ t('tools.hub.all') }}</h2>
      <ul class="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <li v-for="tool in tools" :key="tool.key">
          <article
            class="card-link relative flex h-full items-center gap-4 p-4 lg:flex-col lg:items-stretch lg:p-0"
          >
            <div
              class="hidden h-[220px] place-items-center rounded-t-2xl bg-primary-soft text-primary lg:grid"
              aria-hidden="true"
            >
              <UIcon :name="tool.icon" class="size-20 opacity-90" />
            </div>
            <span class="icon-tile size-12 lg:hidden">
              <UIcon :name="tool.icon" class="size-6" />
            </span>
            <div class="min-w-0 flex-1 lg:px-6 lg:pb-6">
              <h3 class="text-[17px] font-bold lg:text-xl">
                <NuxtLink :to="tool.to" class="stretched-link">{{
                  t(`tools.hub.${tool.key}`)
                }}</NuxtLink>
              </h3>
              <p class="mt-0.5 line-clamp-2 text-sm text-muted lg:line-clamp-none lg:text-base">
                {{ t(`tools.hub.${tool.key}Desc`) }}
              </p>
              <p class="mt-2 text-sm font-semibold text-primary">{{ tool.stat }}</p>
            </div>
            <UIcon name="i-lucide-chevron-right" class="size-5 flex-none text-dimmed lg:hidden" />
          </article>
        </li>
      </ul>
    </section>
  </section>
</template>
