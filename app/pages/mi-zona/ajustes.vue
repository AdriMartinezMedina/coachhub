<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'
import type { UserSettings } from '~/types/userData'

const { t } = useI18n()
const store = useUserDataStore()
const name = ref(store.settings.displayName)
const saved = ref(false)
useSeoMeta({ title: () => `${t('zone.settings')} · ${t('app.name')}` })

watch(
  () => store.settings.displayName,
  (v) => (name.value = v),
)

const locales = [
  { label: 'Español', value: 'es' },
  { label: 'English', value: 'en' },
]
const themes = computed(() =>
  (['system', 'light', 'dark'] as const).map((v) => ({ label: t(`zone.theme.${v}`), value: v })),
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
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.settings') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('zone.settings') }}</h1>
    <UCard>
      <div class="space-y-4">
        <UFormField :label="t('zone.displayName')">
          <form class="flex gap-2" @submit.prevent="update({ displayName: name.trim() })">
            <UInput v-model="name" class="flex-1" maxlength="60" data-testid="display-name" />
            <UButton type="submit" icon="i-lucide-check">{{ t('zone.save') }}</UButton>
          </form>
        </UFormField>
        <UFormField :label="t('settings.language')">
          <USelect
            :model-value="store.settings.locale"
            :items="locales"
            class="w-full sm:w-64"
            @update:model-value="(v: string) => update({ locale: v as UserSettings['locale'] })"
          />
        </UFormField>
        <UFormField :label="t('zone.themeLabel')">
          <USelect
            :model-value="store.settings.theme"
            :items="themes"
            class="w-full sm:w-64"
            @update:model-value="(v: string) => update({ theme: v as UserSettings['theme'] })"
          />
        </UFormField>
        <UFormField :label="t('zone.ageGroup')" :help="t('zone.ageGroupHelp')">
          <USelect
            :model-value="store.settings.ageGroup"
            :items="ageOptions"
            class="w-full sm:w-64"
            @update:model-value="(v: string) => update({ ageGroup: v })"
          />
        </UFormField>
        <AnalyticsConsent />
        <p v-if="saved" class="text-sm text-success" role="status">{{ t('zone.saved') }}</p>
      </div>
    </UCard>
  </section>
</template>
