<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { totalDuration } from '~/utils/session'

const { t } = useI18n()
const store = useToolDocsStore()
const name = ref('')
useSeoMeta({ title: () => `${t('tools.sessions.title')} · ${t('app.name')}` })

async function create() {
  if (!name.value.trim()) return
  const id = await store.createSession(name.value)
  name.value = ''
  await navigateTo(`/herramientas/sesiones/${id}`)
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.sessions.title') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.sessions.title') }}</h1>
    <form class="flex gap-2" @submit.prevent="create">
      <UInput
        v-model="name"
        :placeholder="t('tools.sessions.newName')"
        :aria-label="t('tools.sessions.newName')"
        class="flex-1"
        maxlength="80"
        data-testid="session-new-name"
      />
      <UButton type="submit" icon="i-lucide-plus" :disabled="!name.trim()">
        {{ t('tools.sessions.create') }}
      </UButton>
    </form>
    <EmptyState
      v-if="!store.sessions.length"
      icon="i-lucide-clipboard-list"
      :title="t('tools.sessions.empty')"
      :description="t('tools.sessions.emptyHint')"
    />
    <ul v-else class="grid gap-3 sm:grid-cols-2">
      <li
        v-for="s in store.sessions"
        :key="s.id"
        class="flex items-center gap-2 rounded-lg border border-default p-2 pl-4"
      >
        <NuxtLink
          :to="`/herramientas/sesiones/${s.id}`"
          class="flex min-h-11 flex-1 items-center gap-3 font-semibold"
        >
          <span class="flex-1">{{ s.name }}</span>
          <UBadge
            v-if="s.kind === 'session'"
            :label="t('tools.sessions.minutes', { n: totalDuration(s.data.blocks) })"
            color="neutral"
            variant="subtle"
          />
        </NuxtLink>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.sessions.delete')}: ${s.name}`"
          @click="store.remove(s.id)"
        />
      </li>
    </ul>
  </section>
</template>
