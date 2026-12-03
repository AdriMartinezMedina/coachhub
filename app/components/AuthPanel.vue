<script setup lang="ts">
import { AuthUnavailableError } from '~/services/types'
import { useAuthStore } from '~/stores/auth'
import { useUserDataStore } from '~/stores/userData'
import type { OAuthProvider } from '~/types/userData'

const { t } = useI18n()
const auth = useAuthStore()
const userData = useUserDataStore()
const email = ref('')
const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const errorKey = ref('zone.authError')

const validEmail = computed(() => /^\S+@\S+\.\S+$/.test(email.value.trim()))

async function run(action: () => Promise<void>, onOk: typeof status.value = 'idle') {
  status.value = 'sending'
  try {
    await action()
    status.value = onOk
  } catch (e) {
    errorKey.value = e instanceof AuthUnavailableError ? 'zone.authUnavailable' : 'zone.authError'
    status.value = 'error'
  }
}
const sendLink = () => run(() => auth.signInWithMagicLink(email.value.trim()), 'sent')
const oauth = (provider: OAuthProvider) => run(() => auth.signInWithOAuth(provider))
</script>

<template>
  <UCard>
    <div v-if="auth.user" class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-sm text-muted">{{ t('zone.signedInAs') }}</p>
        <p class="font-medium" data-testid="user-email">{{ auth.user.email }}</p>
        <p class="text-xs text-muted" aria-live="polite">
          {{
            userData.syncing
              ? t('zone.syncing')
              : userData.pending
                ? t('zone.pendingChanges', { n: userData.pending })
                : t('zone.synced')
          }}
        </p>
      </div>
      <div class="flex gap-2">
        <UButton
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="outline"
          @click="userData.sync()"
        >
          {{ t('zone.syncNow') }}
        </UButton>
        <UButton icon="i-lucide-log-out" color="neutral" @click="auth.signOut()">
          {{ t('zone.signOut') }}
        </UButton>
      </div>
    </div>

    <div v-else-if="!auth.available" class="space-y-1" data-testid="local-mode">
      <p class="font-medium">{{ t('zone.localModeTitle') }}</p>
      <p class="text-sm text-muted">{{ t('zone.localModeText') }}</p>
    </div>

    <div v-else class="space-y-4">
      <div>
        <p class="font-medium">{{ t('zone.signInTitle') }}</p>
        <p class="text-sm text-muted">{{ t('zone.signInText') }}</p>
      </div>
      <form class="flex flex-col gap-2 sm:flex-row" @submit.prevent="sendLink">
        <UInput
          v-model="email"
          type="email"
          autocomplete="email"
          :placeholder="t('zone.email')"
          :aria-label="t('zone.email')"
          class="flex-1"
        />
        <UButton
          type="submit"
          icon="i-lucide-mail"
          :loading="status === 'sending'"
          :disabled="!validEmail"
        >
          {{ t('zone.sendMagicLink') }}
        </UButton>
      </form>
      <div class="grid gap-2 sm:grid-cols-2">
        <UButton
          icon="i-simple-icons-google"
          color="neutral"
          variant="outline"
          @click="oauth('google')"
        >
          {{ t('zone.continueWith', { provider: 'Google' }) }}
        </UButton>
        <UButton
          icon="i-simple-icons-apple"
          color="neutral"
          variant="outline"
          @click="oauth('apple')"
        >
          {{ t('zone.continueWith', { provider: 'Apple' }) }}
        </UButton>
      </div>
      <p v-if="status === 'sent'" class="text-sm text-success" role="status">
        {{ t('zone.magicLinkSent') }}
      </p>
      <p v-if="status === 'error'" class="text-sm text-error" role="alert">{{ t(errorKey) }}</p>
    </div>
  </UCard>
</template>
