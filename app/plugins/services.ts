import { usePlatformStorage } from '~/composables/platform/usePlatformStorage'
import { initNativeShell } from '~/composables/platform/useNativeShell'
import { createServices } from '~/services'
import { useAnalyticsStore } from '~/stores/analytics'
import { useAuthStore } from '~/stores/auth'
import { useToolDocsStore } from '~/stores/toolDocs'
import { useUserDataStore } from '~/stores/userData'

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig().public
  const services = await createServices(
    { supabaseUrl: config.supabaseUrl, supabaseAnonKey: config.supabaseAnonKey },
    usePlatformStorage(),
  )
  const auth = useAuthStore()
  const userData = useUserDataStore()
  const toolDocs = useToolDocsStore()
  await auth.init(services)

  const analytics = useAnalyticsStore()
  await analytics.init()
  watch(
    () => auth.user?.id ?? null,
    (id) => analytics.setSink(services.analyticsFor(id)),
    { immediate: true },
  )
  useRouter().afterEach((to) => analytics.track('page_view', { path: to.path }))
  setInterval(() => void analytics.flush(), 30_000)

  // Los ajustes guardados mandan sobre el idioma/tema detectados.
  const colorMode = useColorMode()
  watch(
    () => [userData.settingsSaved, userData.settings.locale, userData.settings.theme] as const,
    ([saved, locale, theme]) => {
      if (!saved) return
      colorMode.preference = theme
      void nuxtApp.$i18n.setLocale(locale)
    },
    { immediate: true },
  )

  const syncAll = async () => {
    await Promise.all([userData.sync(), toolDocs.sync()])
  }

  // Reintenta con espera exponencial mientras queden cambios pendientes.
  let attempt = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const schedule = () => {
    clearTimeout(timer)
    if (userData.pending + toolDocs.pending === 0) {
      attempt = 0
      return
    }
    timer = setTimeout(async () => {
      if (navigator.onLine) await syncAll()
      attempt += 1
      schedule()
    }, backoffDelay(attempt))
  }

  window.addEventListener('online', () => {
    attempt = 0
    void syncAll().then(schedule)
  })
  watch(() => userData.pending + toolDocs.pending, schedule, { immediate: true })
  void initNativeShell(useRouter())
})
