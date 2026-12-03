import type { KeyValueStorage } from '~/composables/platform/usePlatformStorage'
import { localAuth } from '~/services/localAuth'
import type { AnalyticsSink } from '~/stores/analytics'
import type { AuthService, ToolDocsRepository, UserDataRepository } from '~/services/types'

export interface ServicesConfig {
  supabaseUrl?: string
  supabaseAnonKey?: string
}

export interface Services {
  auth: AuthService
  storage: KeyValueStorage
  /** Repositorio remoto del usuario autenticado; null si no hay proveedor configurado. */
  remoteFor(userId: string): UserDataRepository | null
  remoteDocsFor(userId: string): ToolDocsRepository | null
  /** Destino de la analítica con consentimiento; null si no hay backend. */
  analyticsFor(userId: string | null): AnalyticsSink | null
}

/** Punto único donde se elige el proveedor; el resto de la app solo conoce las interfaces. */
export async function createServices(
  config: ServicesConfig,
  storage: KeyValueStorage,
): Promise<Services> {
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    return {
      auth: localAuth,
      storage,
      remoteFor: () => null,
      remoteDocsFor: () => null,
      analyticsFor: () => null,
    }
  }
  const [
    { createClient },
    { createSupabaseAuth },
    { createSupabaseUserData },
    { createSupabaseToolDocs },
    { createSupabaseAnalytics },
  ] = await Promise.all([
    import('@supabase/supabase-js'),
    import('~/services/supabaseAuth'),
    import('~/services/supabaseUserData'),
    import('~/services/supabaseToolDocs'),
    import('~/services/supabaseAnalytics'),
  ])
  const client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
  })
  return {
    auth: createSupabaseAuth(client, () => `${window.location.origin}/mi-zona`),
    storage,
    remoteFor: (userId) => createSupabaseUserData(client, userId),
    remoteDocsFor: (userId) => createSupabaseToolDocs(client, userId),
    analyticsFor: (userId) => createSupabaseAnalytics(client, userId),
  }
}
