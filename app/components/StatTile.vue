<script setup lang="ts">
defineProps<{ to: string; icon: string; value: string | number; label: string; hint?: string }>()
</script>

<template>
  <NuxtLink :to="to" class="card-link flex flex-col gap-3 p-4 md:p-5">
    <div class="flex items-center justify-between">
      <span class="icon-tile size-10"><UIcon :name="icon" class="size-5" /></span>
      <UIcon name="i-lucide-chevron-right" class="size-5 text-dimmed" />
    </div>
    <div>
      <p
        class="text-[28px] leading-8 font-bold text-highlighted"
        :class="typeof value === 'number' ? 'font-mono tabular-nums' : 'text-xl leading-8'"
      >
        {{ value }}
      </p>
      <p class="font-semibold text-highlighted">{{ label }}</p>
      <p v-if="hint" class="text-sm text-muted">{{ hint }}</p>
    </div>
  </NuxtLink>
</template>
