<script setup lang="ts">
import type { NavGroup } from '~/types/navigation'

defineProps<{ group: NavGroup; wide?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <div class="card p-4 md:p-5">
    <p class="eyebrow text-primary">{{ t(`nav.areas.${group.area}`) }}</p>
    <h3 class="mt-1 text-[17px] font-semibold">{{ t(`home.areas.${group.area}`) }}</h3>
    <ul class="mt-3 grid gap-x-4" :class="wide ? 'md:grid-cols-2' : ''">
      <li v-for="item in group.items" :key="item.key">
        <NuxtLink
          :to="item.to"
          class="-mx-2 flex min-h-11 items-center gap-3 rounded-xl px-2 text-[15px] font-medium text-highlighted hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
        >
          <UIcon :name="item.icon" class="size-5 shrink-0 text-primary" />
          <span class="flex-1 truncate">{{ t(`nav.${item.key}`) }}</span>
          <UIcon name="i-lucide-chevron-right" class="size-4 text-dimmed" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
