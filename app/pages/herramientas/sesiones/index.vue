<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { totalDuration } from '~/utils/session'

const { t, locale } = useI18n()
const store = useToolDocsStore()
const name = ref('')
useSeoMeta({ title: () => `${t('tools.sessions.title')} · ${t('app.name')}` })

async function create() {
  if (!name.value.trim()) return
  const id = await store.createSession(name.value)
  name.value = ''
  await navigateTo(`/herramientas/sesiones/${id}`)
}
const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'short' })
</script>

<template>
  <section>
    <PageHeader
      :title="t('tools.sessions.title')"
      :description="t('tools.hub.sessionsDesc')"
      icon="i-lucide-list-checks"
      area="prepare"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.sessions.title') },
      ]"
    />
    <div class="space-y-6">
      <form
        class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end md:p-5"
        @submit.prevent="create"
      >
        <UFormField :label="t('tools.sessions.newName')" class="flex-1">
          <UInput
            v-model="name"
            :placeholder="t('tools.sessions.newPlaceholder')"
            class="w-full"
            maxlength="80"
            data-testid="session-new-name"
          />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" :disabled="!name.trim()" class="justify-center">
          {{ t('tools.sessions.create') }}
        </UButton>
      </form>

      <EmptyState
        v-if="!store.sessions.length"
        icon="i-lucide-list-checks"
        :title="t('tools.sessions.empty')"
        :description="t('tools.sessions.emptyHint')"
      />
      <ul v-else class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <li v-for="s in store.sessions" :key="s.id">
          <article class="card-link relative flex h-full flex-col gap-3 p-4">
            <div class="flex items-start gap-3">
              <div class="min-w-0 flex-1">
                <h2 class="text-[17px] leading-6 font-semibold">
                  <NuxtLink :to="`/herramientas/sesiones/${s.id}`" class="stretched-link">{{
                    s.name
                  }}</NuxtLink>
                </h2>
                <p v-if="s.kind === 'session'" class="text-sm text-muted">
                  {{ t('tools.sessions.blocksN', s.data.blocks.length) }} ·
                  {{ t('tools.hub.edited', { date: fmt(s.updatedAt) }) }}
                </p>
              </div>
              <span
                v-if="s.kind === 'session'"
                class="rounded-full bg-elevated px-2.5 py-1 font-mono text-sm font-bold text-highlighted"
              >
                {{ t('tools.sessions.minutes', { n: totalDuration(s.data.blocks) }) }}
              </span>
            </div>
            <SessionTimeline v-if="s.kind === 'session'" :blocks="s.data.blocks" class="mt-auto" />
            <div class="relative z-10 -mb-1 flex justify-end">
              <UButton
                icon="i-lucide-trash-2"
                color="error"
                variant="ghost"
                class="size-11 justify-center"
                :aria-label="`${t('tools.sessions.delete')}: ${s.name}`"
                @click="store.remove(s.id)"
              />
            </div>
          </article>
        </li>
      </ul>
    </div>
  </section>
</template>
