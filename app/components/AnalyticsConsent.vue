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
  <UFormField :label="t('analytics.title')" :help="t('analytics.body')">
    <USwitch v-model="enabled" :aria-label="t('analytics.title')" data-testid="analytics-toggle" />
  </UFormField>
</template>
