import { describe, expect, it, vi } from 'vitest'
import { createLocalUserData } from '../../app/services/localUserData'
import { createSyncQueue } from '../../app/services/syncQueue'
import { createSyncedUserData } from '../../app/services/syncedUserData'
import {
  collectionToRow,
  rowToCollection,
  rowToSettings,
  settingsToRow,
} from '../../app/services/supabaseUserData'
import type { KeyValueStorage } from '../../app/composables/platform/usePlatformStorage'
import type { UserDataRepository } from '../../app/services/types'
import { defaultSettings } from '../../app/types/userData'
import type { Collection } from '../../app/types/userData'

const memoryStorage = (): KeyValueStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  return {
    data,
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => void data.set(k, v),
    remove: async (k) => void data.delete(k),
  }
}

const collection = (id: string, items: string[] = []): Collection => ({
  id,
  name: `Col ${id}`,
  items,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

const fakeRemote = () => {
  const favs = new Set<string>()
  const cols = new Map<string, Collection>()
  let settings = null as ReturnType<typeof defaultSettings> | null
  const repo: UserDataRepository = {
    listFavorites: async () => [...favs],
    addFavorite: async (p) => void favs.add(p),
    removeFavorite: async (p) => void favs.delete(p),
    listCollections: async () => [...cols.values()],
    upsertCollection: async (c) => void cols.set(c.id, c),
    removeCollection: async (id) => void cols.delete(id),
    getSettings: async () => settings,
    saveSettings: async (s) => void (settings = s),
  }
  return { repo, favs, cols }
}

describe('repositorio local', () => {
  it('aísla los datos por propietario y es idempotente', async () => {
    const storage = memoryStorage()
    const a = createLocalUserData(storage, 'guest')
    const b = createLocalUserData(storage, 'user-1')
    await a.addFavorite('/tactics/x')
    await a.addFavorite('/tactics/x')
    expect(await a.listFavorites()).toEqual(['/tactics/x'])
    expect(await b.listFavorites()).toEqual([])
  })

  it('ignora datos corruptos en el almacenamiento', async () => {
    const storage = memoryStorage()
    storage.data.set('coachhub:guest:favorites', '{no-json')
    storage.data.set('coachhub:guest:collections', JSON.stringify([{ id: 1 }, collection('ok')]))
    const repo = createLocalUserData(storage, 'guest')
    expect(await repo.listFavorites()).toEqual([])
    expect((await repo.listCollections()).map((c) => c.id)).toEqual(['ok'])
  })
})

describe('cola de sincronización', () => {
  it('se detiene en el primer fallo y conserva el resto en orden', async () => {
    const queue = createSyncQueue(memoryStorage(), 'q')
    await queue.push({ type: 'favorite.add', path: '/a/1' })
    await queue.push({ type: 'favorite.add', path: '/a/2' })
    await queue.push({ type: 'favorite.add', path: '/a/3' })
    const apply = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('offline'))
    expect(await queue.flush(apply)).toEqual({ sent: 1, remaining: 2 })
    expect((await queue.list()).map((o) => (o.type === 'favorite.add' ? o.path : ''))).toEqual([
      '/a/2',
      '/a/3',
    ])
  })
})

describe('repositorio sincronizado (offline-first)', () => {
  it('sin remoto funciona como invitado y no encola', async () => {
    const storage = memoryStorage()
    const queue = createSyncQueue(storage, 'q')
    const repo = createSyncedUserData(createLocalUserData(storage, 'guest'), null, queue)
    await repo.addFavorite('/a/1')
    expect(await repo.listFavorites()).toEqual(['/a/1'])
    expect(await repo.pendingCount()).toBe(0)
  })

  it('con remoto caído conserva los cambios y los envía al sincronizar', async () => {
    const storage = memoryStorage()
    const { repo: remote, favs } = fakeRemote()
    let online = false
    const flaky: UserDataRepository = new Proxy(remote, {
      get:
        (target, prop: keyof UserDataRepository) =>
        async (...args: never[]) => {
          if (!online) throw new Error('offline')
          return (target[prop] as (...a: never[]) => Promise<unknown>)(...args)
        },
    })
    const repo = createSyncedUserData(
      createLocalUserData(storage, 'u1'),
      flaky,
      createSyncQueue(storage, 'q'),
    )
    await repo.addFavorite('/a/1')
    await repo.upsertCollection(collection('c1', ['/a/1']))
    await vi.waitFor(async () => expect(await repo.pendingCount()).toBe(2))
    expect(await repo.listFavorites()).toEqual(['/a/1'])

    online = true
    expect(await repo.sync()).toEqual({ pending: 0 })
    expect([...favs]).toEqual(['/a/1'])
  })

  it('sin pendientes, el servidor es la fuente de verdad y reemplaza la caché', async () => {
    const storage = memoryStorage()
    const { repo: remote } = fakeRemote()
    await remote.addFavorite('/server/1')
    const repo = createSyncedUserData(
      createLocalUserData(storage, 'u1'),
      remote,
      createSyncQueue(storage, 'q'),
    )
    await repo.sync()
    expect(await repo.listFavorites()).toEqual(['/server/1'])
  })

  it('un borrado offline no resucita tras sincronizar', async () => {
    const storage = memoryStorage()
    const { repo: remote, favs } = fakeRemote()
    await remote.addFavorite('/a/1')
    const repo = createSyncedUserData(
      createLocalUserData(storage, 'u1'),
      remote,
      createSyncQueue(storage, 'q'),
    )
    await repo.sync()
    await repo.removeFavorite('/a/1')
    await repo.sync()
    expect(await repo.listFavorites()).toEqual([])
    expect(favs.size).toBe(0)
  })
})

describe('mapeo Supabase', () => {
  it('convierte colecciones y ajustes en ambos sentidos', () => {
    const c = collection('c1', ['/a/1'])
    expect(rowToCollection(collectionToRow(c, 'u1'))).toEqual(c)
    const s = {
      ...defaultSettings(),
      displayName: 'Ana',
      theme: 'dark' as const,
      ageGroup: 'cadete',
    }
    expect(rowToSettings(settingsToRow(s, 'u1'))).toEqual(s)
    expect(settingsToRow(s, 'u1').user_id).toBe('u1')
  })
})
