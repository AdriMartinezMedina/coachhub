<script setup lang="ts">
const { t } = useI18n()
const { $pwa } = useNuxtApp()
const dismissed = ref(false)
</script>

<template>
  <div
    v-if="$pwa?.needRefresh && !dismissed"
    role="status"
    class="fixed inset-x-4 bottom-20 z-40 flex items-center gap-2 rounded-lg border border-default bg-elevated p-3 shadow-lg lg:bottom-4 lg:left-auto lg:max-w-sm print:hidden"
  >
    <p class="flex-1 text-sm">{{ t('update.message') }}</p>
    <UButton
      size="sm"
      :label="t('update.action')"
      class="min-h-11"
      @click="$pwa.updateServiceWorker()"
    />
    <UButton
      size="sm"
      color="neutral"
      variant="ghost"
      class="min-h-11"
      :label="t('update.dismiss')"
      @click="dismissed = true"
    />
  </div>
</template>
