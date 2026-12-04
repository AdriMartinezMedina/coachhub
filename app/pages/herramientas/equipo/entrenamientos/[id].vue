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

const STATUSES: { key: AttendanceStatus; icon: string; on: string; text: string }[] = [
  {
    key: 'present',
    icon: 'i-lucide-check',
    on: 'bg-primary text-inverted border-primary',
    text: 'text-primary',
  },
  {
    key: 'absent',
    icon: 'i-lucide-x',
    on: 'bg-default text-error border-error ring-1 ring-error',
    text: 'text-error',
  },
  {
    key: 'excused',
    icon: 'i-lucide-file-text',
    on: 'bg-default text-warning border-warning ring-1 ring-warning',
    text: 'text-warning',
  },
]
const textOf = (s: AttendanceStatus | undefined) =>
  STATUSES.find((x) => x.key === s)?.text ?? 'text-muted'
/** Pulsar el estado activo lo deja «sin marcar». */
function choose(playerId: string, status: AttendanceStatus) {
  if (data.value.attendance[playerId] === status) {
    const { [playerId]: _removed, ...rest } = data.value.attendance
    update({ ...data.value, attendance: rest })
  } else update(setAttendance(data.value, playerId, status))
}
const marked = computed(() => counts.value.present + counts.value.excused + counts.value.absent)
const unmarked = computed(() => players.value.length - marked.value)
const pct = (n: number) => (players.value.length ? (n / players.value.length) * 100 : 0)
const crumbs = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.tools'), to: '/herramientas' },
  { label: t('tools.team.title'), to: '/herramientas/equipo' },
  { label: t('tools.team.trainings'), to: '/herramientas/equipo/entrenamientos' },
  { label: name.value },
])
async function removeTraining() {
  await store.remove(id.value)
  await navigateTo('/herramientas/equipo/entrenamientos')
}
</script>

<template>
  <section v-if="!found" class="mx-auto max-w-xl py-10">
    <EmptyState icon="i-lucide-calendar-x" :title="t('tools.team.trainingNotFound')" heading="h1">
      <UButton to="/herramientas/equipo/entrenamientos" icon="i-lucide-arrow-left">
        {{ t('tools.team.backToList', { list: t('tools.team.trainings') }) }}
      </UButton>
    </EmptyState>
  </section>

  <section v-else>
    <PageHeader
      :title="name || t('tools.team.trainings')"
      icon="i-lucide-calendar-check"
      area="manage"
      :breadcrumbs="crumbs"
    />

    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div class="min-w-0 space-y-4">
        <EmptyState v-if="!players.length" icon="i-lucide-users" :title="t('tools.team.needSquad')">
          <UButton to="/herramientas/equipo" icon="i-lucide-users">{{
            t('tools.team.goSquad')
          }}</UButton>
        </EmptyState>

        <section v-else class="card overflow-hidden" aria-labelledby="roll-title">
          <header class="flex items-center justify-between gap-2 border-b border-default px-4 py-3">
            <h2 id="roll-title" class="text-base font-bold">
              {{ t('tools.team.takeAttendance') }}
            </h2>
            <span class="text-sm font-semibold text-muted">
              {{ t('tools.team.markedOf', { n: marked, total: players.length }) }}
            </span>
          </header>
          <ul class="divide-y divide-default">
            <li
              v-for="p in players"
              :key="p.id"
              class="flex min-h-[72px] items-center gap-3 px-3 py-2 md:px-4"
            >
              <button
                type="button"
                class="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl text-left"
                data-testid="attendance-toggle"
                @click="update(setAttendance(data, p.id, nextAttendance(data.attendance[p.id])))"
              >
                <PlayerDorsal :number="p.number" :goalkeeper="p.position === 'gk'" />
                <span class="min-w-0">
                  <span class="block truncate font-[650] text-highlighted">{{ p.name }}</span>
                  <span
                    class="block text-[13px] font-semibold"
                    :class="textOf(data.attendance[p.id])"
                  >
                    {{ t(`tools.team.status.${data.attendance[p.id] ?? 'none'}`) }}
                  </span>
                </span>
              </button>
              <div
                role="radiogroup"
                :aria-label="t('tools.team.statusLabel', { name: p.name })"
                class="flex gap-1.5"
              >
                <button
                  v-for="s in STATUSES"
                  :key="s.key"
                  type="button"
                  role="radio"
                  :aria-checked="data.attendance[p.id] === s.key"
                  :aria-label="t(`tools.team.status.${s.key}`)"
                  class="flex size-14 items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-colors md:w-auto md:px-3"
                  :class="
                    data.attendance[p.id] === s.key
                      ? s.on
                      : 'border-default bg-default text-muted hover:border-accented'
                  "
                  @click="choose(p.id, s.key)"
                >
                  <UIcon :name="s.icon" class="size-6 md:size-5" />
                  <span class="hidden md:inline">{{ t(`tools.team.status.${s.key}`) }}</span>
                </button>
              </div>
            </li>
          </ul>
        </section>
        <div class="card space-y-4 p-4 md:p-5">
          <div class="grid gap-3 sm:grid-cols-[1fr_12rem]">
            <UFormField :label="t('tools.team.trainingName')">
              <UInput
                v-model="name"
                maxlength="80"
                class="w-full"
                @update:model-value="update(data)"
              />
            </UFormField>
            <UFormField :label="t('tools.team.trainingDate')">
              <UInput
                :model-value="data.date"
                type="date"
                class="w-full"
                @update:model-value="(v: string) => v && update({ ...data, date: v })"
              />
            </UFormField>
          </div>
          <UFormField :label="t('tools.team.trainingNotes')">
            <UTextarea
              :model-value="data.notes"
              :rows="3"
              maxlength="1000"
              class="w-full"
              @update:model-value="(v: string) => update({ ...data, notes: v })"
            />
          </UFormField>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="flex items-center gap-1.5 text-xs text-muted">
              <UIcon name="i-lucide-cloud-check" class="size-4 text-primary" />
              {{ t('tools.team.savedLocal') }}
            </p>
            <UButton color="error" variant="ghost" icon="i-lucide-trash-2" @click="removeTraining">
              {{ t('tools.team.deleteItem') }}
            </UButton>
          </div>
        </div>
      </div>

      <aside v-if="players.length" class="-order-1 lg:order-none">
        <div class="space-y-4 lg:sticky lg:top-24">
          <div class="card space-y-4 p-4 md:p-5">
            <h2 class="hidden text-base font-bold lg:block">{{ t('tools.team.summary') }}</h2>
            <dl class="grid grid-cols-4 gap-2 lg:grid-cols-2">
              <div
                v-for="s in [
                  { key: 'present', n: counts.present, cls: 'text-primary' },
                  { key: 'excused', n: counts.excused, cls: 'text-warning' },
                  { key: 'absent', n: counts.absent, cls: 'text-error' },
                  { key: 'none', n: unmarked, cls: 'text-muted' },
                ]"
                :key="s.key"
                class="rounded-xl bg-elevated p-2.5 text-center lg:p-3 lg:text-left"
              >
                <dd class="font-mono text-2xl font-bold" :class="s.cls">{{ s.n }}</dd>
                <dt class="text-xs font-medium text-muted">
                  {{ t(`tools.team.statusPlural.${s.key}`) }}
                </dt>
              </div>
            </dl>
            <div class="flex h-2 overflow-hidden rounded-full bg-elevated" aria-hidden="true">
              <span class="bg-primary" :style="{ width: `${pct(counts.present)}%` }" />
              <span class="bg-warning" :style="{ width: `${pct(counts.excused)}%` }" />
              <span class="bg-error" :style="{ width: `${pct(counts.absent)}%` }" />
            </div>
            <p class="text-sm text-muted" role="status" data-testid="attendance-summary">
              {{ t('tools.team.attendanceSummary', counts) }}
            </p>
            <div class="grid grid-cols-2 gap-2">
              <UButton
                color="primary"
                variant="soft"
                icon="i-lucide-check-check"
                class="min-h-14 justify-center"
                data-testid="mark-all-present"
                @click="update(markAll(data, players, 'present'))"
              >
                {{ t('tools.team.markAllPresent') }}
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-x"
                class="min-h-14 justify-center"
                @click="update(markAll(data, players, 'absent'))"
              >
                {{ t('tools.team.markAllAbsent') }}
              </UButton>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
