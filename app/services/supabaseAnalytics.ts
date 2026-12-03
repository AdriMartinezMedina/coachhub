import type { SupabaseClient } from '@supabase/supabase-js'
import type { AnalyticsEvent } from '~/utils/analytics'

/** Inserta eventos anónimos; user_id solo se guarda si hay sesión (la RLS lo valida). */
export function createSupabaseAnalytics(client: SupabaseClient, userId: string | null) {
  return async (events: AnalyticsEvent[]): Promise<void> => {
    const { error } = await client
      .from('analytics_events')
      .insert(
        events.map((e) => ({ name: e.name, props: e.props, occurred_at: e.at, user_id: userId })),
      )
    if (error) throw error
  }
}
