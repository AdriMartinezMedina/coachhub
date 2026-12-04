<script setup lang="ts">
const props = defineProps<{ section: string }>()
const { t } = useI18n()
const item = mainNav.find((i) => i.key === props.section)

/** Qué hay ya disponible relacionado con cada sección en preparación. */
const LINKS: Record<string, { to: string; key: string; icon: string }[]> = {
  goalkeepers: [
    { to: '/ejercicios?cat=goalkeeper', key: 'goalkeeperExercises', icon: 'i-lucide-dumbbell' },
    { to: '/glosario', key: 'glossary', icon: 'i-lucide-spell-check' },
    { to: '/herramientas/pizarra', key: 'board', icon: 'i-lucide-presentation' },
  ],
  fitness: [
    { to: '/ejercicios?cat=physical', key: 'physicalExercises', icon: 'i-lucide-dumbbell' },
    { to: '/herramientas/cronometro', key: 'timer', icon: 'i-lucide-timer' },
    { to: '/metodologias', key: 'methodologies', icon: 'i-lucide-book-open' },
  ],
  planning: [
    { to: '/herramientas/sesiones', key: 'sessions', icon: 'i-lucide-list-checks' },
    { to: '/metodologias', key: 'methodologies', icon: 'i-lucide-book-open' },
    { to: '/ejercicios', key: 'exercises', icon: 'i-lucide-dumbbell' },
  ],
  psychology: [
    { to: '/ensenar', key: 'teaching', icon: 'i-lucide-message-square-text' },
    { to: '/partido', key: 'matchSituations', icon: 'i-lucide-siren' },
    { to: '/metodologias', key: 'methodologies', icon: 'i-lucide-book-open' },
  ],
  analysis: [
    { to: '/herramientas/pizarra', key: 'board', icon: 'i-lucide-presentation' },
    { to: '/tacticas', key: 'tactics', icon: 'i-lucide-network' },
    { to: '/herramientas/equipo/partidos', key: 'team', icon: 'i-lucide-users' },
  ],
  rules: [
    { to: '/glosario', key: 'glossary', icon: 'i-lucide-spell-check' },
    { to: '/partido', key: 'matchSituations', icon: 'i-lucide-siren' },
    { to: '/ensenar', key: 'teaching', icon: 'i-lucide-message-square-text' },
  ],
}
const links = computed(() => LINKS[props.section] ?? [])
const others = computed(() =>
  (navGroups.find((g) => g.area === 'know')?.items ?? []).filter((i) => i.key !== props.section),
)
const title = computed(() => t(`nav.${props.section}`))
const crumbs = computed(() => [{ label: t('nav.home'), to: '/' }, { label: title.value }])

useSeoMeta({
  title: () => `${title.value} · ${t('app.name')}`,
  description: () => t(`sections.${props.section}`),
})
</script>

<template>
  <section class="space-y-8">
    <PageHeader
      :title="title"
      :description="t(`sections.${section}`)"
      :icon="item?.icon"
      :breadcrumbs="crumbs"
    />

    <div class="card flex flex-col gap-5 rounded-3xl p-6 md:flex-row md:items-start md:p-8">
      <span
        class="grid size-14 flex-none place-items-center rounded-2xl bg-elevated text-muted md:size-[72px]"
      >
        <UIcon name="i-lucide-hourglass" class="size-7 md:size-9" />
      </span>
      <div class="min-w-0 flex-1 space-y-3">
        <span
          class="inline-flex rounded-full bg-warning/10 px-3 py-1 text-xs font-bold text-warning"
        >
          {{ t('placeholder.badge') }}
        </span>
        <h2 class="text-xl font-bold md:text-2xl">
          {{ t('placeholder.title', { section: title }) }}
        </h2>
        <p class="max-w-prose text-muted">{{ t('placeholder.text') }}</p>
        <div v-if="links[0]" class="flex flex-col gap-2 pt-2 sm:flex-row">
          <UButton :to="links[0].to" :icon="links[0].icon" class="justify-center">
            {{ t(`placeholder.links.${links[0].key}`) }}
          </UButton>
          <UButton
            to="/"
            color="neutral"
            variant="outline"
            icon="i-lucide-house"
            class="justify-center"
          >
            {{ t('placeholder.backHome') }}
          </UButton>
        </div>
      </div>
    </div>

    <section class="space-y-3">
      <h2 class="text-lg font-bold">{{ t('placeholder.available') }}</h2>
      <ul class="grid gap-3 md:grid-cols-3">
        <li v-for="l in links" :key="l.to">
          <NuxtLink :to="l.to" class="card-link flex min-h-16 items-center gap-3 p-4">
            <span class="icon-tile size-10"><UIcon :name="l.icon" class="size-5" /></span>
            <span class="flex-1 font-semibold text-highlighted">{{
              t(`placeholder.links.${l.key}`)
            }}</span>
            <UIcon name="i-lucide-chevron-right" class="size-5 text-dimmed" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-bold">{{ t('placeholder.others') }}</h2>
      <ul class="flex flex-wrap gap-2">
        <li v-for="o in others" :key="o.key">
          <NuxtLink
            :to="o.to"
            class="inline-flex min-h-11 items-center gap-2 rounded-full border border-default bg-default px-4 text-sm font-medium hover:border-primary hover:text-primary"
          >
            <UIcon :name="o.icon" class="size-4" />
            {{ t(`nav.${o.key}`) }}
          </NuxtLink>
        </li>
      </ul>
    </section>
  </section>
</template>
