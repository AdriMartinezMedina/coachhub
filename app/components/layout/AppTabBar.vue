<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const open = ref(false)
const primary = mainNav.filter((i) => i.primary)

/** «Más» se marca activa cuando la ruta no pertenece a ninguna pestaña principal. */
const moreActive = computed(
  () => !primary.some((i) => isNavActive(i.to, route.path)) && route.path !== '/',
)

watch(
  () => route.fullPath,
  () => (open.value = false),
)
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-30 border-t border-default bg-default/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden"
    :aria-label="t('nav.main')"
  >
    <div class="mx-auto grid max-w-2xl grid-cols-5">
      <NuxtLink
        v-for="item in primary"
        :key="item.key"
        :to="item.to"
        :aria-current="isNavActive(item.to, route.path) ? 'page' : undefined"
        class="group flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
        :class="isNavActive(item.to, route.path) ? 'text-primary' : 'text-muted'"
      >
        <span
          class="grid h-8 w-14 place-items-center rounded-full transition-colors"
          :class="isNavActive(item.to, route.path) ? 'bg-primary-soft' : ''"
        >
          <UIcon :name="item.icon" class="size-5" />
        </span>
        {{ t(`nav.${item.key}`) }}
      </NuxtLink>
      <UDrawer v-model:open="open" :title="t('nav.allSections')" :description="t('nav.moreHint')">
        <button
          type="button"
          class="flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
          :class="moreActive ? 'text-primary' : 'text-muted'"
          data-testid="nav-more"
        >
          <span
            class="grid h-8 w-14 place-items-center rounded-full"
            :class="moreActive ? 'bg-primary-soft' : ''"
          >
            <UIcon name="i-lucide-layout-grid" class="size-5" />
          </span>
          {{ t('nav.more') }}
        </button>
        <template #body>
          <div class="space-y-5 pb-[env(safe-area-inset-bottom)]">
            <section v-for="group in navGroups" :key="group.area">
              <h3 class="eyebrow mb-2 text-muted">{{ t(`nav.areas.${group.area}`) }}</h3>
              <ul class="grid grid-cols-2 gap-2 md:grid-cols-3">
                <li v-for="item in group.items" :key="item.key">
                  <NuxtLink
                    :to="item.to"
                    :aria-current="isNavActive(item.to, route.path) ? 'page' : undefined"
                    class="flex min-h-12 items-center gap-2.5 rounded-xl border px-3 text-sm font-semibold"
                    :class="
                      isNavActive(item.to, route.path)
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-default bg-default text-highlighted'
                    "
                  >
                    <UIcon :name="item.icon" class="size-5 shrink-0 text-primary" />
                    <span class="truncate">{{ t(`nav.${item.key}`) }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </section>
          </div>
        </template>
      </UDrawer>
    </div>
  </nav>
</template>
