<script setup lang="ts">
import type { BoardData, BoardTool, ZoneColor } from '~/types/tools'

const props = defineProps<{
  data: BoardData
  tool: BoardTool
  zoneColor: ZoneColor
  label: string
}>()
const emit = defineEmits<{ change: [data: BoardData] }>()

const { t } = useI18n()
const svg = ref<SVGSVGElement | null>(null)
const uid = useId()
const geo = computed(() => buildDiagramGeometry({ field: props.data.field, items: [], arrows: [] }))

const ZONE_FILL: Record<ZoneColor, string> = {
  blue: '#2563eb',
  red: '#dc2626',
  yellow: '#eab308',
}

type Pt = [number, number]
const drag = ref<{ id: string; moved: boolean; x: number; y: number } | null>(null)
const draft = ref<{ from: Pt; to: Pt } | null>(null)

const px = (x: number) => (x / 100) * geo.value.width
const py = (y: number) => (y / 100) * geo.value.height

const items = computed(() =>
  props.data.items.map((i) =>
    drag.value?.id === i.id ? { ...i, x: drag.value.x, y: drag.value.y } : i,
  ),
)

const point = (e: PointerEvent): Pt =>
  toPercent(e.clientX, e.clientY, svg.value!.getBoundingClientRect())
const elementId = (e: PointerEvent) =>
  (e.target as Element | null)?.closest('[data-el-id]')?.getAttribute('data-el-id') ?? null
const newId = () => crypto.randomUUID()

function onDown(e: PointerEvent) {
  if (!svg.value || e.button > 0) return
  const p = point(e)
  const id = elementId(e)
  const { tool } = props
  if (tool === 'erase') {
    if (id) emit('change', removeElement(props.data, id))
    return
  }
  if (tool === 'select') {
    const hit = props.data.items.find((i) => i.id === id)
    if (!hit) return
    svg.value.setPointerCapture(e.pointerId)
    drag.value = { id: hit.id, moved: false, x: hit.x, y: hit.y }
    return
  }
  if (isItemTool(tool)) {
    emit('change', addItem(props.data, tool, p[0], p[1], newId()))
    return
  }
  svg.value.setPointerCapture(e.pointerId)
  draft.value = { from: p, to: p }
}

function onMove(e: PointerEvent) {
  if (!drag.value && !draft.value) return
  const p = point(e)
  if (drag.value) drag.value = { ...drag.value, moved: true, x: p[0], y: p[1] }
  else if (draft.value) draft.value = { from: draft.value.from, to: p }
}

function onUp() {
  const { tool } = props
  if (drag.value) {
    const d = drag.value
    drag.value = null
    if (d.moved) emit('change', moveItem(props.data, d.id, d.x, d.y))
  } else if (draft.value) {
    const { from, to } = draft.value
    draft.value = null
    const next = isArrowTool(tool)
      ? addArrow(props.data, tool, from, to, newId())
      : addZone(props.data, from, to, props.zoneColor, newId())
    if (next !== props.data) emit('change', next)
  }
}

function onKey(e: KeyboardEvent, id: string) {
  if (isDeleteKey(e.key)) {
    e.preventDefault()
    emit('change', removeElement(props.data, id))
    svg.value?.focus()
    return
  }
  const step = keyboardStep(e.key, e.shiftKey)
  const item = props.data.items.find((i) => i.id === id)
  if (!step || !item) return
  e.preventDefault()
  emit('change', moveItem(props.data, id, item.x + step[0], item.y + step[1]))
}

const itemName = (type: string, label?: string) =>
  [t(`tools.board.tool.${type}`), label].filter(Boolean).join(' ')

const cancel = () => {
  drag.value = null
  draft.value = null
}

const draftZone = computed(() => {
  if (!draft.value || isArrowTool(props.tool)) return null
  const [a, b] = [draft.value.from, draft.value.to]
  return {
    x: px(Math.min(a[0], b[0])),
    y: py(Math.min(a[1], b[1])),
    width: px(Math.abs(a[0] - b[0])),
    height: py(Math.abs(a[1] - b[1])),
  }
})

const cursor = computed(() =>
  props.tool === 'select'
    ? 'cursor-grab'
    : props.tool === 'erase'
      ? 'cursor-pointer'
      : 'cursor-crosshair',
)

async function toPng(): Promise<Blob> {
  if (!svg.value) throw new Error('board-not-mounted')
  return svgToPng(svg.value, 1600)
}
defineExpose({ toPng })
</script>

<template>
  <svg
    ref="svg"
    :viewBox="`0 0 ${geo.width} ${geo.height}`"
    role="group"
    :aria-label="label"
    tabindex="-1"
    class="w-full max-w-3xl touch-none select-none rounded-lg border border-default"
    :class="cursor"
    data-testid="board-canvas"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="cancel"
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
    <rect
      v-for="z in data.zones"
      :key="z.id"
      :data-el-id="z.id"
      class="board-el"
      tabindex="0"
      role="button"
      :aria-label="t('tools.board.tool.zone')"
      :x="px(z.x)"
      :y="py(z.y)"
      :width="px(z.w)"
      :height="py(z.h)"
      :fill="ZONE_FILL[z.color]"
      fill-opacity="0.3"
      :stroke="ZONE_FILL[z.color]"
      stroke-width="0.3"
      @keydown="onKey($event, z.id)"
    />
    <rect
      v-if="draftZone"
      v-bind="draftZone"
      :fill="ZONE_FILL[zoneColor]"
      fill-opacity="0.2"
      stroke-dasharray="1 1"
      :stroke="ZONE_FILL[zoneColor]"
      stroke-width="0.3"
    />
    <g
      v-for="a in data.arrows"
      :key="a.id"
      :data-el-id="a.id"
      class="board-el"
      tabindex="0"
      role="button"
      :aria-label="t(`tools.board.tool.${a.type}`)"
      @keydown="onKey($event, a.id)"
    >
      <line
        :x1="px(a.from[0])"
        :y1="py(a.from[1])"
        :x2="px(a.to[0])"
        :y2="py(a.to[1])"
        stroke="transparent"
        stroke-width="3"
      />
      <line
        :x1="px(a.from[0])"
        :y1="py(a.from[1])"
        :x2="px(a.to[0])"
        :y2="py(a.to[1])"
        stroke="#111827"
        stroke-linecap="round"
        :stroke-width="arrowStyle[a.type].width"
        :stroke-dasharray="arrowStyle[a.type].dash"
        :marker-end="`url(#${uid}-head)`"
      />
    </g>
    <line
      v-if="draft && isArrowTool(tool)"
      :x1="px(draft.from[0])"
      :y1="py(draft.from[1])"
      :x2="px(draft.to[0])"
      :y2="py(draft.to[1])"
      stroke="#111827"
      stroke-opacity="0.6"
      stroke-linecap="round"
      :stroke-width="arrowStyle[tool].width"
      :stroke-dasharray="arrowStyle[tool].dash"
      :marker-end="`url(#${uid}-head)`"
    />
    <g
      v-for="it in items"
      :key="it.id"
      :data-el-id="it.id"
      class="board-el"
      tabindex="0"
      role="button"
      :aria-label="itemName(it.type, it.label)"
      data-testid="board-item"
      @keydown="onKey($event, it.id)"
    >
      <circle :cx="px(it.x)" :cy="py(it.y)" r="3.2" fill="transparent" />
      <DiagramItemShape :type="it.type" :cx="px(it.x)" :cy="py(it.y)" :label="it.label" />
    </g>
  </svg>
</template>
