<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const auth = useAuthStore()
const store = useUserDataStore()
const lookup = useEntryLookup()
useSeoMeta({ title: () => `${t('nav.myZone')} · ${t('app.name')}` })

const name = computed(() => store.settings.displayName.trim())
const totalItems = computed(() => store.collections.reduce((n, c) => n + c.items.length, 0))
const settingsHint = computed(
  () =>
    `${store.settings.locale === 'en' ? 'English' : 'Español'} · ${t(`zone.theme.${store.settings.theme}`)}`,
)
const recentFavorites = computed(() =>
  [...store.favorites]
    .reverse()
    .slice(0, 3)
    .map((p) => ({ path: p, entry: lookup(p), section: sectionFromContentPath(p) })),
)
const firstTitle = (items: string[]) => (items[0] ? (lookup(items[0])?.title ?? '') : '')
</script>

<template>
  <section>
    <PageHeader
      :title="name ? t('zone.hello', { name }) : t('nav.myZone')"
      :description="t('zone.subtitle')"
      icon="i-lucide-user-round"
      :breadcrumbs="[{ label: t('nav.home'), to: '/' }, { label: t('nav.myZone') }]"
    />
    <div class="space-y-6 lg:space-y-8">
      <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatTile
          to="/mi-zona/favoritos"
          icon="i-lucide-heart"
          :value="store.favorites.length"
          :label="t('zone.favorites')"
          :hint="t('zone.favoritesHint')"
        />
        <StatTile
          to="/mi-zona/colecciones"
          icon="i-lucide-folder"
          :value="store.collections.length"
          :label="t('zone.collections')"
          :hint="t('zone.totalItems', { n: totalItems })"
        />
        <StatTile
          to="/mi-zona/ajustes"
          icon="i-lucide-settings"
          :value="
            store.settings.ageGroup === 'all'
              ? t('zone.noPreference')
              : t(`ages.${store.settings.ageGroup}`)
          "
          :label="t('zone.settings')"
          :hint="settingsHint"
          class="col-span-2 md:col-span-1"
        />
      </div>

      <AuthPanel v-if="auth.ready" />

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold tracking-tight">{{ t('zone.recentFavorites') }}</h2>
            <UButton
              v-if="store.favorites.length"
              to="/mi-zona/favoritos"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-chevron-right"
            >
              {{ t('zone.seeAllN', { n: store.favorites.length }) }}
            </UButton>
          </div>
          <EmptyState
            v-if="!store.favorites.length"
            icon="i-lucide-heart"
            :title="t('zone.noFavorites')"
            :description="t('zone.noFavoritesHint')"
          />
          <ul v-else class="card divide-y divide-default overflow-hidden">
            <li v-for="f in recentFavorites" :key="f.path">
              <NuxtLink
                :to="contentPathToRoute(f.path)"
                class="flex min-h-15 items-center gap-3 px-4 py-2.5 hover:bg-elevated"
              >
                <span class="icon-tile size-9 rounded-lg">
                  <UIcon
                    :name="f.section ? contentSections[f.section].icon : 'i-lucide-file-text'"
                    class="size-4.5"
                  />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-semibold text-highlighted">
                    {{ f.entry?.title ?? f.path }}
                  </span>
                  <span v-if="f.section" class="text-sm text-muted">{{
                    t(`nav.${f.section}`)
                  }}</span>
                </span>
                <UIcon name="i-lucide-chevron-right" class="size-5 text-dimmed" />
              </NuxtLink>
            </li>
          </ul>
        </section>

        <section class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold tracking-tight">{{ t('zone.yourCollections') }}</h2>
            <UButton
              v-if="store.collections.length"
              to="/mi-zona/colecciones"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-chevron-right"
            >
              {{ t('zone.seeAll') }}
            </UButton>
          </div>
          <EmptyState
            v-if="!store.collections.length"
            icon="i-lucide-folder"
            :title="t('zone.noCollections')"
            :description="t('zone.noCollectionsHint')"
          />
          <ul v-else class="card divide-y divide-default overflow-hidden">
            <li v-for="c in store.collections.slice(0, 3)" :key="c.id">
              <NuxtLink
                :to="`/mi-zona/colecciones/${c.id}`"
                class="flex min-h-15 items-center gap-3 px-4 py-2.5 hover:bg-elevated"
              >
                <span class="icon-tile size-9 rounded-lg">
                  <UIcon name="i-lucide-folder" class="size-4.5" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-semibold text-highlighted">{{ c.name }}</span>
                  <span class="block truncate text-sm text-muted">
                    {{ t('zone.itemCount', { n: c.items.length }) }}
                    <template v-if="c.items.length"> · {{ firstTitle(c.items) }}</template>
                  </span>
                </span>
                <UIcon name="i-lucide-chevron-right" class="size-5 text-dimmed" />
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </section>
</template>
