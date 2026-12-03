<script setup lang="ts">
defineProps<{ icon?: string; title: string; description?: string }>()
</script>

<template>
  <div
    class="flex flex-col items-center gap-2 rounded-lg border border-dashed border-default p-8 text-center"
  >
    <UIcon :name="icon ?? 'i-lucide-search-x'" class="size-8 text-muted" />
    <p class="font-medium">{{ title }}</p>
    <p v-if="description" class="text-sm text-muted">{{ description }}</p>
    <slot />
  </div>
</template>
