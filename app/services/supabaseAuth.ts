import type { SupabaseClient } from '@supabase/supabase-js'
import type { AuthService } from '~/services/types'
import type { AuthUser } from '~/types/userData'

const toUser = (u: { id: string; email?: string } | null | undefined): AuthUser | null =>
  u ? { id: u.id, email: u.email ?? '' } : null

export function createSupabaseAuth(client: SupabaseClient, redirectTo: () => string): AuthService {
  return {
    available: true,
    async getUser() {
      const { data } = await client.auth.getSession()
      return toUser(data.session?.user)
    },
    onChange(callback) {
      const { data } = client.auth.onAuthStateChange((_event, session) =>
        callback(toUser(session?.user)),
      )
      return () => data.subscription.unsubscribe()
    },
    async signInWithMagicLink(email) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo() },
      })
      if (error) throw new Error(error.message)
    },
    async signInWithOAuth(provider) {
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: redirectTo() },
      })
      if (error) throw new Error(error.message)
    },
    async signOut() {
      const { error } = await client.auth.signOut()
      if (error) throw new Error(error.message)
    },
  }
}
