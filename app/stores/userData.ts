import { defineStore } from 'pinia'
import { createLocalUserData } from '~/services/localUserData'
import { createSyncQueue } from '~/services/syncQueue'
import { createSyncedUserData } from '~/services/syncedUserData'
import type { SyncedUserData } from '~/services/syncedUserData'
import type { Services } from '~/services'
import { defaultSettings } from '~/types/userData'
import type { AuthUser, Collection, UserSettings } from '~/types/userData'

const GUEST = 'guest'

export const useUserDataStore = defineStore('userData', () => {
  const favorites = ref<string[]>([])
  const collections = ref<Collection[]>([])
  const settings = ref<UserSettings>(defaultSettings())
  /** true si el usuario ya guardó ajustes alguna vez (evita pisar el idioma/tema por defecto). */
  const settingsSaved = ref(false)
  const pending = ref(0)
  const syncing = ref(false)
  const ready = ref(false)
  const owner = ref(GUEST)
  let repo: SyncedUserData | null = null

  const isFavorite = (path: string) => favorites.value.includes(path)
  const collectionsWith = (path: string) =>
    collections.value.filter((c) => c.items.includes(path)).map((c) => c.id)

  async function reload() {
    if (!repo) return
    const [f, c, s] = await Promise.all([
      repo.listFavorites(),
      repo.listCollections(),
      repo.getSettings(),
    ])
    favorites.value = f
    collections.value = c
    settings.value = s ?? defaultSettings()
    settingsSaved.value = s !== null
    pending.value = await repo.pendingCount()
  }

  async function adoptGuestData(svc: Services, target: SyncedUserData) {
    const guest = createLocalUserData(svc.storage, GUEST)
    const snap = await guest.snapshot()
    if (!snap.favorites.length && !snap.collections.length && !snap.settings) return
    for (const path of snap.favorites) await target.addFavorite(path)
    for (const collection of snap.collections) await target.upsertCollection(collection)
    if (snap.settings && !(await target.getSettings())) await target.saveSettings(snap.settings)
    await guest.replaceAll({ favorites: [], collections: [], settings: null })
  }

  async function sync() {
    if (!repo || syncing.value) return
    syncing.value = true
    try {
      await repo.sync()
      await reload()
    } finally {
      syncing.value = false
    }
  }

  /** Cambia de propietario (invitado o usuario) y carga sus datos desde la caché local. */
  async function activate(svc: Services, user: AuthUser | null) {
    owner.value = user?.id ?? GUEST
    const local = createLocalUserData(svc.storage, owner.value)
    const queue = createSyncQueue(svc.storage, `coachhub:${owner.value}:queue`)
    const current = createSyncedUserData(
      local,
      user ? svc.remoteFor(user.id) : null,
      queue,
      () => void current.pendingCount().then((n) => (pending.value = n)),
    )
    repo = current
    await reload()
    ready.value = true
    if (user) {
      await adoptGuestData(svc, current)
      void sync()
    }
  }

  async function toggleFavorite(path: string) {
    if (!repo) return
    if (isFavorite(path)) {
      favorites.value = favorites.value.filter((p) => p !== path)
      await repo.removeFavorite(path)
    } else {
      favorites.value = [...favorites.value, path]
      await repo.addFavorite(path)
    }
  }

  async function saveCollection(collection: Collection) {
    if (!repo) return
    const next = { ...collection, updatedAt: new Date().toISOString() }
    const exists = collections.value.some((c) => c.id === next.id)
    collections.value = exists
      ? collections.value.map((c) => (c.id === next.id ? next : c))
      : [...collections.value, next]
    await repo.upsertCollection(next)
  }

  async function createCollection(name: string): Promise<string> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await saveCollection({ id, name: name.trim(), items: [], createdAt: now, updatedAt: now })
    return id
  }

  async function renameCollection(id: string, name: string) {
    const c = collections.value.find((x) => x.id === id)
    if (c && name.trim()) await saveCollection({ ...c, name: name.trim() })
  }

  async function deleteCollection(id: string) {
    if (!repo) return
    collections.value = collections.value.filter((c) => c.id !== id)
    await repo.removeCollection(id)
  }

  async function toggleInCollection(id: string, path: string) {
    const c = collections.value.find((x) => x.id === id)
    if (!c) return
    const items = c.items.includes(path) ? c.items.filter((p) => p !== path) : [...c.items, path]
    await saveCollection({ ...c, items })
  }

  async function saveSettings(patch: Partial<UserSettings>) {
    if (!repo) return
    settings.value = { ...settings.value, ...patch }
    settingsSaved.value = true
    await repo.saveSettings(settings.value)
  }

  return {
    favorites,
    collections,
    settings,
    settingsSaved,
    pending,
    syncing,
    ready,
    owner,
    isFavorite,
    collectionsWith,
    activate,
    sync,
    toggleFavorite,
    createCollection,
    renameCollection,
    deleteCollection,
    toggleInCollection,
    saveSettings,
  }
})
