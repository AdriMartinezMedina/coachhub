<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <span
    class="inline-flex min-h-6 items-center rounded-full bg-elevated px-2.5 text-[13px] font-medium text-toned"
  >
    {{ label }}
  </span>
</template>
