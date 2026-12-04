<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
    heading?: 'p' | 'h1' | 'h2'
  }>(),
  { icon: undefined, description: undefined, heading: 'p' },
)
</script>

<template>
  <div
    class="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-accented bg-default/60 px-6 py-10 text-center"
  >
    <span class="mb-1 grid size-14 place-items-center rounded-2xl bg-elevated text-muted">
      <UIcon :name="icon ?? 'i-lucide-search-x'" class="size-7" />
    </span>
    <component
      :is="heading"
      class="font-semibold text-highlighted"
      :class="heading === 'h1' ? 'text-2xl' : 'text-[17px]'"
    >
      {{ title }}
    </component>
    <p v-if="description" class="max-w-md text-sm text-muted">{{ description }}</p>
    <div v-if="$slots.default" class="mt-2 flex flex-wrap justify-center gap-2">
      <slot />
    </div>
  </div>
</template>
