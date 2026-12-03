import type { ExerciseEntry, ExerciseFilters } from '~/types/exercise'

export const defaultExerciseFilters = (): ExerciseFilters => ({
  q: '',
  category: 'all',
  level: 'all',
  age: 'all',
  players: null,
  maxDuration: null,
  intensity: 'all',
})

type RawQuery = Record<string, unknown>

const str = (v: unknown, fallback: string): string => {
  const value = Array.isArray(v) ? v[0] : v
  return typeof value === 'string' && value ? value : fallback
}
const num = (v: unknown): number | null => {
  const n = Number(Array.isArray(v) ? v[0] : v)
  return Number.isFinite(n) && n > 0 ? n : null
}

/** Lee los filtros desde los query params de la URL. */
export function filtersFromQuery(query: RawQuery): ExerciseFilters {
  return {
    q: str(query.q, ''),
    category: str(query.cat, 'all'),
    level: str(query.lvl, 'all'),
    age: str(query.age, 'all'),
    players: num(query.pl),
    maxDuration: num(query.dur),
    intensity: str(query.int, 'all'),
  }
}

/** Serializa los filtros a query params omitiendo los valores por defecto. */
export function filtersToQuery(f: ExerciseFilters): Record<string, string> {
  const query: Record<string, string> = {}
  if (f.q.trim()) query.q = f.q.trim()
  if (f.category !== 'all') query.cat = f.category
  if (f.level !== 'all') query.lvl = f.level
  if (f.age !== 'all') query.age = f.age
  if (f.players) query.pl = String(f.players)
  if (f.maxDuration) query.dur = String(f.maxDuration)
  if (f.intensity !== 'all') query.int = f.intensity
  return query
}

export function activeFilterCount(f: ExerciseFilters): number {
  return Object.keys(filtersToQuery(f)).length
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/** Aplica todos los filtros combinados (AND). */
export function filterExercises(entries: ExerciseEntry[], f: ExerciseFilters): ExerciseEntry[] {
  const q = normalize(f.q.trim())
  return entries.filter(
    (e) =>
      (f.category === 'all' || e.category === f.category) &&
      (f.level === 'all' || e.level === f.level) &&
      (f.age === 'all' || !e.ageGroups.length || e.ageGroups.includes(f.age)) &&
      (f.intensity === 'all' || e.intensity === f.intensity) &&
      (!f.players || (e.players.min <= f.players && f.players <= e.players.max)) &&
      (!f.maxDuration || e.durationMin <= f.maxDuration) &&
      (!q || normalize(`${e.title} ${e.summary} ${e.objective} ${e.tags.join(' ')}`).includes(q)),
  )
}
