<script setup lang="ts">
defineProps<{ icon: string; title: string }>()
</script>

<template>
  <section class="card space-y-5 p-4 md:p-6">
    <h2 class="flex items-center gap-3 text-[17px] font-semibold">
      <span class="icon-tile size-9 rounded-lg"><UIcon :name="icon" class="size-4.5" /></span>
      {{ title }}
    </h2>
    <slot />
  </section>
</template>
