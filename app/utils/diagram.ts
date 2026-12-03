import type {
  DiagramArrow,
  DiagramArrowType,
  DiagramField,
  DiagramItem,
  ExerciseDiagram,
} from '~/types/exercise'

export interface DiagramLine {
  kind: 'line' | 'rect' | 'circle'
  attrs: Record<string, number>
}

export interface DiagramGeometry {
  width: number
  height: number
  lines: DiagramLine[]
  items: (DiagramItem & { cx: number; cy: number })[]
  arrows: (DiagramArrow & { x1: number; y1: number; x2: number; y2: number })[]
}

const SIZES: Record<DiagramField, { width: number; height: number }> = {
  full: { width: 105, height: 68 },
  f8: { width: 64, height: 44 },
  f7: { width: 50, height: 32 },
  half: { width: 68, height: 52.5 },
  box: { width: 40, height: 40 },
  none: { width: 40, height: 40 },
}

const clamp = (n: number) => Math.min(100, Math.max(0, n))

/** Marcas del campo (en metros) para la vista elegida. */
function fieldLines(field: DiagramField): DiagramLine[] {
  const { width: w, height: h } = SIZES[field]
  if (field === 'none') return []
  const line = (x1: number, y1: number, x2: number, y2: number): DiagramLine => ({
    kind: 'line',
    attrs: { x1, y1, x2, y2 },
  })
  const rect = (x: number, y: number, width: number, height: number): DiagramLine => ({
    kind: 'rect',
    attrs: { x, y, width, height },
  })
  if (field === 'box') return [rect(0.5, 0.5, w - 1, h - 1)]
  if (field === 'half') {
    return [
      rect(0.5, 0.5, w - 1, h - 1),
      rect((w - 40.3) / 2, 0.5, 40.3, 16.5),
      rect((w - 18.3) / 2, 0.5, 18.3, 5.5),
      { kind: 'circle', attrs: { cx: w / 2, cy: h, r: 9.15 } },
    ]
  }
  const m = PITCH_MARKS[field as 'full' | 'f8' | 'f7']
  return [
    rect(0.5, 0.5, w - 1, h - 1),
    line(w / 2, 0.5, w / 2, h - 0.5),
    { kind: 'circle', attrs: { cx: w / 2, cy: h / 2, r: m.circle } },
    rect(0.5, (h - m.boxW) / 2, m.boxD, m.boxW),
    rect(w - 0.5 - m.boxD, (h - m.boxW) / 2, m.boxD, m.boxW),
    rect(0.5, (h - m.smallW) / 2, m.smallD, m.smallW),
    rect(w - 0.5 - m.smallD, (h - m.smallW) / 2, m.smallD, m.smallW),
  ]
}

/** Medidas (m) de las áreas según el formato: grande, pequeña y círculo central. */
const PITCH_MARKS = {
  full: { boxD: 16.5, boxW: 40.3, smallD: 5.5, smallW: 18.3, circle: 9.15 },
  f8: { boxD: 10, boxW: 26, smallD: 4, smallW: 12, circle: 6 },
  f7: { boxD: 8, boxW: 20, smallD: 3, smallW: 10, circle: 5 },
}

/** Convierte el JSON del diagrama (coordenadas en %) en geometría SVG. */
export function buildDiagramGeometry(diagram: ExerciseDiagram): DiagramGeometry {
  const { width, height } = SIZES[diagram.field]
  const px = (x: number) => (clamp(x) / 100) * width
  const py = (y: number) => (clamp(y) / 100) * height
  return {
    width,
    height,
    lines: fieldLines(diagram.field),
    items: diagram.items.map((i) => ({ ...i, cx: px(i.x), cy: py(i.y) })),
    arrows: diagram.arrows.map((a) => ({
      ...a,
      x1: px(a.from[0]),
      y1: py(a.from[1]),
      x2: px(a.to[0]),
      y2: py(a.to[1]),
    })),
  }
}

export const arrowStyle: Record<DiagramArrowType, { dash?: string; width: number }> = {
  pass: { dash: '1.2 0.8', width: 0.5 },
  run: { dash: '0.4 0.9', width: 0.6 },
  dribble: { width: 0.5 },
  shot: { width: 0.9 },
}
