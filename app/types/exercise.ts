import type { ContentEntry } from '~/types/content'

export const exerciseCategories = [
  'warmup',
  'technical',
  'tactical',
  'physical',
  'game',
  'goalkeeper',
  'setpiece',
] as const
export type ExerciseCategory = (typeof exerciseCategories)[number]

export const exerciseIntensities = ['low', 'medium', 'high'] as const
export type ExerciseIntensity = (typeof exerciseIntensities)[number]

export const diagramItemTypes = [
  'player',
  'opponent',
  'neutral',
  'gk',
  'cone',
  'goal',
  'ball',
] as const
export type DiagramItemType = (typeof diagramItemTypes)[number]

export const diagramArrowTypes = ['pass', 'run', 'dribble', 'shot'] as const
export type DiagramArrowType = (typeof diagramArrowTypes)[number]

export type DiagramField = 'full' | 'f8' | 'f7' | 'half' | 'box' | 'none'

/** Coordenadas en % (0-100) sobre el área dibujada. */
export interface DiagramItem {
  type: DiagramItemType
  x: number
  y: number
  label?: string
}

export interface DiagramArrow {
  type: DiagramArrowType
  from: [number, number]
  to: [number, number]
}

export interface ExerciseDiagram {
  field: DiagramField
  items: DiagramItem[]
  arrows: DiagramArrow[]
}

export interface ExerciseEntry extends ContentEntry {
  category: ExerciseCategory
  objective: string
  video?: string
  players: { min: number; max: number }
  durationMin: number
  intensity: ExerciseIntensity
  space: string
  material: string[]
  diagram?: ExerciseDiagram
}

export interface ExerciseFilters {
  q: string
  category: string
  level: string
  age: string
  players: number | null
  maxDuration: number | null
  intensity: string
}
