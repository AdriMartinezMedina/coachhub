import { defineStore } from 'pinia'
import { usePlatformStorage } from '~/composables/platform/usePlatformStorage'

const KEY = 'coachhub:ratings'

/** Valoración personal (1–5) de cada ejercicio, guardada en el dispositivo. */
export const useRatingsStore = defineStore('ratings', () => {
  const storage = usePlatformStorage()
  const ratings = ref<Record<string, number>>({})

  async function init() {
    ratings.value = JSON.parse((await storage.get(KEY)) ?? '{}') as Record<string, number>
  }

  async function rate(path: string, stars: number) {
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return
    ratings.value = { ...ratings.value, [path]: stars }
    await storage.set(KEY, JSON.stringify(ratings.value))
  }

  return { ratings, init, rate }
})
