import { z } from 'zod'
import { diagramArrowTypes, diagramItemTypes } from '~/types/exercise'

export const boardFields = ['full', 'f8', 'f7', 'half'] as const
export type BoardField = (typeof boardFields)[number]

const percent = z.number().min(0).max(100)
const point = z.tuple([percent, percent])

export const boardItemSchema = z.object({
  id: z.string().min(1),
  type: z.enum(diagramItemTypes),
  x: percent,
  y: percent,
  label: z.string().max(3).optional(),
})
export type BoardItem = z.infer<typeof boardItemSchema>

export const boardArrowSchema = z.object({
  id: z.string().min(1),
  type: z.enum(diagramArrowTypes),
  from: point,
  to: point,
})
export type BoardArrow = z.infer<typeof boardArrowSchema>

export const zoneColors = ['blue', 'red', 'yellow'] as const
export type ZoneColor = (typeof zoneColors)[number]

export const boardZoneSchema = z.object({
  id: z.string().min(1),
  x: percent,
  y: percent,
  w: percent,
  h: percent,
  color: z.enum(zoneColors),
})
export type BoardZone = z.infer<typeof boardZoneSchema>

export const boardDataSchema = z.object({
  field: z.enum(boardFields),
  items: z.array(boardItemSchema).default([]),
  arrows: z.array(boardArrowSchema).default([]),
  zones: z.array(boardZoneSchema).default([]),
})
export type BoardData = z.infer<typeof boardDataSchema>

export const sessionBlockSchema = z.object({
  id: z.string().min(1),
  /** Ruta de contenido si viene de la biblioteca; ausente en bloques propios. */
  path: z.string().optional(),
  title: z.string().min(1).max(120),
  durationMin: z.number().int().min(1).max(240),
  notes: z.string().max(500).default(''),
})
export type SessionBlock = z.infer<typeof sessionBlockSchema>

export const sessionDataSchema = z.object({
  blocks: z.array(sessionBlockSchema).default([]),
  notes: z.string().max(1000).default(''),
})
export type SessionData = z.infer<typeof sessionDataSchema>

export const playerPositions = ['gk', 'def', 'mid', 'fwd'] as const
export type PlayerPosition = (typeof playerPositions)[number]

export const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  number: z.number().int().min(0).max(99).nullable().default(null),
  position: z.enum(playerPositions),
  notes: z.string().max(200).default(''),
})
export type Player = z.infer<typeof playerSchema>

export const squadDataSchema = z.object({ players: z.array(playerSchema).default([]) })
export type SquadData = z.infer<typeof squadDataSchema>

export const attendanceStatuses = ['present', 'absent', 'excused'] as const
export type AttendanceStatus = (typeof attendanceStatuses)[number]

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const trainingDataSchema = z.object({
  date: isoDate,
  attendance: z.record(z.string(), z.enum(attendanceStatuses)).default({}),
  notes: z.string().max(1000).default(''),
})
export type TrainingData = z.infer<typeof trainingDataSchema>

export const matchEventTypes = [
  'note',
  'goal',
  'concede',
  'sub',
  'yellow',
  'red',
  'injury',
  'opponentRed',
] as const
export type MatchEventType = (typeof matchEventTypes)[number]

export const matchEventSchema = z.object({
  id: z.string().min(1),
  minute: z.number().int().min(0).max(200),
  type: z.enum(matchEventTypes),
  /** Jugador protagonista; en un cambio, el que sale. */
  playerId: z.string().optional(),
  /** Solo en cambios: el jugador que entra. */
  playerInId: z.string().optional(),
  text: z.string().max(300).default(''),
})
export type MatchEvent = z.infer<typeof matchEventSchema>

export const matchDataSchema = z.object({
  rival: z.string().min(1).max(60),
  date: isoDate,
  home: z.boolean().default(true),
  callup: z.array(z.string()).default([]),
  starters: z.array(z.string()).default([]),
  status: z.enum(['scheduled', 'live', 'finished']).default('scheduled'),
  clock: z.object({ startedAt: z.string().nullable(), offsetSec: z.number().min(0) }).default({
    startedAt: null,
    offsetSec: 0,
  }),
  events: z.array(matchEventSchema).default([]),
  report: z.string().max(2000).default(''),
})
export type MatchData = z.infer<typeof matchDataSchema>
export type MatchClock = MatchData['clock']

const docBase = {
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  createdAt: z.string(),
  updatedAt: z.string(),
}

export const toolDocSchema = z.discriminatedUnion('kind', [
  z.object({ ...docBase, kind: z.literal('board'), data: boardDataSchema }),
  z.object({ ...docBase, kind: z.literal('session'), data: sessionDataSchema }),
  z.object({ ...docBase, kind: z.literal('squad'), data: squadDataSchema }),
  z.object({ ...docBase, kind: z.literal('training'), data: trainingDataSchema }),
  z.object({ ...docBase, kind: z.literal('match'), data: matchDataSchema }),
])
export type ToolDoc = z.infer<typeof toolDocSchema>
export type ToolDocKind = ToolDoc['kind']
export type BoardDoc = Extract<ToolDoc, { kind: 'board' }>
export type SessionDoc = Extract<ToolDoc, { kind: 'session' }>
export type SquadDoc = Extract<ToolDoc, { kind: 'squad' }>
export type TrainingDoc = Extract<ToolDoc, { kind: 'training' }>
export type MatchDoc = Extract<ToolDoc, { kind: 'match' }>

export type ToolDocOp = { type: 'doc.upsert'; doc: ToolDoc } | { type: 'doc.remove'; id: string }

export type BoardTool =
  | 'select'
  | 'player'
  | 'opponent'
  | 'gk'
  | 'neutral'
  | 'cone'
  | 'ball'
  | 'goal'
  | 'pass'
  | 'run'
  | 'dribble'
  | 'shot'
  | 'zone'
  | 'erase'

export interface TimerSegment {
  label: string
  seconds: number
  kind: 'work' | 'rest'
}
