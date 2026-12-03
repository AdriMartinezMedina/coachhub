import type {
  AttendanceStatus,
  MatchClock,
  MatchData,
  MatchEvent,
  MatchEventType,
  Player,
  PlayerPosition,
  TrainingData,
} from '~/types/tools'
import { attendanceStatuses, playerPositions } from '~/types/tools'

const POSITION_ORDER = new Map<PlayerPosition, number>(playerPositions.map((p, i) => [p, i]))

/** Porteros primero, luego por dorsal y, sin dorsal, por nombre. */
export function sortPlayers(players: Player[]): Player[] {
  return [...players].sort(
    (a, b) =>
      (POSITION_ORDER.get(a.position) ?? 0) - (POSITION_ORDER.get(b.position) ?? 0) ||
      (a.number ?? 100) - (b.number ?? 100) ||
      a.name.localeCompare(b.name),
  )
}

export const todayIso = (now: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Pasa por los estados en bucle; sin dato se considera ausente → presente. */
export function nextAttendance(current: AttendanceStatus | undefined): AttendanceStatus {
  if (!current) return 'present'
  const i = attendanceStatuses.indexOf(current)
  return attendanceStatuses[(i + 1) % attendanceStatuses.length] ?? 'present'
}

export function setAttendance(
  training: TrainingData,
  playerId: string,
  status: AttendanceStatus,
): TrainingData {
  return { ...training, attendance: { ...training.attendance, [playerId]: status } }
}

export function markAll(
  training: TrainingData,
  players: Player[],
  status: AttendanceStatus,
): TrainingData {
  return {
    ...training,
    attendance: Object.fromEntries(players.map((p) => [p.id, status])),
  }
}

export function attendanceCounts(training: TrainingData, players: Player[]) {
  const counts: Record<AttendanceStatus, number> = { present: 0, absent: 0, excused: 0 }
  for (const p of players) {
    const status = training.attendance[p.id]
    if (status) counts[status] += 1
  }
  return counts
}

/** Porcentaje de asistencia (0-100) sobre los entrenamientos donde el jugador tiene registro. */
export function attendanceRate(trainings: TrainingData[], playerId: string): number | null {
  const recorded = trainings.map((t) => t.attendance[playerId]).filter((s) => s !== undefined)
  if (!recorded.length) return null
  const present = recorded.filter((s) => s === 'present').length
  return Math.round((present / recorded.length) * 100)
}

// ---------- Partido ----------

export const MAX_STARTERS = 11

export function toggleCallup(match: MatchData, playerId: string): MatchData {
  if (match.callup.includes(playerId)) {
    return {
      ...match,
      callup: match.callup.filter((id) => id !== playerId),
      starters: match.starters.filter((id) => id !== playerId),
    }
  }
  return { ...match, callup: [...match.callup, playerId] }
}

/** Marca o desmarca titular; solo se puede ser titular estando convocado y hasta 11. */
export function toggleStarter(match: MatchData, playerId: string): MatchData {
  if (match.starters.includes(playerId)) {
    return { ...match, starters: match.starters.filter((id) => id !== playerId) }
  }
  if (!match.callup.includes(playerId) || match.starters.length >= MAX_STARTERS) return match
  return { ...match, starters: [...match.starters, playerId] }
}

export function clockSeconds(clock: MatchClock, nowMs: number): number {
  if (!clock.startedAt) return clock.offsetSec
  const elapsed = Math.max(0, (nowMs - Date.parse(clock.startedAt)) / 1000)
  return Math.floor(clock.offsetSec + elapsed)
}

/** Minuto de juego en curso (1 durante el primer minuto). */
export const matchMinute = (clock: MatchClock, nowMs: number): number =>
  Math.floor(clockSeconds(clock, nowMs) / 60) + 1

export const startClock = (clock: MatchClock, nowMs: number): MatchClock =>
  clock.startedAt ? clock : { ...clock, startedAt: new Date(nowMs).toISOString() }

export const pauseClock = (clock: MatchClock, nowMs: number): MatchClock => ({
  startedAt: null,
  offsetSec: clockSeconds(clock, nowMs),
})

export function addEvent(events: MatchEvent[], event: MatchEvent): MatchEvent[] {
  return [...events, event].sort((a, b) => a.minute - b.minute)
}

export const removeEvent = (events: MatchEvent[], id: string): MatchEvent[] =>
  events.filter((e) => e.id !== id)

export function score(events: MatchEvent[]): { for: number; against: number } {
  return {
    for: events.filter((e) => e.type === 'goal').length,
    against: events.filter((e) => e.type === 'concede').length,
  }
}

export type MatchResult = 'win' | 'draw' | 'loss'

export function matchResult(events: MatchEvent[]): MatchResult {
  const s = score(events)
  return s.for > s.against ? 'win' : s.for < s.against ? 'loss' : 'draw'
}

/** Jugadores sobre el campo: titulares, con los cambios aplicados y sin los expulsados. */
export function playersOnPitch(match: MatchData): string[] {
  let onPitch = [...match.starters]
  for (const e of match.events) {
    if (e.type === 'sub' && e.playerId && e.playerInId) {
      onPitch = onPitch.map((id) => (id === e.playerId ? e.playerInId! : id))
    } else if (e.type === 'red' && e.playerId) {
      onPitch = onPitch.filter((id) => id !== e.playerId)
    }
  }
  return onPitch
}

/** Convocados que no están en el campo y pueden entrar (no expulsados). */
export function benchPlayers(match: MatchData): string[] {
  const onPitch = new Set(playersOnPitch(match))
  const sentOff = new Set(match.events.filter((e) => e.type === 'red').map((e) => e.playerId))
  const subbedOff = new Set(match.events.filter((e) => e.type === 'sub').map((e) => e.playerId))
  return match.callup.filter((id) => !onPitch.has(id) && !sentOff.has(id) && !subbedOff.has(id))
}

export const eventNeedsPlayer = (type: MatchEventType): boolean =>
  type === 'goal' || type === 'yellow' || type === 'red' || type === 'injury' || type === 'sub'

/** Clave i18n con el término de búsqueda de la guía de imprevistos asociada al evento. */
const SUGGESTION_KEY: Partial<Record<MatchEventType, string>> = {
  red: 'red',
  injury: 'injury',
  concede: 'losing',
}
export const suggestionKeyFor = (type: MatchEventType): string | null =>
  SUGGESTION_KEY[type] ?? null

export interface MatchReportData {
  result: MatchResult
  score: { for: number; against: number }
  scorers: { playerId: string | undefined; minute: number }[]
  cards: { type: 'yellow' | 'red'; playerId: string | undefined; minute: number }[]
  substitutions: MatchEvent[]
  injuries: MatchEvent[]
  notes: MatchEvent[]
}

export function buildReport(match: MatchData): MatchReportData {
  const byType = (type: MatchEventType) => match.events.filter((e) => e.type === type)
  return {
    result: matchResult(match.events),
    score: score(match.events),
    scorers: byType('goal').map((e) => ({ playerId: e.playerId, minute: e.minute })),
    cards: match.events
      .filter((e) => e.type === 'yellow' || e.type === 'red')
      .map((e) => ({
        type: e.type as 'yellow' | 'red',
        playerId: e.playerId,
        minute: e.minute,
      })),
    substitutions: byType('sub'),
    injuries: byType('injury'),
    notes: byType('note'),
  }
}

export function newMatch(rival: string, date: string, home: boolean): MatchData {
  return {
    rival: rival.trim(),
    date,
    home,
    callup: [],
    starters: [],
    status: 'scheduled',
    clock: { startedAt: null, offsetSec: 0 },
    events: [],
    report: '',
  }
}
