import { isNativePlatform } from './isNativePlatform'

export interface KeyValueStorage {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}

const webStorage: KeyValueStorage = {
  get: async (key) => localStorage.getItem(key),
  set: async (key, value) => localStorage.setItem(key, value),
  remove: async (key) => localStorage.removeItem(key),
}

const nativeStorage: KeyValueStorage = {
  async get(key) {
    const { Preferences } = await import('@capacitor/preferences')
    return (await Preferences.get({ key })).value
  },
  async set(key, value) {
    const { Preferences } = await import('@capacitor/preferences')
    await Preferences.set({ key, value })
  },
  async remove(key) {
    const { Preferences } = await import('@capacitor/preferences')
    await Preferences.remove({ key })
  },
}

/** Almacenamiento clave-valor: Preferences en nativo, localStorage en web. */
export function usePlatformStorage(): KeyValueStorage {
  return isNativePlatform() ? nativeStorage : webStorage
}
