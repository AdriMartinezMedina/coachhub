<script setup lang="ts">
/** Navegación de Equipo y partido como control segmentado (solo en las tres listas). */
const { t } = useI18n()
const route = useRoute()

const links = [
  { to: '/herramientas/equipo', key: 'squad', icon: 'i-lucide-users' },
  { to: '/herramientas/equipo/entrenamientos', key: 'trainings', icon: 'i-lucide-calendar-check' },
  { to: '/herramientas/equipo/partidos', key: 'matches', icon: 'i-lucide-trophy' },
] as const

const isActive = (to: string) =>
  to === '/herramientas/equipo' ? route.path === to : route.path.startsWith(to)
</script>

<template>
  <nav class="mb-6 print:hidden" :aria-label="t('tools.team.title')">
    <ul class="grid grid-cols-3 gap-1 rounded-xl bg-elevated p-1 sm:inline-grid sm:w-auto">
      <li v-for="link in links" :key="link.key">
        <NuxtLink
          :to="link.to"
          class="flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition sm:px-5"
          :class="
            isActive(link.to)
              ? 'bg-default text-highlighted shadow-card ring-1 ring-default'
              : 'text-muted hover:text-highlighted'
          "
          :aria-current="isActive(link.to) ? 'page' : undefined"
          :data-testid="`team-nav-${link.key}`"
        >
          <UIcon :name="link.icon" class="hidden size-4.5 sm:block" />
          {{ t(`tools.team.${link.key}`) }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
