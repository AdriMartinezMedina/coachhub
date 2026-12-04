import type { ContentEntry } from '~/types/content'

/** Busca fichas por path en el índice estático (título y sección sin abrir la base de contenido). */
export function useEntryLookup() {
  const { data } = useContentIndex()
  const map = computed(() => {
    const m = new Map<string, ContentEntry>()
    for (const list of Object.values(data.value ?? {})) for (const e of list) m.set(e.path, e)
    return m
  })
  return (path: string) => map.value.get(path)
}
