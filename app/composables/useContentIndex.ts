import type { ContentEntry } from '~/types/content'

export type ContentIndex = Record<string, ContentEntry[]>

/** Índice ligero generado en build (scripts/build-content-index.mjs): evita abrir SQLite WASM. */
export function useContentIndex() {
  return useAsyncData<ContentIndex>('content-index', () =>
    $fetch<ContentIndex>('/content-index.json', { baseURL: useRuntimeConfig().app.baseURL }),
  )
}
