<script setup lang="ts">
import type { ExerciseEntry } from '~/types/exercise'
import type { SessionBlock } from '~/types/tools'

/** Barra de la sesión: un tramo por bloque, ancho según minutos y color según intensidad. */
const props = defineProps<{ blocks: SessionBlock[]; size?: 'sm' | 'lg' }>()
const { t } = useI18n()
const lookup = useEntryLookup()

const total = computed(() => props.blocks.reduce((n, b) => n + b.durationMin, 0))
const intensityOf = (b: SessionBlock) =>
  b.path ? ((lookup(b.path) as ExerciseEntry | undefined)?.intensity ?? 'custom') : 'custom'
const TONE: Record<string, string> = {
  low: 'bg-pitch-200 text-pitch-900 dark:bg-pitch-900 dark:text-pitch-200',
  medium: 'bg-pitch-400 text-pitch-950',
  high: 'bg-pitch-700 text-white',
  custom: 'bg-accented text-toned',
}
const segments = computed(() =>
  props.blocks.map((b) => ({
    ...b,
    tone: TONE[intensityOf(b)],
    pct: (b.durationMin / total.value) * 100,
  })),
)
</script>

<template>
  <div v-if="blocks.length" class="space-y-2">
    <div
      class="flex w-full gap-0.5 overflow-hidden rounded-lg"
      :class="size === 'lg' ? 'h-10' : 'h-2'"
      role="img"
      :aria-label="t('tools.sessions.timelineLabel', { n: blocks.length, total })"
    >
      <div
        v-for="s in segments"
        :key="s.id"
        class="flex min-w-1 items-center justify-center overflow-hidden px-1 text-[11px] font-bold whitespace-nowrap"
        :class="s.tone"
        :style="{ width: `${s.pct}%` }"
        :title="`${s.title} · ${s.durationMin} min`"
      >
        <span v-if="size === 'lg' && s.pct > 9" class="truncate font-mono"
          >{{ s.durationMin }}′</span
        >
      </div>
    </div>
    <ul v-if="size === 'lg'" class="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted">
      <li
        v-for="k in ['low', 'medium', 'high', 'custom']"
        :key="k"
        class="inline-flex items-center gap-1.5"
      >
        <span class="size-3 rounded" :class="TONE[k]" />
        {{ t(`tools.sessions.tone.${k}`) }}
      </li>
    </ul>
  </div>
</template>
