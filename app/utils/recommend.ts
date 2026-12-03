import type { ContentEntry } from '~/types/content'

const LEVEL_WEIGHT: Record<ContentEntry['level'], number> = {
  basic: 1,
  intermediate: 0.5,
  advanced: 0,
}

/** Una entrada sin categorías declaradas sirve para cualquiera. */
const fitsAge = (entry: ContentEntry, ageGroup: string) =>
  ageGroup === 'all' || !entry.ageGroups.length || entry.ageGroups.includes(ageGroup)

/**
 * Ordena por afinidad: categoría del entrenador, etiquetas de sus favoritos y nivel básico.
 * Excluye lo ya guardado como favorito. Desempata por título para ser determinista.
 */
export function recommend(
  entries: ContentEntry[],
  ageGroup: string,
  favorites: string[],
  limit = 6,
): ContentEntry[] {
  const liked = new Set(entries.filter((e) => favorites.includes(e.path)).flatMap((e) => e.tags))
  return entries
    .filter((e) => !favorites.includes(e.path) && fitsAge(e, ageGroup))
    .map((e) => ({
      entry: e,
      score:
        (ageGroup !== 'all' && e.ageGroups.includes(ageGroup) ? 2 : 0) +
        e.tags.filter((tag) => liked.has(tag)).length +
        LEVEL_WEIGHT[e.level],
    }))
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((r) => r.entry)
}
