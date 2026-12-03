import type { LocalUserDataRepository, UserDataRepository } from '~/services/types'
import type { SyncQueue } from '~/services/syncQueue'
import type { Collection, SyncOp, UserSettings } from '~/types/userData'

export interface SyncedUserData extends UserDataRepository {
  pendingCount(): Promise<number>
  /** Envía los cambios pendientes y, si no queda ninguno, refresca la caché local desde el servidor. */
  sync(): Promise<{ pending: number }>
}

export async function applyOp(remote: UserDataRepository, op: SyncOp): Promise<void> {
  switch (op.type) {
    case 'favorite.add':
      return remote.addFavorite(op.path)
    case 'favorite.remove':
      return remote.removeFavorite(op.path)
    case 'collection.upsert':
      return remote.upsertCollection(op.collection)
    case 'collection.remove':
      return remote.removeCollection(op.id)
    case 'settings.save':
      return remote.saveSettings(op.settings)
  }
}

/**
 * Offline-first: lee y escribe siempre en local, y encola cada cambio para el servidor.
 * Sin `remote` (invitado) se comporta como un repositorio local.
 */
export function createSyncedUserData(
  local: LocalUserDataRepository,
  remote: UserDataRepository | null,
  queue: SyncQueue,
  onChange?: () => void,
): SyncedUserData {
  const enqueue = async (op: SyncOp) => {
    if (!remote) return
    await queue.push(op)
    onChange?.()
    void flush()
  }

  const flush = async () => {
    if (!remote) return 0
    const { remaining } = await queue.flush((op) => applyOp(remote, op))
    onChange?.()
    return remaining
  }

  return {
    listFavorites: () => local.listFavorites(),
    async addFavorite(path) {
      await local.addFavorite(path)
      await enqueue({ type: 'favorite.add', path })
    },
    async removeFavorite(path) {
      await local.removeFavorite(path)
      await enqueue({ type: 'favorite.remove', path })
    },
    listCollections: () => local.listCollections(),
    async upsertCollection(collection: Collection) {
      await local.upsertCollection(collection)
      await enqueue({ type: 'collection.upsert', collection })
    },
    async removeCollection(id) {
      await local.removeCollection(id)
      await enqueue({ type: 'collection.remove', id })
    },
    getSettings: () => local.getSettings(),
    async saveSettings(settings: UserSettings) {
      await local.saveSettings(settings)
      await enqueue({ type: 'settings.save', settings })
    },
    async pendingCount() {
      return (await queue.list()).length
    },
    async sync() {
      if (!remote) return { pending: 0 }
      const pending = await flush()
      if (pending > 0) return { pending }
      try {
        const [favorites, collections, settings] = await Promise.all([
          remote.listFavorites(),
          remote.listCollections(),
          remote.getSettings(),
        ])
        // Solo si no se encoló nada mientras se descargaba: evita pisar cambios recientes.
        if ((await queue.list()).length === 0) {
          await local.replaceAll({ favorites, collections, settings })
        }
      } catch {
        // Sin red: se mantiene la caché local.
      }
      return { pending: (await queue.list()).length }
    },
  }
}
