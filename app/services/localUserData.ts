import type { KeyValueStorage } from '~/composables/platform/usePlatformStorage'
import { collectionSchema, settingsSchema } from '~/types/userData'
import type { Collection, UserDataSnapshot, UserSettings } from '~/types/userData'
import type { LocalUserDataRepository } from '~/services/types'

async function readJson<T>(
  storage: KeyValueStorage,
  key: string,
  parse: (raw: unknown) => T | null,
  fallback: T,
): Promise<T> {
  const raw = await storage.get(key)
  if (!raw) return fallback
  try {
    return parse(JSON.parse(raw)) ?? fallback
  } catch {
    return fallback
  }
}

const parseFavorites = (raw: unknown): string[] | null =>
  Array.isArray(raw) ? raw.filter((p): p is string => typeof p === 'string') : null

const parseCollections = (raw: unknown): Collection[] | null =>
  Array.isArray(raw)
    ? raw.flatMap((c) => {
        const r = collectionSchema.safeParse(c)
        return r.success ? [r.data] : []
      })
    : null

const parseSettings = (raw: unknown): UserSettings | null => {
  const r = settingsSchema.safeParse(raw)
  return r.success ? r.data : null
}

/** Repositorio sobre almacenamiento clave-valor, aislado por propietario ('guest' o id de usuario). */
export function createLocalUserData(
  storage: KeyValueStorage,
  owner: string,
): LocalUserDataRepository {
  const k = (name: string) => `coachhub:${owner}:${name}`
  const favorites = () => readJson(storage, k('favorites'), parseFavorites, [] as string[])
  const collections = () =>
    readJson(storage, k('collections'), parseCollections, [] as Collection[])
  const settings = () => readJson<UserSettings | null>(storage, k('settings'), parseSettings, null)

  const saveFavorites = (v: string[]) => storage.set(k('favorites'), JSON.stringify(v))
  const saveCollections = (v: Collection[]) => storage.set(k('collections'), JSON.stringify(v))

  return {
    listFavorites: favorites,
    async addFavorite(path) {
      const list = await favorites()
      if (!list.includes(path)) await saveFavorites([...list, path])
    },
    async removeFavorite(path) {
      await saveFavorites((await favorites()).filter((p) => p !== path))
    },
    listCollections: collections,
    async upsertCollection(collection) {
      const list = await collections()
      const exists = list.some((c) => c.id === collection.id)
      await saveCollections(
        exists ? list.map((c) => (c.id === collection.id ? collection : c)) : [...list, collection],
      )
    },
    async removeCollection(id) {
      await saveCollections((await collections()).filter((c) => c.id !== id))
    },
    getSettings: settings,
    async saveSettings(value) {
      await storage.set(k('settings'), JSON.stringify(value))
    },
    async snapshot(): Promise<UserDataSnapshot> {
      const [f, c, s] = await Promise.all([favorites(), collections(), settings()])
      return { favorites: f, collections: c, settings: s }
    },
    async replaceAll(snapshot) {
      await saveFavorites(snapshot.favorites)
      await saveCollections(snapshot.collections)
      if (snapshot.settings) await storage.set(k('settings'), JSON.stringify(snapshot.settings))
      else await storage.remove(k('settings'))
    },
  }
}
