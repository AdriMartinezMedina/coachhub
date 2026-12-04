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
  <div class="card p-4 md:p-5">
    <div v-if="auth.user" class="flex flex-col gap-4 md:flex-row md:items-center">
      <span class="icon-tile size-11"><UIcon name="i-lucide-cloud" class="size-5" /></span>
      <div class="min-w-0 flex-1">
        <p class="text-sm text-muted">{{ t('zone.signedInAs') }}</p>
        <p class="truncate font-semibold text-highlighted" data-testid="user-email">
          {{ auth.user.email }}
        </p>
        <p class="text-sm text-muted" aria-live="polite">
          {{
            userData.syncing
              ? t('zone.syncing')
              : userData.pending
                ? t('zone.pendingChanges', { n: userData.pending })
                : t('zone.synced')
          }}
        </p>
      </div>
      <div class="grid grid-cols-2 gap-2 md:flex">
        <UButton
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="outline"
          class="justify-center"
          @click="userData.sync()"
        >
          {{ t('zone.syncNow') }}
        </UButton>
        <UButton
          icon="i-lucide-log-out"
          color="neutral"
          variant="soft"
          class="justify-center"
          @click="auth.signOut()"
        >
          {{ t('zone.signOut') }}
        </UButton>
      </div>
    </div>

    <div
      v-else-if="!auth.available"
      class="flex flex-col gap-3 md:flex-row md:items-center md:gap-4"
      data-testid="local-mode"
    >
      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-elevated text-toned">
        <UIcon name="i-lucide-smartphone" class="size-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-highlighted">{{ t('zone.localModeTitle') }}</p>
        <p class="text-sm text-muted">{{ t('zone.localModeText') }}</p>
      </div>
      <UBadge
        :label="t('zone.localSaved')"
        icon="i-lucide-check"
        color="primary"
        variant="subtle"
        size="lg"
        class="self-start md:self-center"
      />
    </div>

    <div v-else class="space-y-4">
      <div class="flex items-start gap-3">
        <span class="icon-tile size-11"><UIcon name="i-lucide-cloud-upload" class="size-5" /></span>
        <div>
          <p class="font-semibold text-highlighted">{{ t('zone.signInTitle') }}</p>
          <p class="text-sm text-muted">{{ t('zone.signInText') }}</p>
        </div>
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
          class="justify-center"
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
          class="justify-center"
          @click="oauth('google')"
        >
          {{ t('zone.continueWith', { provider: 'Google' }) }}
        </UButton>
        <UButton
          icon="i-simple-icons-apple"
          color="neutral"
          variant="outline"
          class="justify-center"
          @click="oauth('apple')"
        >
          {{ t('zone.continueWith', { provider: 'Apple' }) }}
        </UButton>
      </div>
      <p v-if="status === 'sent'" class="text-sm font-medium text-primary" role="status">
        {{ t('zone.magicLinkSent') }}
      </p>
      <p v-if="status === 'error'" class="text-sm font-medium text-error" role="alert">
        {{ t(errorKey) }}
      </p>
    </div>
  </div>
</template>
