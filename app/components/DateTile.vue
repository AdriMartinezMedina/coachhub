<script setup lang="ts">
/** Baldosa de fecha: día de la semana, día en mono y mes. */
const props = defineProps<{ date: string; soft?: boolean }>()
const { locale } = useI18n()
const d = computed(() => new Date(`${props.date}T12:00:00`))
const weekday = computed(() =>
  d.value.toLocaleDateString(locale.value, { weekday: 'short' }).replace('.', ''),
)
const month = computed(() =>
  d.value.toLocaleDateString(locale.value, { month: 'short' }).replace('.', ''),
)
</script>

<template>
  <span
    class="flex h-[60px] w-14 flex-none flex-col items-center justify-center rounded-xl"
    :class="soft ? 'bg-primary-soft text-primary' : 'bg-elevated text-highlighted'"
  >
    <span class="eyebrow text-[10px] leading-3 opacity-80">{{ weekday }}</span>
    <span class="font-mono text-[22px] leading-6 font-bold">{{ d.getDate() }}</span>
    <span class="text-[11px] leading-3 font-medium opacity-80">{{ month }}</span>
  </span>
</template>
