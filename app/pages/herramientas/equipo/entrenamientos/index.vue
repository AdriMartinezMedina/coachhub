<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { attendanceCounts, todayIso } from '~/utils/team'

const { t } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('tools.team.trainings')} · ${t('app.name')}` })

const name = ref('')
const date = ref(todayIso())
const players = computed(() => store.squad?.data.players ?? [])

/** Próximos arriba (por fecha ascendente desde hoy), luego los pasados del más reciente al más antiguo. */
const sorted = computed(() => {
  const today = todayIso()
  const upcoming = store.trainings.filter((d) => d.data.date >= today).reverse()
  const past = store.trainings.filter((d) => d.data.date < today)
  return [...upcoming, ...past]
})
const countsOf = (d: (typeof store.trainings)[number]) => attendanceCounts(d.data, players.value)
const totalOf = (d: (typeof store.trainings)[number]) => {
  const c = countsOf(d)
  return c.present + c.excused + c.absent
}

async function create() {
  const trimmed = name.value.trim()
  if (!trimmed || !date.value) return
  const id = await store.createTraining(trimmed, date.value)
  name.value = ''
  await navigateTo(`/herramientas/equipo/entrenamientos/${id}`)
}
</script>

<template>
  <TeamLayout :crumb="t('tools.team.trainings')">
    <template #form>
      <form class="space-y-4" @submit.prevent="create">
        <h2 class="text-base font-bold">{{ t('tools.team.newTraining') }}</h2>
        <UFormField :label="t('tools.team.trainingName')">
          <UInput v-model="name" maxlength="80" class="w-full" data-testid="training-name" />
        </UFormField>
        <UFormField :label="t('tools.team.trainingDate')">
          <UInput v-model="date" type="date" class="w-full" data-testid="training-date" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" block :disabled="!name.trim() || !date">
          {{ t('tools.team.createTraining') }}
        </UButton>
      </form>
    </template>

    <EmptyState
      v-if="!store.trainings.length"
      icon="i-lucide-calendar-check"
      :title="t('tools.team.trainingsEmpty')"
      :description="t('tools.team.trainingsEmptyHint')"
    />
    <ul v-else class="space-y-3">
      <li v-for="d in sorted" :key="d.id">
        <article
          class="card-link relative flex min-h-[88px] items-center gap-4 p-3 pr-2 md:p-4 md:pr-3"
        >
          <DateTile :date="d.data.date" :soft="!totalOf(d)" />
          <div class="min-w-0 flex-1 space-y-1.5">
            <h2 class="truncate text-base font-bold">
              <NuxtLink
                :to="`/herramientas/equipo/entrenamientos/${d.id}`"
                class="stretched-link"
                >{{ d.name }}</NuxtLink
              >
            </h2>
            <template v-if="totalOf(d)">
              <p class="text-[13px] text-muted">
                {{ t('tools.team.attendanceSummary', countsOf(d)) }}
              </p>
              <div
                class="flex h-1.5 max-w-xs overflow-hidden rounded-full bg-elevated"
                aria-hidden="true"
              >
                <span
                  class="bg-primary"
                  :style="{ width: `${(countsOf(d).present / players.length) * 100}%` }"
                />
                <span
                  class="bg-warning"
                  :style="{ width: `${(countsOf(d).excused / players.length) * 100}%` }"
                />
                <span
                  class="bg-error"
                  :style="{ width: `${(countsOf(d).absent / players.length) * 100}%` }"
                />
              </div>
            </template>
            <span
              v-else
              class="inline-flex rounded-full bg-elevated px-2.5 py-0.5 text-xs font-semibold text-toned"
            >
              {{ t('tools.team.notTaken') }}
            </span>
          </div>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            class="relative z-10 size-11 justify-center"
            :aria-label="`${t('tools.team.deleteItem')}: ${d.name}`"
            @click="store.remove(d.id)"
          />
        </article>
      </li>
    </ul>
  </TeamLayout>
</template>
