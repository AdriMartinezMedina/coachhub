import type { LocalToolDocsRepository, ToolDocsRepository } from '~/services/types'
import type { SyncQueue } from '~/services/syncQueue'
import type { ToolDoc, ToolDocOp } from '~/types/tools'

export interface SyncedToolDocs extends ToolDocsRepository {
  pendingCount(): Promise<number>
  sync(): Promise<{ pending: number }>
}

const applyOp = (remote: ToolDocsRepository, op: ToolDocOp) =>
  op.type === 'doc.upsert' ? remote.upsert(op.doc) : remote.remove(op.id)

/** Mismo modelo offline-first que los datos de usuario: local primero, cola hacia el servidor. */
export function createSyncedToolDocs(
  local: LocalToolDocsRepository,
  remote: ToolDocsRepository | null,
  queue: SyncQueue<ToolDocOp>,
  onChange?: () => void,
): SyncedToolDocs {
  const flush = async () => {
    if (!remote) return 0
    const { remaining } = await queue.flush((op) => applyOp(remote, op))
    onChange?.()
    return remaining
  }
  const enqueue = async (op: ToolDocOp) => {
    if (!remote) return
    await queue.push(op)
    onChange?.()
    void flush()
  }

  return {
    list: () => local.list(),
    async upsert(doc: ToolDoc) {
      await local.upsert(doc)
      await enqueue({ type: 'doc.upsert', doc })
    },
    async remove(id) {
      await local.remove(id)
      await enqueue({ type: 'doc.remove', id })
    },
    async pendingCount() {
      return (await queue.list()).length
    },
    async sync() {
      if (!remote) return { pending: 0 }
      const pending = await flush()
      if (pending > 0) return { pending }
      try {
        const docs = await remote.list()
        if ((await queue.list()).length === 0) await local.replaceAll(docs)
      } catch {
        // Sin red: se mantiene la caché local.
      }
      return { pending: (await queue.list()).length }
    },
  }
}
