<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const auth = useAuthStore()
const store = useUserDataStore()
useSeoMeta({ title: () => `${t('nav.myZone')} · ${t('app.name')}` })

const links = computed(() => [
  {
    to: '/mi-zona/favoritos',
    icon: 'i-lucide-heart',
    label: t('zone.favorites'),
    count: store.favorites.length,
  },
  {
    to: '/mi-zona/colecciones',
    icon: 'i-lucide-folder',
    label: t('zone.collections'),
    count: store.collections.length,
  },
  { to: '/mi-zona/ajustes', icon: 'i-lucide-settings', label: t('zone.settings') },
])
</script>

<template>
  <section class="space-y-6">
    <Breadcrumbs :items="[{ label: t('nav.home'), to: '/' }, { label: t('nav.myZone') }]" />
    <div class="flex items-center gap-3">
      <UIcon name="i-lucide-user" class="size-8 text-primary" />
      <h1 class="text-2xl font-bold">{{ t('nav.myZone') }}</h1>
    </div>
    <p v-if="store.settings.displayName" class="text-lg">
      {{ t('zone.hello', { name: store.settings.displayName }) }}
    </p>
    <AuthPanel v-if="auth.ready" />
    <ul class="grid gap-3 sm:grid-cols-3">
      <li v-for="l in links" :key="l.to">
        <NuxtLink
          :to="l.to"
          class="flex min-h-11 items-center gap-3 rounded-lg border border-default p-4 hover:border-primary"
        >
          <UIcon :name="l.icon" class="size-6 text-primary" />
          <span class="flex-1 font-semibold">{{ l.label }}</span>
          <UBadge
            v-if="l.count !== undefined"
            :label="String(l.count)"
            color="neutral"
            variant="subtle"
          />
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
