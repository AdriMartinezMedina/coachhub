import type { ContentEntry, ContentSectionKey } from '~/types/content'

/** Listado ligero de una sección (sin cuerpo markdown), leído del índice estático. */
export function useSectionEntries(section: ContentSectionKey) {
  const key = contentSections[section].contentPrefix.slice(1)
  const { data, pending, error, refresh } = useContentIndex()
  const sorted = computed<ContentEntry[]>(() =>
    (data.value?.[key] ?? [])
      .map((e) => ({
        ...e,
        tags: e.tags ?? [],
        ageGroups: e.ageGroups ?? [],
        related: e.related ?? [],
      }))
      .sort((a, b) => a.title.localeCompare(b.title)),
  )
  return { data: sorted, pending, error, refresh }
}
