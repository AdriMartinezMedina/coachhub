<script setup lang="ts">
/** Dorsal circular en mono; el portero va invertido para distinguirlo de un vistazo. */
withDefaults(
  defineProps<{
    number: number | null
    size?: 32 | 40 | 48
    goalkeeper?: boolean
    dim?: boolean
  }>(),
  {
    size: 40,
    goalkeeper: false,
    dim: false,
  },
)
</script>

<template>
  <span
    class="grid flex-none place-items-center rounded-full font-mono font-bold tabular-nums"
    :class="[
      goalkeeper ? 'bg-inverted text-inverted' : 'bg-primary-soft text-primary',
      size === 32 ? 'size-8 text-sm' : size === 48 ? 'size-12 text-lg' : 'size-10',
      dim ? 'opacity-50' : '',
    ]"
    aria-hidden="true"
  >
    {{ number ?? '·' }}
  </span>
</template>
