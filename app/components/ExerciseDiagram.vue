<script setup lang="ts">
import type { ExerciseDiagram } from '~/types/exercise'

const props = defineProps<{
  diagram: ExerciseDiagram
  label: string
  /** Miniatura decorativa para tarjetas (sin borde ni rol de imagen). */
  thumb?: boolean
}>()
const geo = computed(() => buildDiagramGeometry(props.diagram))
const uid = useId()
</script>

<template>
  <svg
    :viewBox="`0 0 ${geo.width} ${geo.height}`"
    :role="thumb ? undefined : 'img'"
    :aria-label="thumb ? undefined : label"
    :aria-hidden="thumb ? 'true' : undefined"
    :class="thumb ? 'h-full w-full' : 'w-full rounded-xl'"
    :preserveAspectRatio="thumb ? 'xMidYMid slice' : undefined"
    :data-testid="thumb ? undefined : 'exercise-diagram'"
  >
    <defs>
      <marker
        :id="`${uid}-head`"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="4"
        markerHeight="4"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 z" fill="#111827" />
      </marker>
    </defs>
    <rect :width="geo.width" :height="geo.height" fill="#4ade80" />
    <g fill="none" stroke="#ffffff" stroke-width="0.35">
      <template v-for="(l, i) in geo.lines" :key="i">
        <line v-if="l.kind === 'line'" v-bind="l.attrs" />
        <rect v-else-if="l.kind === 'rect'" v-bind="l.attrs" />
        <circle v-else v-bind="l.attrs" />
      </template>
    </g>
    <line
      v-for="(a, i) in geo.arrows"
      :key="`a${i}`"
      :x1="a.x1"
      :y1="a.y1"
      :x2="a.x2"
      :y2="a.y2"
      stroke="#111827"
      stroke-linecap="round"
      :stroke-width="arrowStyle[a.type].width"
      :stroke-dasharray="arrowStyle[a.type].dash"
      :marker-end="`url(#${uid}-head)`"
    />
    <DiagramItemShape
      v-for="(it, i) in geo.items"
      :key="`i${i}`"
      :type="it.type"
      :cx="it.cx"
      :cy="it.cy"
      :label="it.label"
    />
  </svg>
</template>
