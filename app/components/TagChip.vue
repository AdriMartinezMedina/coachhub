<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <UBadge :label="label" color="neutral" variant="subtle" size="md" />
</template>
