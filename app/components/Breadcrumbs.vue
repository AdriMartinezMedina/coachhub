<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

defineProps<{ items: BreadcrumbItem[] }>()
</script>

<template>
  <UBreadcrumb :items="items" :ui="{ link: 'text-sm', linkLabel: 'truncate max-w-56' }" />
</template>
