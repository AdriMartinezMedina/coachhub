import type { DiagramArrowType, DiagramItemType } from '~/types/exercise'
import type { BoardData, BoardField, BoardTool, BoardZone, ZoneColor } from '~/types/tools'

const MIN_ZONE = 3
const NUMBERED: DiagramItemType[] = ['player', 'opponent']

export const clampPct = (n: number) => Math.min(100, Math.max(0, n))

export const emptyBoard = (field: BoardField): BoardData => ({
  field,
  items: [],
  arrows: [],
  zones: [],
})

/** Cambia el formato de campo conservando lo dibujado (las coordenadas son relativas). */
export const changeField = (data: BoardData, field: BoardField): BoardData => ({
  ...data,
  field,
})

export const isItemTool = (tool: BoardTool): tool is DiagramItemType =>
  ['player', 'opponent', 'gk', 'neutral', 'cone', 'ball', 'goal'].includes(tool)

export const isArrowTool = (tool: BoardTool): tool is DiagramArrowType =>
  ['pass', 'run', 'dribble', 'shot'].includes(tool)

/** Convierte coordenadas de pantalla en % del área dibujada. */
export function toPercent(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): [number, number] {
  if (!rect.width || !rect.height) return [0, 0]
  return [
    clampPct(((clientX - rect.left) / rect.width) * 100),
    clampPct(((clientY - rect.top) / rect.height) * 100),
  ]
}

export function addItem(
  data: BoardData,
  type: DiagramItemType,
  x: number,
  y: number,
  id: string,
): BoardData {
  const label = NUMBERED.includes(type)
    ? String(data.items.filter((i) => i.type === type).length + 1)
    : undefined
  return { ...data, items: [...data.items, { id, type, x: clampPct(x), y: clampPct(y), label }] }
}

export const moveItem = (data: BoardData, id: string, x: number, y: number): BoardData => ({
  ...data,
  items: data.items.map((i) => (i.id === id ? { ...i, x: clampPct(x), y: clampPct(y) } : i)),
})

/** Una flecha demasiado corta es un toque accidental, no un trazo. */
export function addArrow(
  data: BoardData,
  type: DiagramArrowType,
  from: [number, number],
  to: [number, number],
  id: string,
): BoardData {
  if (Math.hypot(to[0] - from[0], to[1] - from[1]) < MIN_ZONE) return data
  return { ...data, arrows: [...data.arrows, { id, type, from, to }] }
}

export function addZone(
  data: BoardData,
  a: [number, number],
  b: [number, number],
  color: ZoneColor,
  id: string,
): BoardData {
  const zone: BoardZone = {
    id,
    x: Math.min(a[0], b[0]),
    y: Math.min(a[1], b[1]),
    w: Math.abs(a[0] - b[0]),
    h: Math.abs(a[1] - b[1]),
    color,
  }
  if (zone.w < MIN_ZONE || zone.h < MIN_ZONE) return data
  return { ...data, zones: [...data.zones, zone] }
}

export const removeElement = (data: BoardData, id: string): BoardData => ({
  ...data,
  items: data.items.filter((i) => i.id !== id),
  arrows: data.arrows.filter((a) => a.id !== id),
  zones: data.zones.filter((z) => z.id !== id),
})

export const isEmptyBoard = (data: BoardData) =>
  !data.items.length && !data.arrows.length && !data.zones.length

const KEY_DELTAS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Desplazamiento (en %) de una pieza al pulsar una flecha; Mayús da un salto grande. */
export function keyboardStep(key: string, shift: boolean): [number, number] | null {
  const delta = KEY_DELTAS[key]
  if (!delta) return null
  const size = shift ? 10 : 2
  return [delta[0] * size, delta[1] * size]
}

export const isDeleteKey = (key: string): boolean => key === 'Delete' || key === 'Backspace'
