import { describe, expect, it } from 'vitest'
import { toolDocSchema } from '../../app/types/tools'
import type { MatchData, MatchEvent, Player, TrainingData } from '../../app/types/tools'
import {
  addEvent,
  attendanceCounts,
  attendanceRate,
  benchPlayers,
  buildReport,
  clockSeconds,
  markAll,
  matchMinute,
  newMatch,
  nextAttendance,
  pauseClock,
  playersOnPitch,
  score,
  setAttendance,
  sortPlayers,
  startClock,
  suggestionKeyFor,
  todayIso,
  toggleCallup,
  toggleStarter,
} from '../../app/utils/team'

const player = (id: string, position: Player['position'], number: number | null): Player => ({
  id,
  name: `Jugador ${id}`,
  number,
  position,
  notes: '',
})
const ev = (over: Partial<MatchEvent> & Pick<MatchEvent, 'type'>): MatchEvent => ({
  id: crypto.randomUUID(),
  minute: 1,
  text: '',
  ...over,
})

describe('plantilla y asistencia', () => {
  it('ordena porteros primero y luego por dorsal', () => {
    const sorted = sortPlayers([
      player('a', 'fwd', 9),
      player('b', 'gk', 1),
      player('c', 'fwd', null),
      player('d', 'fwd', 7),
    ])
    expect(sorted.map((p) => p.id)).toEqual(['b', 'd', 'a', 'c'])
  })

  it('cicla el estado de asistencia', () => {
    expect(nextAttendance(undefined)).toBe('present')
    expect(nextAttendance('present')).toBe('absent')
    expect(nextAttendance('absent')).toBe('excused')
    expect(nextAttendance('excused')).toBe('present')
  })

  it('calcula recuentos y porcentaje ignorando entrenamientos sin registro', () => {
    const players = [player('a', 'def', 2), player('b', 'def', 3)]
    const base: TrainingData = { date: '2026-03-01', attendance: {}, notes: '' }
    const t1 = markAll(base, players, 'present')
    const t2 = setAttendance(setAttendance(base, 'a', 'absent'), 'b', 'present')
    const t3 = setAttendance(base, 'b', 'excused')
    expect(attendanceCounts(t1, players)).toEqual({ present: 2, absent: 0, excused: 0 })
    expect(attendanceRate([t1, t2, t3], 'a')).toBe(50)
    expect(attendanceRate([t1, t2, t3], 'b')).toBe(67)
    expect(attendanceRate([base], 'a')).toBeNull()
  })

  it('formatea la fecha local', () => {
    expect(todayIso(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('convocatoria', () => {
  const base = newMatch('Rival', '2026-03-01', true)

  it('solo permite titulares convocados y hasta 11', () => {
    expect(toggleStarter(base, 'a').starters).toEqual([])
    const called = toggleCallup(base, 'a')
    expect(toggleStarter(called, 'a').starters).toEqual(['a'])

    let full = base
    for (let i = 0; i < 12; i++) full = toggleCallup(full, `p${i}`)
    for (let i = 0; i < 12; i++) full = toggleStarter(full, `p${i}`)
    expect(full.starters).toHaveLength(11)
  })

  it('al desconvocar, quita también de titulares', () => {
    const m = toggleStarter(toggleCallup(base, 'a'), 'a')
    const out = toggleCallup(m, 'a')
    expect(out.callup).toEqual([])
    expect(out.starters).toEqual([])
  })
})

describe('modo partido', () => {
  it('el reloj acumula y se puede pausar', () => {
    const t0 = Date.parse('2026-03-01T10:00:00Z')
    const running = startClock({ startedAt: null, offsetSec: 0 }, t0)
    expect(clockSeconds(running, t0 + 90_000)).toBe(90)
    expect(matchMinute(running, t0 + 90_000)).toBe(2)
    const paused = pauseClock(running, t0 + 90_000)
    expect(paused).toEqual({ startedAt: null, offsetSec: 90 })
    expect(clockSeconds(paused, t0 + 999_000)).toBe(90)
    const resumed = startClock(paused, t0 + 200_000)
    expect(clockSeconds(resumed, t0 + 230_000)).toBe(120)
  })

  it('ordena eventos por minuto y calcula marcador y resultado', () => {
    const events = [
      ev({ type: 'concede', minute: 30 }),
      ev({ type: 'goal', minute: 10, playerId: 'a' }),
      ev({ type: 'goal', minute: 50, playerId: 'a' }),
    ]
    const sorted = events.reduce<MatchEvent[]>((acc, e) => addEvent(acc, e), [])
    expect(sorted.map((e) => e.minute)).toEqual([10, 30, 50])
    expect(score(sorted)).toEqual({ for: 2, against: 1 })
  })

  const match = (events: MatchEvent[]): MatchData => ({
    ...newMatch('Rival', '2026-03-01', false),
    callup: ['a', 'b', 'c', 'd'],
    starters: ['a', 'b'],
    events,
  })

  it('aplica cambios y expulsiones a los jugadores en el campo', () => {
    const m = match([
      ev({ type: 'sub', playerId: 'a', playerInId: 'c' }),
      ev({ type: 'red', playerId: 'b' }),
    ])
    expect(playersOnPitch(m)).toEqual(['c'])
    expect(benchPlayers(m)).toEqual(['d'])
  })

  it('sugiere guía solo para expulsión propia, lesión y gol en contra', () => {
    expect(suggestionKeyFor('red')).toBe('red')
    expect(suggestionKeyFor('injury')).toBe('injury')
    expect(suggestionKeyFor('concede')).toBe('losing')
    expect(suggestionKeyFor('goal')).toBeNull()
    expect(suggestionKeyFor('opponentRed')).toBeNull()
  })

  it('genera el informe', () => {
    const r = buildReport(
      match([
        ev({ type: 'goal', minute: 5, playerId: 'a' }),
        ev({ type: 'yellow', minute: 20, playerId: 'b' }),
        ev({ type: 'note', minute: 25, text: 'Presión alta' }),
      ]),
    )
    expect(r.result).toBe('win')
    expect(r.scorers).toEqual([{ playerId: 'a', minute: 5 }])
    expect(r.cards).toEqual([{ type: 'yellow', playerId: 'b', minute: 20 }])
    expect(r.notes).toHaveLength(1)
  })
})

describe('documentos de equipo', () => {
  const stamp = { createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' }

  it('valida plantilla, entrenamiento y partido', () => {
    const squad = toolDocSchema.parse({
      id: 's',
      kind: 'squad',
      name: 'Plantilla',
      data: { players: [{ id: 'a', name: 'Ana', position: 'gk' }] },
      ...stamp,
    })
    expect(squad.kind === 'squad' && squad.data.players[0]?.number).toBeNull()
    expect(
      toolDocSchema.safeParse({
        id: 't',
        kind: 'training',
        name: 'Martes',
        data: { date: 'ayer' },
        ...stamp,
      }).success,
    ).toBe(false)
    const m = toolDocSchema.parse({
      id: 'm',
      kind: 'match',
      name: 'Rival',
      data: newMatch('Rival', '2026-03-01', true),
      ...stamp,
    })
    expect(m.kind).toBe('match')
  })
})
