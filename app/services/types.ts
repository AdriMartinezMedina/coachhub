import type {
  AuthUser,
  Collection,
  OAuthProvider,
  UserDataSnapshot,
  UserSettings,
} from '~/types/userData'

import type { ToolDoc } from '~/types/tools'

export interface AuthService {
  /** false cuando no hay proveedor configurado (modo local). */
  readonly available: boolean
  getUser(): Promise<AuthUser | null>
  onChange(callback: (user: AuthUser | null) => void): () => void
  signInWithMagicLink(email: string): Promise<void>
  signInWithOAuth(provider: OAuthProvider): Promise<void>
  signOut(): Promise<void>
}

/** Datos personales del entrenador; implementable por cualquier proveedor. */
export interface UserDataRepository {
  listFavorites(): Promise<string[]>
  addFavorite(path: string): Promise<void>
  removeFavorite(path: string): Promise<void>
  listCollections(): Promise<Collection[]>
  upsertCollection(collection: Collection): Promise<void>
  removeCollection(id: string): Promise<void>
  getSettings(): Promise<UserSettings | null>
  saveSettings(settings: UserSettings): Promise<void>
}

export interface LocalUserDataRepository extends UserDataRepository {
  snapshot(): Promise<UserDataSnapshot>
  replaceAll(snapshot: UserDataSnapshot): Promise<void>
}

export class AuthUnavailableError extends Error {
  constructor() {
    super('auth-unavailable')
    this.name = 'AuthUnavailableError'
  }
}

/** Pizarras y sesiones guardadas por el entrenador. */
export interface ToolDocsRepository {
  list(): Promise<ToolDoc[]>
  upsert(doc: ToolDoc): Promise<void>
  remove(id: string): Promise<void>
}

export interface LocalToolDocsRepository extends ToolDocsRepository {
  replaceAll(docs: ToolDoc[]): Promise<void>
}
