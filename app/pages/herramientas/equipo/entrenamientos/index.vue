<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { attendanceCounts, todayIso } from '~/utils/team'

const { t } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('tools.team.trainings')} · ${t('app.name')}` })

const name = ref('')
const date = ref(todayIso())
const players = computed(() => store.squad?.data.players ?? [])

async function create() {
  const trimmed = name.value.trim()
  if (!trimmed || !date.value) return
  const id = await store.createTraining(trimmed, date.value)
  name.value = ''
  await navigateTo(`/herramientas/equipo/entrenamientos/${id}`)
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.team.title'), to: '/herramientas/equipo' },
        { label: t('tools.team.trainings') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.team.title') }}</h1>
    <TeamNav />

    <form class="flex flex-wrap items-end gap-2" @submit.prevent="create">
      <UFormField :label="t('tools.team.trainingName')" class="min-w-48 flex-1">
        <UInput v-model="name" maxlength="80" class="w-full" data-testid="training-name" />
      </UFormField>
      <UFormField :label="t('tools.team.trainingDate')">
        <UInput v-model="date" type="date" data-testid="training-date" />
      </UFormField>
      <UButton type="submit" icon="i-lucide-plus" :disabled="!name.trim() || !date">
        {{ t('tools.team.createTraining') }}
      </UButton>
    </form>

    <EmptyState
      v-if="!store.trainings.length"
      icon="i-lucide-calendar-check"
      :title="t('tools.team.trainingsEmpty')"
      :description="t('tools.team.trainingsEmptyHint')"
    />
    <ul v-else class="grid gap-2 sm:grid-cols-2">
      <li
        v-for="d in store.trainings"
        :key="d.id"
        class="flex items-center gap-2 rounded-lg border border-default p-2 pl-4"
      >
        <NuxtLink
          :to="`/herramientas/equipo/entrenamientos/${d.id}`"
          class="flex min-h-11 flex-1 flex-col justify-center"
        >
          <span class="font-semibold">{{ d.name }}</span>
          <span class="text-sm text-muted">
            {{ d.data.date }} ·
            {{
              t('tools.team.attendanceSummary', {
                ...attendanceCounts(d.data, players),
              })
            }}
          </span>
        </NuxtLink>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.team.deleteItem')}: ${d.name}`"
          @click="store.remove(d.id)"
        />
      </li>
    </ul>
  </section>
</template>
