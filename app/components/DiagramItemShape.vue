<script setup lang="ts">
import type { DiagramItemType } from '~/types/exercise'

defineProps<{ type: DiagramItemType; cx: number; cy: number; label?: string }>()

const COLORS: Partial<Record<DiagramItemType, string>> = {
  player: '#2563eb',
  opponent: '#dc2626',
  neutral: '#eab308',
  gk: '#16a34a',
}
</script>

<template>
  <rect
    v-if="type === 'goal'"
    :x="cx - 3.5"
    :y="cy - 1"
    width="7"
    height="2"
    fill="#ffffff"
    stroke="#111827"
    stroke-width="0.3"
  />
  <polygon
    v-else-if="type === 'cone'"
    :points="`${cx},${cy - 1.2} ${cx + 1.1},${cy + 1} ${cx - 1.1},${cy + 1}`"
    fill="#f97316"
  />
  <circle
    v-else-if="type === 'ball'"
    :cx="cx"
    :cy="cy"
    r="0.9"
    fill="#fff"
    stroke="#111827"
    stroke-width="0.3"
  />
  <g v-else>
    <circle :cx="cx" :cy="cy" r="2" :fill="COLORS[type]" stroke="#fff" stroke-width="0.3" />
    <text
      v-if="label"
      :x="cx"
      :y="cy"
      font-size="2.2"
      fill="#fff"
      text-anchor="middle"
      dominant-baseline="central"
      font-weight="700"
    >
      {{ label }}
    </text>
  </g>
</template>
