<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { score, todayIso } from '~/utils/team'

const { t } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('tools.team.matches')} · ${t('app.name')}` })

const rival = ref('')
const date = ref(todayIso())
const home = ref(true)

async function create() {
  if (!rival.value.trim() || !date.value) return
  const id = await store.createMatch(rival.value, date.value, home.value)
  rival.value = ''
  await navigateTo(`/herramientas/equipo/partidos/${id}`)
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.team.title'), to: '/herramientas/equipo' },
        { label: t('tools.team.matches') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.team.title') }}</h1>
    <TeamNav />

    <form class="flex flex-wrap items-end gap-2" @submit.prevent="create">
      <UFormField :label="t('tools.team.rival')" class="min-w-48 flex-1">
        <UInput v-model="rival" maxlength="60" class="w-full" data-testid="match-rival" />
      </UFormField>
      <UFormField :label="t('tools.team.matchDate')">
        <UInput v-model="date" type="date" data-testid="match-date" />
      </UFormField>
      <USwitch v-model="home" :label="t('tools.team.home')" class="pb-2" />
      <UButton type="submit" icon="i-lucide-plus" :disabled="!rival.trim() || !date">
        {{ t('tools.team.createMatch') }}
      </UButton>
    </form>

    <EmptyState
      v-if="!store.matches.length"
      icon="i-lucide-trophy"
      :title="t('tools.team.matchesEmpty')"
      :description="t('tools.team.matchesEmptyHint')"
    />
    <ul v-else class="grid gap-2 sm:grid-cols-2">
      <li
        v-for="m in store.matches"
        :key="m.id"
        class="flex items-center gap-2 rounded-lg border border-default p-2 pl-4"
      >
        <NuxtLink
          :to="`/herramientas/equipo/partidos/${m.id}`"
          class="flex min-h-11 flex-1 flex-col justify-center"
        >
          <span class="font-semibold">{{ t('tools.team.vs', { rival: m.data.rival }) }}</span>
          <span class="text-sm text-muted">
            {{ m.data.date }} · {{ t(`tools.team.matchStatus.${m.data.status}`) }}
            <template v-if="m.data.status !== 'scheduled'">
              · {{ score(m.data.events).for }}-{{ score(m.data.events).against }}
            </template>
          </span>
        </NuxtLink>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.team.deleteItem')}: ${m.data.rival}`"
          @click="store.remove(m.id)"
        />
      </li>
    </ul>
  </section>
</template>
