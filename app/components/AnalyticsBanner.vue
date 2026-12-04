<script setup lang="ts">
import { useAnalyticsStore } from '~/stores/analytics'

const { t } = useI18n()
const analytics = useAnalyticsStore()
const visible = computed(() => analytics.ready && analytics.consent === null)
const root = ref<HTMLElement | null>(null)
useBannerSpace('analytics', root)
</script>

<template>
  <section
    v-if="visible"
    ref="root"
    role="region"
    :aria-label="t('analytics.title')"
    class="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl rounded-2xl border border-default bg-default p-4 shadow-raised lg:bottom-6 lg:left-70 lg:ml-auto lg:mr-6 print:hidden"
    data-testid="analytics-consent"
  >
    <div class="flex gap-3">
      <span class="icon-tile size-10"><UIcon name="i-lucide-chart-pie" class="size-5" /></span>
      <div class="min-w-0">
        <p class="font-semibold text-highlighted">{{ t('analytics.title') }}</p>
        <p class="mt-1 text-sm text-muted">{{ t('analytics.body') }}</p>
      </div>
    </div>
    <div class="mt-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
      <UButton
        :label="t('analytics.decline')"
        color="neutral"
        variant="outline"
        class="justify-center"
        data-testid="analytics-decline"
        @click="analytics.setConsent('denied')"
      />
      <UButton
        :label="t('analytics.accept')"
        class="justify-center"
        data-testid="analytics-accept"
        @click="analytics.setConsent('granted')"
      />
    </div>
  </section>
</template>
