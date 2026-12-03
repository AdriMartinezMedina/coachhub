import type { SessionBlock, TimerSegment } from '~/types/tools'

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished'
export type TimerEvent = 'segment-start' | 'warning' | 'finished'

export interface TimerState {
  index: number
  remainingMs: number
  status: TimerStatus
}

export interface IntervalConfig {
  workSeconds: number
  restSeconds: number
  rounds: number
  workLabel: string
  restLabel: string
}

const WARNING_MS = 3000

/** Trabajo/descanso repetido; no hay descanso tras la última ronda. */
export function buildIntervalPlan(c: IntervalConfig): TimerSegment[] {
  const rounds = Math.max(1, Math.floor(c.rounds))
  const segments: TimerSegment[] = []
  for (let i = 1; i <= rounds; i++) {
    if (c.workSeconds > 0) {
      segments.push({
        label: `${c.workLabel} ${i}/${rounds}`,
        seconds: c.workSeconds,
        kind: 'work',
      })
    }
    if (c.restSeconds > 0 && i < rounds) {
      segments.push({ label: c.restLabel, seconds: c.restSeconds, kind: 'rest' })
    }
  }
  return segments
}

export const buildSessionPlan = (blocks: SessionBlock[]): TimerSegment[] =>
  blocks.map((b) => ({ label: b.title, seconds: b.durationMin * 60, kind: 'work' as const }))

export const planSeconds = (segments: TimerSegment[]) =>
  segments.reduce((sum, s) => sum + s.seconds, 0)

export const initialTimerState = (segments: TimerSegment[]): TimerState => ({
  index: 0,
  remainingMs: (segments[0]?.seconds ?? 0) * 1000,
  status: segments.length ? 'idle' : 'finished',
})

export const startTimer = (s: TimerState): TimerState =>
  s.status === 'idle' || s.status === 'paused' ? { ...s, status: 'running' } : s

export const pauseTimer = (s: TimerState): TimerState =>
  s.status === 'running' ? { ...s, status: 'paused' } : s

/** Avanza el reloj; si `deltaMs` abarca varios tramos, los recorre todos y emite sus eventos. */
export function tickTimer(
  segments: TimerSegment[],
  state: TimerState,
  deltaMs: number,
): { state: TimerState; events: TimerEvent[] } {
  if (state.status !== 'running' || deltaMs <= 0) return { state, events: [] }
  const events: TimerEvent[] = []
  let { index, remainingMs } = state
  let left = deltaMs
  while (left >= remainingMs) {
    left -= remainingMs
    index++
    const next = segments[index]
    if (!next) {
      events.push('finished')
      return { state: { index: segments.length - 1, remainingMs: 0, status: 'finished' }, events }
    }
    remainingMs = next.seconds * 1000
    events.push('segment-start')
  }
  const before = remainingMs
  remainingMs -= left
  if (before > WARNING_MS && remainingMs <= WARNING_MS) events.push('warning')
  return { state: { index, remainingMs, status: 'running' }, events }
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
