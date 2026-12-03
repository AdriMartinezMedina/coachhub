import { defineStore } from 'pinia'
import { usePlatformStorage } from '~/composables/platform/usePlatformStorage'
import { buildEvent, pushBounded } from '~/utils/analytics'
import type { AnalyticsEvent } from '~/utils/analytics'

const CONSENT_KEY = 'coachhub:analytics-consent'
const QUEUE_KEY = 'coachhub:analytics-queue'

export type Consent = 'granted' | 'denied' | null
export type AnalyticsSink = (events: AnalyticsEvent[]) => Promise<void>

/** Analítica opt-in: sin consentimiento no se registra nada. La cola es local y se envía si hay destino. */
export const useAnalyticsStore = defineStore('analytics', () => {
  const storage = usePlatformStorage()
  const consent = ref<Consent>(null)
  const queue = ref<AnalyticsEvent[]>([])
  const ready = ref(false)
  let sink: AnalyticsSink | null = null

  async function init() {
    const saved = await storage.get(CONSENT_KEY)
    consent.value = saved === 'granted' || saved === 'denied' ? saved : null
    if (consent.value === 'granted') {
      queue.value = JSON.parse((await storage.get(QUEUE_KEY)) ?? '[]') as AnalyticsEvent[]
    }
    ready.value = true
  }

  const persist = () => storage.set(QUEUE_KEY, JSON.stringify(queue.value))

  async function setConsent(value: Exclude<Consent, null>) {
    consent.value = value
    await storage.set(CONSENT_KEY, value)
    if (value === 'denied') {
      queue.value = []
      await storage.remove(QUEUE_KEY)
    }
  }

  function track(name: string, props: Record<string, unknown> = {}) {
    if (consent.value !== 'granted') return
    const event = buildEvent(name, props)
    if (!event) return
    queue.value = pushBounded(queue.value, event)
    void persist()
  }

  function setSink(next: AnalyticsSink | null) {
    sink = next
  }

  async function flush() {
    if (consent.value !== 'granted' || !sink || !queue.value.length) return
    const batch = queue.value
    try {
      await sink(batch)
      queue.value = queue.value.slice(batch.length)
      await persist()
    } catch {
      // Se reintenta en el siguiente flush; los eventos siguen en la cola.
    }
  }

  return { consent, ready, queue, init, setConsent, track, setSink, flush }
})
