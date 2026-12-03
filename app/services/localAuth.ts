import { AuthUnavailableError } from '~/services/types'
import type { AuthService } from '~/services/types'

/** Sin proveedor configurado: no hay cuentas, solo datos locales. */
export const localAuth: AuthService = {
  available: false,
  getUser: async () => null,
  onChange: () => () => undefined,
  signInWithMagicLink: () => Promise.reject(new AuthUnavailableError()),
  signInWithOAuth: () => Promise.reject(new AuthUnavailableError()),
  signOut: async () => undefined,
}
