<script setup lang="ts">
const { t, locale, setLocale } = useI18n()
const colorMode = useColorMode()
const route = useRoute()
const query = ref(String(route.query.q ?? ''))
const input = useTemplateRef<{ inputRef?: HTMLInputElement }>('search')

const isDark = computed({
  get: () => colorMode.value === 'dark',
  set: (v: boolean) => (colorMode.preference = v ? 'dark' : 'light'),
})

function onSearch() {
  const q = query.value.trim()
  if (q) navigateTo({ path: '/buscar', query: { q } })
}

watch(
  () => route.query.q,
  (q) => (query.value = route.path === '/buscar' ? String(q ?? '') : ''),
)

// «/» enfoca el buscador (como en la mayoría de webapps), salvo si ya se está escribiendo.
function onKey(e: KeyboardEvent) {
  const el = e.target as HTMLElement | null
  if (e.key !== '/' || el?.closest('input, textarea, select, [contenteditable]')) return
  e.preventDefault()
  input.value?.inputRef?.focus()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const nextLocale = computed(() => (locale.value === 'es' ? 'en' : 'es'))
</script>

<template>
  <header
    class="sticky top-0 z-20 border-b border-default bg-default/90 pt-[env(safe-area-inset-top)] backdrop-blur print:hidden"
  >
    <div
      class="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 md:h-16 md:gap-3 md:px-6 lg:px-8"
    >
      <LayoutAppLogo compact class="lg:hidden" />
      <form class="min-w-0 flex-1 lg:max-w-xl" role="search" @submit.prevent="onSearch">
        <UInput
          ref="search"
          v-model="query"
          type="search"
          icon="i-lucide-search"
          :placeholder="t('search.placeholder')"
          :aria-label="t('search.label')"
          class="w-full"
          :ui="{ base: 'bg-elevated border-0 ring-0 focus-visible:ring-2' }"
          variant="soft"
        >
          <template #trailing>
            <UKbd value="/" class="hidden lg:inline-flex" />
          </template>
        </UInput>
      </form>
      <div class="ml-auto flex shrink-0 items-center gap-1">
        <ConnectionStatus />
        <UButton
          color="neutral"
          variant="ghost"
          class="hidden min-w-11 justify-center uppercase sm:inline-flex"
          :title="t('settings.switchLanguage')"
          data-testid="locale-toggle"
          @click="setLocale(nextLocale)"
        >
          <!-- El nombre accesible incluye el texto visible («ES») además de la acción. -->
          <span class="sr-only">{{ t('settings.switchLanguage') }}:</span>
          {{ locale }}
        </UButton>
        <UButton
          :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
          color="neutral"
          variant="ghost"
          square
          class="size-11 justify-center"
          :aria-label="t('settings.theme')"
          @click="isDark = !isDark"
        />
      </div>
    </div>
  </header>
</template>
