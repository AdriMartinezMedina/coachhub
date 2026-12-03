<script setup lang="ts">
const { t, locale, locales, setLocale } = useI18n()
const colorMode = useColorMode()
const query = ref('')

const isDark = computed({
  get: () => colorMode.value === 'dark',
  set: (v: boolean) => (colorMode.preference = v ? 'dark' : 'light'),
})

function onSearch() {
  const q = query.value.trim()
  if (q) navigateTo({ path: '/buscar', query: { q } })
}
</script>

<template>
  <header
    class="sticky top-0 z-20 flex items-center gap-2 border-b border-default bg-default/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur print:hidden"
  >
    <NuxtLink
      to="/"
      :aria-label="t('app.name')"
      class="flex items-center gap-2 py-3 font-bold text-primary lg:hidden"
    >
      <UIcon name="i-lucide-trophy" class="size-6" />
    </NuxtLink>
    <form class="flex-1 py-2" role="search" @submit.prevent="onSearch">
      <UInput
        v-model="query"
        icon="i-lucide-search"
        :placeholder="t('search.placeholder')"
        :aria-label="t('search.label')"
        size="lg"
        class="w-full"
      />
    </form>
    <ConnectionStatus />
    <USelect
      :model-value="locale"
      :items="locales.map((l) => ({ label: l.name ?? l.code, value: l.code }))"
      :aria-label="t('settings.language')"
      class="w-28"
      @update:model-value="(v: string) => setLocale(v as 'es' | 'en')"
    />
    <UButton
      :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
      color="neutral"
      variant="ghost"
      class="size-11 justify-center"
      :aria-label="t('settings.theme')"
      @click="isDark = !isDark"
    />
  </header>
</template>
