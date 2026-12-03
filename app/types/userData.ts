import { z } from 'zod'

export const settingsSchema = z.object({
  displayName: z.string().max(60).default(''),
  locale: z.enum(['es', 'en']).default('es'),
  theme: z.enum(['system', 'light', 'dark']).default('system'),
  /** Categoría que entrena ('all' = sin preferencia). */
  ageGroup: z.string().default('all'),
})
export type UserSettings = z.infer<typeof settingsSchema>

export const collectionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  items: z.array(z.string()).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type Collection = z.infer<typeof collectionSchema>

export const defaultSettings = (): UserSettings => settingsSchema.parse({})

export interface AuthUser {
  id: string
  email: string
}

export type OAuthProvider = 'google' | 'apple'

export interface UserDataSnapshot {
  favorites: string[]
  collections: Collection[]
  settings: UserSettings | null
}

export type SyncOp =
  | { type: 'favorite.add'; path: string }
  | { type: 'favorite.remove'; path: string }
  | { type: 'collection.upsert'; collection: Collection }
  | { type: 'collection.remove'; id: string }
  | { type: 'settings.save'; settings: UserSettings }
