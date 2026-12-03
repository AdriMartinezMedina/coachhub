<script setup lang="ts">
const { t } = useI18n()
useSeoMeta({ title: () => `${t('nav.tools')} · ${t('app.name')}` })

const tools = [
  { key: 'board', to: '/herramientas/pizarra', icon: 'i-lucide-presentation' },
  { key: 'sessions', to: '/herramientas/sesiones', icon: 'i-lucide-clipboard-list' },
  { key: 'timer', to: '/herramientas/cronometro', icon: 'i-lucide-timer' },
  { key: 'team', to: '/herramientas/equipo', icon: 'i-lucide-users' },
] as const
</script>

<template>
  <section class="space-y-4">
    <div class="flex items-center gap-3">
      <UIcon name="i-lucide-wrench" class="size-8 text-primary" />
      <h1 class="text-2xl font-bold">{{ t('nav.tools') }}</h1>
    </div>
    <p class="text-muted">{{ t('sections.tools') }}</p>
    <ul class="grid gap-3 sm:grid-cols-2">
      <li v-for="tool in tools" :key="tool.key">
        <NuxtLink
          :to="tool.to"
          class="flex min-h-11 items-start gap-3 rounded-lg border border-default p-4 hover:border-primary"
        >
          <UIcon :name="tool.icon" class="mt-0.5 size-6 shrink-0 text-primary" />
          <span>
            <span class="block font-semibold">{{ t(`tools.hub.${tool.key}`) }}</span>
            <span class="text-sm text-muted">{{ t(`tools.hub.${tool.key}Desc`) }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
