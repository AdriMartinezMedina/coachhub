export interface AnalyticsEvent {
  name: string
  props: Record<string, string | number | boolean>
  at: string
}

export const MAX_QUEUE = 200
/** Solo se aceptan eventos de una lista cerrada y valores escalares cortos: nada de texto libre ni PII. */
export const ALLOWED_EVENTS = [
  'page_view',
  'exercise_view',
  'favorite_add',
  'tool_use',
  'search',
  'rating_set',
] as const
export type AnalyticsName = (typeof ALLOWED_EVENTS)[number]

export function buildEvent(
  name: string,
  props: Record<string, unknown> = {},
  now = new Date(),
): AnalyticsEvent | null {
  if (!(ALLOWED_EVENTS as readonly string[]).includes(name)) return null
  const clean: AnalyticsEvent['props'] = {}
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'number' || typeof v === 'boolean') clean[k] = v
    else if (typeof v === 'string') clean[k] = v.slice(0, 80)
  }
  return { name, props: clean, at: now.toISOString() }
}

/** Mantiene la cola acotada descartando lo más antiguo. */
export const pushBounded = (queue: AnalyticsEvent[], event: AnalyticsEvent): AnalyticsEvent[] =>
  [...queue, event].slice(-MAX_QUEUE)

export const countByName = (queue: AnalyticsEvent[]): Record<string, number> =>
  queue.reduce<Record<string, number>>(
    (acc, e) => ({ ...acc, [e.name]: (acc[e.name] ?? 0) + 1 }),
    {},
  )
