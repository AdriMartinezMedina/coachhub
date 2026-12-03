import type { KeyValueStorage } from '~/composables/platform/usePlatformStorage'
import type { SyncOp } from '~/types/userData'

export interface SyncQueue<T = SyncOp> {
  list(): Promise<T[]>
  push(op: T): Promise<void>
  /** Envía las operaciones en orden; se detiene en el primer fallo y conserva el resto. */
  flush(apply: (op: T) => Promise<void>): Promise<{ sent: number; remaining: number }>
}

/** Cola persistente de operaciones pendientes de enviar al servidor. */
export function createSyncQueue<T = SyncOp>(storage: KeyValueStorage, key: string): SyncQueue<T> {
  let flushing: Promise<{ sent: number; remaining: number }> | null = null
  // Serializa las escrituras para no perder operaciones concurrentes.
  let chain: Promise<unknown> = Promise.resolve()

  const load = async (): Promise<T[]> => {
    const raw = await storage.get(key)
    if (!raw) return []
    try {
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as T[]) : []
    } catch {
      return []
    }
  }
  const save = (ops: T[]) => storage.set(key, JSON.stringify(ops))
  const locked = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = chain.then(fn, fn)
    chain = run.catch(() => undefined)
    return run
  }

  const doFlush = async (apply: (op: T) => Promise<void>) => {
    let sent = 0
    for (;;) {
      const [next] = await load()
      if (!next) break
      try {
        await apply(next)
      } catch {
        break
      }
      await locked(async () => save((await load()).slice(1)))
      sent++
    }
    return { sent, remaining: (await load()).length }
  }
  return {
    list: load,
    push: (op) => locked(async () => save([...(await load()), op])),
    flush(apply) {
      flushing ??= doFlush(apply).finally(() => {
        flushing = null
      })
      return flushing
    },
  }
}
