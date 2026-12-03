<script setup lang="ts">
defineProps<{ count?: number }>()
</script>

<template>
  <div class="grid gap-3 sm:grid-cols-2" aria-busy="true">
    <USkeleton v-for="n in count ?? 4" :key="n" class="h-32 rounded-lg" />
  </div>
</template>
