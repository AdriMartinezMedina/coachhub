/** Categorías de edad del fútbol base, de menor a mayor. */
export const AGE_ORDER = [
  'prebenjamín',
  'benjamín',
  'alevín',
  'infantil',
  'cadete',
  'juvenil',
  'senior',
] as const

/** Ordena categorías según AGE_ORDER (las desconocidas, al final). */
export function sortAges(ages: readonly string[]): string[] {
  const rank = (a: string) => {
    const i = (AGE_ORDER as readonly string[]).indexOf(a)
    return i === -1 ? AGE_ORDER.length : i
  }
  return [...ages].sort((a, b) => rank(a) - rank(b))
}

/** Rango legible «Infantil – Senior» (o la única categoría). Vacío si no hay ninguna. */
export function ageRange(ages: readonly string[], label: (age: string) => string): string {
  const sorted = sortAges(ages)
  if (!sorted.length) return ''
  if (sorted.length === 1) return label(sorted[0]!)
  return `${label(sorted[0]!)} – ${label(sorted.at(-1)!)}`
}
