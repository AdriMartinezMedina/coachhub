<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const online = useOnline()
const userData = useUserDataStore()
const toolDocs = useToolDocsStore()

const pending = computed(() => userData.pending + toolDocs.pending)
const label = computed(() => {
  if (!online.value) return t('offline.badge')
  if (userData.syncing) return t('offline.syncing')
  return t('offline.pending', { count: pending.value })
})
const visible = computed(() => !online.value || pending.value > 0)
</script>

<template>
  <div role="status" aria-live="polite" class="shrink-0">
    <UBadge
      v-if="visible"
      :color="online ? 'primary' : 'warning'"
      variant="subtle"
      size="lg"
      :icon="online ? 'i-lucide-refresh-cw' : 'i-lucide-wifi-off'"
      :label="label"
      :ui="{ label: 'max-sm:sr-only' }"
      class="min-h-8"
      data-testid="connection-status"
    />
  </div>
</template>
