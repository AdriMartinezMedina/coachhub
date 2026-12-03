<script setup lang="ts">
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
  <nav class="flex flex-wrap gap-2 print:hidden" :aria-label="t('tools.team.title')">
    <UButton
      v-for="link in links"
      :key="link.key"
      :to="link.to"
      :icon="link.icon"
      :color="isActive(link.to) ? 'primary' : 'neutral'"
      :variant="isActive(link.to) ? 'solid' : 'soft'"
      :aria-current="isActive(link.to) ? 'page' : undefined"
      :data-testid="`team-nav-${link.key}`"
    >
      {{ t(`tools.team.${link.key}`) }}
    </UButton>
  </nav>
</template>
