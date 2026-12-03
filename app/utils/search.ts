import Fuse from 'fuse.js'
import type { ContentEntry, ContentSectionKey } from '~/types/content'

export interface SearchDoc extends Pick<ContentEntry, 'path' | 'title' | 'summary' | 'tags'> {
  section: ContentSectionKey
}

type SearchQuery = {
  select: (...fields: string[]) => SearchQuery
  all: () => Promise<Omit<SearchDoc, 'section'>[]>
}

let fuse: Fuse<SearchDoc> | undefined

async function getIndex(): Promise<Fuse<SearchDoc>> {
  if (fuse) return fuse
  const lists = await Promise.all(
    contentSectionKeys.map(async (section) => {
      const q = queryCollection(contentSections[section].collection as 'methodologies')
      const items = await (q as unknown as SearchQuery)
        .select('path', 'title', 'summary', 'tags')
        .all()
      return items.map((i): SearchDoc => ({ ...i, section }))
    }),
  )
  fuse = new Fuse(lists.flat(), {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'tags', weight: 0.3 },
      { name: 'summary', weight: 0.2 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    ignoreDiacritics: true,
  })
  return fuse
}

/** Búsqueda global agrupada por sección. */
export async function searchContent(
  term: string,
): Promise<Partial<Record<ContentSectionKey, SearchDoc[]>>> {
  const query = term.trim()
  if (!query) return {}
  const results = (await getIndex()).search(query).map((r) => r.item)
  const grouped: Partial<Record<ContentSectionKey, SearchDoc[]>> = {}
  for (const doc of results) (grouped[doc.section] ??= []).push(doc)
  return grouped
}
