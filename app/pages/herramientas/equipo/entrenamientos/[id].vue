<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import type { AttendanceStatus, TrainingData } from '~/types/tools'
import { attendanceCounts, markAll, nextAttendance, setAttendance, sortPlayers } from '~/utils/team'

const { t } = useI18n()
const route = useRoute()
const store = useToolDocsStore()
const id = computed(() => String(route.params.id))

const name = ref('')
const data = ref<TrainingData>({ date: '', attendance: {}, notes: '' })
const found = ref(false)
const players = computed(() => sortPlayers(store.squad?.data.players ?? []))
const counts = computed(() => attendanceCounts(data.value, players.value))

useSeoMeta({ title: () => `${name.value || t('tools.team.trainings')} · ${t('app.name')}` })

function load() {
  const doc = store.get(id.value)
  found.value = doc?.kind === 'training'
  if (doc?.kind !== 'training') return
  name.value = doc.name
  data.value = doc.data
}
watch(
  () => [store.ready, id.value] as const,
  ([ready]) => ready && load(),
  { immediate: true },
)

let timer: ReturnType<typeof setTimeout> | undefined
async function persist() {
  const doc = store.get(id.value)
  if (doc?.kind !== 'training') return
  await store.save({ ...doc, name: name.value.trim() || doc.name, data: data.value })
}
function update(next: TrainingData) {
  const textChanged = next.notes !== data.value.notes || next === data.value
  data.value = next
  clearTimeout(timer)
  timer = undefined
  if (textChanged) timer = setTimeout(() => void persist(), 300)
  else void persist()
}
onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer)
    void persist()
  }
})

const STATUS_STYLE: Record<
  AttendanceStatus,
  { color: 'success' | 'error' | 'warning'; icon: string }
> = {
  present: { color: 'success', icon: 'i-lucide-check' },
  absent: { color: 'error', icon: 'i-lucide-x' },
  excused: { color: 'warning', icon: 'i-lucide-file-check' },
}
</script>

<template>
  <EmptyState v-if="!found" icon="i-lucide-calendar-x" :title="t('tools.team.trainingNotFound')">
    <UButton to="/herramientas/equipo/entrenamientos" color="neutral" variant="soft">
      {{ t('tools.team.trainings') }}
    </UButton>
  </EmptyState>

  <section v-else class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.team.title'), to: '/herramientas/equipo' },
        { label: t('tools.team.trainings'), to: '/herramientas/equipo/entrenamientos' },
        { label: name },
      ]"
    />
    <TeamNav />
    <div class="flex flex-wrap items-end gap-2">
      <UFormField :label="t('tools.team.trainingName')" class="min-w-48 flex-1">
        <UInput v-model="name" maxlength="80" class="w-full" @update:model-value="update(data)" />
      </UFormField>
      <UFormField :label="t('tools.team.trainingDate')">
        <UInput
          :model-value="data.date"
          type="date"
          @update:model-value="(v: string) => v && update({ ...data, date: v })"
        />
      </UFormField>
    </div>

    <EmptyState v-if="!players.length" icon="i-lucide-users" :title="t('tools.team.needSquad')">
      <UButton to="/herramientas/equipo" color="neutral" variant="soft">
        {{ t('tools.team.goSquad') }}
      </UButton>
    </EmptyState>

    <template v-else>
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          color="success"
          variant="soft"
          icon="i-lucide-check-check"
          data-testid="mark-all-present"
          @click="update(markAll(data, players, 'present'))"
        >
          {{ t('tools.team.markAllPresent') }}
        </UButton>
        <UButton
          color="error"
          variant="soft"
          icon="i-lucide-x"
          @click="update(markAll(data, players, 'absent'))"
        >
          {{ t('tools.team.markAllAbsent') }}
        </UButton>
        <p class="text-sm text-muted" data-testid="attendance-summary" aria-live="polite">
          {{ t('tools.team.attendanceSummary', counts) }}
        </p>
      </div>

      <ul class="grid gap-2 sm:grid-cols-2">
        <li
          v-for="p in players"
          :key="p.id"
          class="flex items-center gap-3 rounded-lg border border-default p-2 pl-3"
        >
          <span class="min-w-0 flex-1 truncate font-medium">
            <span class="text-muted">{{ p.number ?? '·' }}</span> {{ p.name }}
          </span>
          <UButton
            :color="data.attendance[p.id] ? STATUS_STYLE[data.attendance[p.id]!].color : 'neutral'"
            :variant="data.attendance[p.id] ? 'solid' : 'outline'"
            :icon="
              data.attendance[p.id] ? STATUS_STYLE[data.attendance[p.id]!].icon : 'i-lucide-minus'
            "
            class="min-h-11 w-36 justify-start"
            :aria-label="`${p.name}: ${t(`tools.team.status.${data.attendance[p.id] ?? 'none'}`)}`"
            data-testid="attendance-toggle"
            @click="update(setAttendance(data, p.id, nextAttendance(data.attendance[p.id])))"
          >
            {{ t(`tools.team.status.${data.attendance[p.id] ?? 'none'}`) }}
          </UButton>
        </li>
      </ul>
    </template>

    <UFormField :label="t('tools.team.trainingNotes')">
      <UTextarea
        :model-value="data.notes"
        :rows="3"
        maxlength="1000"
        class="w-full"
        @update:model-value="(v: string) => update({ ...data, notes: v })"
      />
    </UFormField>
  </section>
</template>
