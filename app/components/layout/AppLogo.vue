<script setup lang="ts">
defineProps<{ compact?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <NuxtLink
    to="/"
    class="flex min-h-11 items-center gap-2.5 rounded-xl font-extrabold tracking-tight text-highlighted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    :aria-label="compact ? t('app.name') : undefined"
  >
    <span class="grid size-9 place-items-center rounded-xl bg-primary text-inverted">
      <UIcon name="i-lucide-trophy" class="size-5" />
    </span>
    <span v-if="!compact" class="text-lg">{{ t('app.name') }}</span>
  </NuxtLink>
</template>
