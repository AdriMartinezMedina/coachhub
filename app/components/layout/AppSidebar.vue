<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const home = mainNav[0]!
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-30 hidden w-70 flex-col border-r border-default bg-default lg:flex print:hidden"
  >
    <div class="flex h-16 shrink-0 items-center px-5">
      <LayoutAppLogo />
    </div>
    <nav class="flex-1 overflow-y-auto px-3 pt-2 pb-6" :aria-label="t('nav.main')">
      <LayoutNavLink :item="home" :active="isNavActive(home.to, route.path)" />
      <div v-for="group in navGroups" :key="group.area" class="mt-5">
        <p class="eyebrow mb-1.5 px-3 text-muted">{{ t(`nav.areas.${group.area}`) }}</p>
        <LayoutNavLink
          v-for="item in group.items"
          :key="item.key"
          :item="item"
          :active="isNavActive(item.to, route.path)"
        />
      </div>
    </nav>
  </aside>
</template>
