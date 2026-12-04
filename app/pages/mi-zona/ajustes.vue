<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'
import type { UserSettings } from '~/types/userData'

const { t } = useI18n()
const store = useUserDataStore()
const name = ref(store.settings.displayName)
const saved = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | undefined
useSeoMeta({ title: () => `${t('zone.settings')} · ${t('app.name')}` })

watch(
  () => store.settings.displayName,
  (v) => (name.value = v),
)

const locales = [
  { label: 'Español', value: 'es' as const },
  { label: 'English', value: 'en' as const },
]
const themes = computed(() =>
  (
    [
      ['system', 'i-lucide-monitor'],
      ['light', 'i-lucide-sun'],
      ['dark', 'i-lucide-moon'],
    ] as const
  ).map(([v, icon]) => ({ label: t(`zone.theme.${v}`), value: v, icon })),
)
const ageOptions = computed(() => [
  { label: t('zone.noPreference'), value: 'all' },
  ...['prebenjamín', 'benjamín', 'alevín', 'infantil', 'cadete', 'juvenil', 'senior'].map((a) => ({
    label: t(`ages.${a}`),
    value: a,
  })),
])

async function update(patch: Partial<UserSettings>) {
  await store.saveSettings(patch)
  saved.value = true
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => (saved.value = false), 3000)
}
onBeforeUnmount(() => clearTimeout(hideTimer))

const locale = computed({
  get: () => store.settings.locale,
  set: (v: UserSettings['locale']) => void update({ locale: v }),
})
const theme = computed({
  get: () => store.settings.theme,
  set: (v: UserSettings['theme']) => void update({ theme: v }),
})
</script>

<template>
  <section class="max-w-3xl">
    <PageHeader
      :title="t('zone.settings')"
      icon="i-lucide-settings"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.settings') },
      ]"
    />
    <div class="space-y-4">
      <SettingsGroup icon="i-lucide-user-round" :title="t('zone.groups.profile')">
        <UFormField :label="t('zone.displayName')" :help="t('zone.nameHelp')">
          <form
            class="flex flex-col gap-2 sm:flex-row md:max-w-[520px]"
            @submit.prevent="update({ displayName: name.trim() })"
          >
            <UInput v-model="name" class="flex-1" maxlength="60" data-testid="display-name" />
            <UButton type="submit" icon="i-lucide-check" class="justify-center">
              {{ t('zone.save') }}
            </UButton>
          </form>
        </UFormField>
      </SettingsGroup>

      <SettingsGroup icon="i-lucide-palette" :title="t('zone.groups.appearance')">
        <UFormField :label="t('settings.language')">
          <SegmentedControl
            v-model="locale"
            :items="locales"
            :label="t('settings.language')"
            class="md:max-w-[420px]"
          />
        </UFormField>
        <UFormField :label="t('zone.themeLabel')" :help="t('zone.themeHint')">
          <SegmentedControl
            v-model="theme"
            :items="themes"
            :label="t('zone.themeLabel')"
            class="md:max-w-[420px]"
          />
        </UFormField>
      </SettingsGroup>

      <SettingsGroup icon="i-lucide-shirt" :title="t('zone.groups.training')">
        <UFormField :label="t('zone.ageGroup')" :help="t('zone.ageGroupHelp')">
          <USelect
            :model-value="store.settings.ageGroup"
            :items="ageOptions"
            class="w-full md:w-[420px]"
            @update:model-value="(v: string) => update({ ageGroup: v })"
          />
        </UFormField>
      </SettingsGroup>

      <SettingsGroup icon="i-lucide-shield-check" :title="t('zone.groups.privacy')">
        <AnalyticsConsent />
      </SettingsGroup>
    </div>
    <p
      v-if="saved"
      class="fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex w-fit items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-semibold text-primary shadow-raised lg:bottom-8"
      role="status"
    >
      <UIcon name="i-lucide-check" class="size-4" />{{ t('zone.saved') }}
    </p>
  </section>
</template>
