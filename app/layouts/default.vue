<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const open = ref(false)
const secondary = mainNav.filter((i) => !i.primary)
const primary = mainNav.filter((i) => i.primary)

watch(
  () => route.path,
  () => (open.value = false),
)
</script>

<template>
  <div class="min-h-dvh bg-default text-default">
    <a href="#main" class="skip-link">{{ t('nav.skip') }}</a>
    <UpdateBanner />
    <AnalyticsBanner />
    <aside
      class="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-default bg-default lg:flex print:hidden"
    >
      <NuxtLink to="/" class="flex h-16 items-center gap-2 px-5 text-lg font-bold text-primary">
        <UIcon name="i-lucide-trophy" class="size-6" />
        {{ t('app.name') }}
      </NuxtLink>
      <nav class="flex-1 overflow-y-auto px-3 pb-4" :aria-label="t('nav.main')">
        <UButton
          v-for="item in mainNav"
          :key="item.key"
          :to="item.to"
          :icon="item.icon"
          :label="t(`nav.${item.key}`)"
          :color="route.path === item.to ? 'primary' : 'neutral'"
          :variant="route.path === item.to ? 'soft' : 'ghost'"
          class="min-h-11 w-full justify-start"
        />
      </nav>
    </aside>

    <div class="lg:pl-64 print:pl-0">
      <AppHeader />
      <main id="main" tabindex="-1" class="mx-auto max-w-5xl px-4 py-6 pb-28 lg:pb-10">
        <slot />
      </main>
    </div>

    <nav
      class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-default bg-default pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
      :aria-label="t('nav.main')"
    >
      <NuxtLink
        v-for="item in primary"
        :key="item.key"
        :to="item.to"
        class="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs"
        :class="route.path === item.to ? 'text-primary' : 'text-muted'"
      >
        <UIcon :name="item.icon" class="size-5" />
        {{ t(`nav.${item.key}`) }}
      </NuxtLink>
      <UDrawer v-model:open="open" :title="t('nav.more')">
        <button
          type="button"
          class="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-xs text-muted"
        >
          <UIcon name="i-lucide-ellipsis" class="size-5" />
          {{ t('nav.more') }}
        </button>
        <template #body>
          <div class="grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)]">
            <UButton
              v-for="item in secondary"
              :key="item.key"
              :to="item.to"
              :icon="item.icon"
              :label="t(`nav.${item.key}`)"
              color="neutral"
              variant="soft"
              class="min-h-11 justify-start"
            />
          </div>
        </template>
      </UDrawer>
    </nav>
  </div>
</template>
