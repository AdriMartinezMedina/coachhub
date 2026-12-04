<script setup lang="ts">
import { useAnalyticsStore } from '~/stores/analytics'

const { t } = useI18n()
const analytics = useAnalyticsStore()
const enabled = computed({
  get: () => analytics.consent === 'granted',
  set: (v: boolean) => void analytics.setConsent(v ? 'granted' : 'denied'),
})
</script>

<template>
  <label class="flex cursor-pointer items-start gap-4">
    <span class="min-w-0 flex-1">
      <span class="block font-semibold text-highlighted">{{ t('analytics.title') }}</span>
      <span class="mt-1 block text-sm text-muted">{{ t('analytics.body') }}</span>
    </span>
    <USwitch
      v-model="enabled"
      size="xl"
      :aria-label="t('analytics.title')"
      data-testid="analytics-toggle"
    />
  </label>
</template>
