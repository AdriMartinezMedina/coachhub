import { defineStore } from 'pinia'
import type { Services } from '~/services'
import { useToolDocsStore } from '~/stores/toolDocs'
import { useUserDataStore } from '~/stores/userData'
import type { AuthUser, OAuthProvider } from '~/types/userData'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const available = ref(false)
  const ready = ref(false)
  let services: Services | null = null

  async function init(svc: Services) {
    services = svc
    available.value = svc.auth.available
    const userData = useUserDataStore()
    const toolDocs = useToolDocsStore()
    user.value = await svc.auth.getUser()
    await Promise.all([userData.activate(svc, user.value), toolDocs.activate(svc, user.value)])
    ready.value = true
    svc.auth.onChange((next) => {
      if (next?.id === user.value?.id) return
      user.value = next
      void userData.activate(svc, next)
      void toolDocs.activate(svc, next)
    })
  }

  const requireAuth = () => {
    if (!services) throw new Error('services-not-ready')
    return services.auth
  }

  return {
    user,
    available,
    ready,
    init,
    signInWithMagicLink: (email: string) => requireAuth().signInWithMagicLink(email),
    signInWithOAuth: (provider: OAuthProvider) => requireAuth().signInWithOAuth(provider),
    signOut: () => requireAuth().signOut(),
  }
})
