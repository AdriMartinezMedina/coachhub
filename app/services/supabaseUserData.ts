import type { SupabaseClient } from '@supabase/supabase-js'
import type { UserDataRepository } from '~/services/types'
import { collectionSchema, settingsSchema } from '~/types/userData'
import type { Collection, UserSettings } from '~/types/userData'

export interface CollectionRow {
  id: string
  user_id: string
  name: string
  items: string[]
  created_at: string
  updated_at: string
}

export interface ProfileRow {
  user_id: string
  display_name: string
  locale: string
  theme: string
  age_group: string
  updated_at: string
}

export const collectionToRow = (c: Collection, userId: string): CollectionRow => ({
  id: c.id,
  user_id: userId,
  name: c.name,
  items: c.items,
  created_at: c.createdAt,
  updated_at: c.updatedAt,
})

export const rowToCollection = (r: CollectionRow): Collection =>
  collectionSchema.parse({
    id: r.id,
    name: r.name,
    items: r.items ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  })

export const settingsToRow = (s: UserSettings, userId: string): ProfileRow => ({
  user_id: userId,
  display_name: s.displayName,
  locale: s.locale,
  theme: s.theme,
  age_group: s.ageGroup,
  updated_at: new Date().toISOString(),
})

export const rowToSettings = (r: ProfileRow): UserSettings =>
  settingsSchema.parse({
    displayName: r.display_name,
    locale: r.locale,
    theme: r.theme,
    ageGroup: r.age_group,
  })

function check<T extends { error: { message: string } | null }>(result: T): T {
  if (result.error) throw new Error(result.error.message)
  return result
}

/** Implementación Supabase del repositorio; la seguridad real la aplican las políticas RLS. */
export function createSupabaseUserData(client: SupabaseClient, userId: string): UserDataRepository {
  return {
    async listFavorites() {
      const { data } = check(
        await client.from('favorites').select('content_path').order('created_at'),
      )
      return (data ?? []).map((r: { content_path: string }) => r.content_path)
    },
    async addFavorite(path) {
      check(
        await client
          .from('favorites')
          .upsert({ user_id: userId, content_path: path }, { onConflict: 'user_id,content_path' }),
      )
    },
    async removeFavorite(path) {
      check(await client.from('favorites').delete().eq('user_id', userId).eq('content_path', path))
    },
    async listCollections() {
      const { data } = check(await client.from('collections').select('*').order('created_at'))
      return ((data ?? []) as CollectionRow[]).map(rowToCollection)
    },
    async upsertCollection(collection) {
      check(
        await client
          .from('collections')
          .upsert(collectionToRow(collection, userId), { onConflict: 'id' }),
      )
    },
    async removeCollection(id) {
      check(await client.from('collections').delete().eq('id', id).eq('user_id', userId))
    },
    async getSettings() {
      const { data } = check(
        await client.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      )
      return data ? rowToSettings(data as ProfileRow) : null
    },
    async saveSettings(settings) {
      check(
        await client
          .from('profiles')
          .upsert(settingsToRow(settings, userId), { onConflict: 'user_id' }),
      )
    },
  }
}
