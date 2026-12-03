import type { KeyValueStorage } from '~/composables/platform/usePlatformStorage'
import type { LocalToolDocsRepository } from '~/services/types'
import { toolDocSchema } from '~/types/tools'
import type { ToolDoc } from '~/types/tools'

/** Repositorio local de pizarras y sesiones, aislado por propietario. */
export function createLocalToolDocs(
  storage: KeyValueStorage,
  owner: string,
): LocalToolDocsRepository {
  const key = `coachhub:${owner}:tooldocs`
  let chain: Promise<unknown> = Promise.resolve()

  const load = async (): Promise<ToolDoc[]> => {
    const raw = await storage.get(key)
    if (!raw) return []
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed.flatMap((d) => {
        const r = toolDocSchema.safeParse(d)
        return r.success ? [r.data] : []
      })
    } catch {
      return []
    }
  }
  const save = (docs: ToolDoc[]) => storage.set(key, JSON.stringify(docs))
  const mutate = (fn: (docs: ToolDoc[]) => ToolDoc[]): Promise<void> => {
    const run = chain.then(async () => save(fn(await load())))
    chain = run.catch(() => undefined)
    return run
  }

  return {
    list: load,
    upsert: (doc) =>
      mutate((docs) =>
        docs.some((d) => d.id === doc.id)
          ? docs.map((d) => (d.id === doc.id ? doc : d))
          : [...docs, doc],
      ),
    remove: (id) => mutate((docs) => docs.filter((d) => d.id !== id)),
    replaceAll: (docs) => mutate(() => docs),
  }
}
