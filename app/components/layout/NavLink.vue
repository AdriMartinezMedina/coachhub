<script setup lang="ts">
import type { NavItem } from '~/types/navigation'

defineProps<{ item: NavItem; active: boolean }>()
const { t } = useI18n()
</script>

<template>
  <NuxtLink
    :to="item.to"
    :aria-current="active ? 'page' : undefined"
    class="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-primary"
    :class="
      active
        ? 'bg-primary-soft font-semibold text-primary'
        : 'font-medium text-toned hover:bg-elevated hover:text-highlighted'
    "
  >
    <UIcon :name="item.icon" class="size-5 shrink-0" />
    <span class="truncate">{{ t(`nav.${item.key}`) }}</span>
  </NuxtLink>
</template>
