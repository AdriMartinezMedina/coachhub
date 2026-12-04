<script setup lang="ts">
const { t } = useI18n()
const { $pwa } = useNuxtApp()
const dismissed = ref(false)
const root = ref<HTMLElement | null>(null)
useBannerSpace('update', root)
</script>

<template>
  <div
    v-if="$pwa?.needRefresh && !dismissed"
    ref="root"
    role="status"
    class="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex flex-wrap items-center gap-3 rounded-2xl border border-default bg-default p-3 pl-4 shadow-raised lg:inset-x-auto lg:right-6 lg:bottom-6 lg:max-w-sm print:hidden"
  >
    <span class="icon-tile size-10"><UIcon name="i-lucide-sparkles" class="size-5" /></span>
    <p class="min-w-0 flex-1 text-sm font-medium text-highlighted">{{ t('update.message') }}</p>
    <div class="flex gap-2">
      <UButton :label="t('update.action')" @click="$pwa.updateServiceWorker()" />
      <UButton
        color="neutral"
        variant="ghost"
        :label="t('update.dismiss')"
        @click="dismissed = true"
      />
    </div>
  </div>
</template>
