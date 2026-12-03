<script setup lang="ts">
import { useAnalyticsStore } from '~/stores/analytics'

const { t } = useI18n()
const analytics = useAnalyticsStore()
const visible = computed(() => analytics.ready && analytics.consent === null)
</script>

<template>
  <section
    v-if="visible"
    role="region"
    :aria-label="t('analytics.title')"
    class="fixed inset-x-0 bottom-16 z-40 mx-auto max-w-xl rounded-lg border border-default bg-default p-4 shadow-lg lg:bottom-4"
    data-testid="analytics-consent"
  >
    <p class="font-semibold">{{ t('analytics.title') }}</p>
    <p class="mt-1 text-sm text-muted">{{ t('analytics.body') }}</p>
    <div class="mt-3 flex gap-2">
      <UButton
        :label="t('analytics.accept')"
        class="min-h-11"
        data-testid="analytics-accept"
        @click="analytics.setConsent('granted')"
      />
      <UButton
        :label="t('analytics.decline')"
        color="neutral"
        variant="outline"
        class="min-h-11"
        data-testid="analytics-decline"
        @click="analytics.setConsent('denied')"
      />
    </div>
  </section>
</template>
