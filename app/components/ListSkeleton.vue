<script setup lang="ts">
defineProps<{ count?: number }>()
</script>

<template>
  <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
    <div v-for="n in count ?? 6" :key="n" class="card space-y-3 p-4">
      <div class="flex gap-3">
        <USkeleton class="size-10 rounded-xl" />
        <div class="flex-1 space-y-2">
          <USkeleton class="h-4 w-3/4" />
          <USkeleton class="h-3 w-full" />
          <USkeleton class="h-3 w-2/3" />
        </div>
      </div>
      <USkeleton class="h-6 w-1/2 rounded-full" />
    </div>
  </div>
</template>
