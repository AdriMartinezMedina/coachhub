import type { ContentEntry } from '~/types/content'

type PathQuery = { path: (p: string) => { first: () => Promise<ContentEntry | null> } }

/** Resuelve paths de contenido a sus fichas, conservando el orden y descartando los inexistentes. */
export function useContentEntries(paths: MaybeRefOrGetter<string[]>) {
  return useAsyncData(
    () => `entries-${toValue(paths).join(',')}`,
    async () => {
      const found = await Promise.all(
        toValue(paths).map(async (p) => {
          const key = sectionFromContentPath(p)
          if (!key) return null
          const q = queryCollection(contentSections[key].collection as 'methodologies')
          return (q as unknown as PathQuery).path(p).first()
        }),
      )
      return found.filter((i): i is ContentEntry => i !== null)
    },
    { watch: [() => toValue(paths)], default: () => [] as ContentEntry[] },
  )
}
