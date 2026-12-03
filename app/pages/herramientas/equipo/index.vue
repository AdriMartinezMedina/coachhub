<script setup lang="ts">
import { useToolDocsStore } from '~/stores/toolDocs'
import { playerPositions } from '~/types/tools'
import type { Player, PlayerPosition } from '~/types/tools'
import { attendanceRate, sortPlayers } from '~/utils/team'

const { t } = useI18n()
const store = useToolDocsStore()
useSeoMeta({ title: () => `${t('tools.team.squad')} · ${t('app.name')}` })

const players = computed(() => sortPlayers(store.squad?.data.players ?? []))
const trainingData = computed(() => store.trainings.map((d) => d.data))

const positionOptions = computed(() =>
  playerPositions.map((p) => ({ label: t(`tools.team.positions.${p}`), value: p })),
)

interface Draft {
  name: string
  number: string
  position: PlayerPosition
}
const emptyDraft = (): Draft => ({ name: '', number: '', position: 'mid' })
const draft = ref<Draft>(emptyDraft())
const editingId = ref<string | null>(null)

async function persist(next: Player[]) {
  const doc = await store.ensureSquad(t('tools.team.squad'))
  await store.save({ ...doc, data: { players: next } })
}

const toNumber = (v: string): number | null => {
  const n = Number.parseInt(v, 10)
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : null
}

async function submit() {
  const name = draft.value.name.trim()
  if (!name) return
  const number = toNumber(draft.value.number)
  const { position } = draft.value
  const current = store.squad?.data.players ?? []
  if (editingId.value) {
    const id = editingId.value
    await persist(current.map((p) => (p.id === id ? { ...p, name, number, position } : p)))
  } else {
    await persist([...current, { id: crypto.randomUUID(), name, number, position, notes: '' }])
  }
  cancel()
}

function edit(p: Player) {
  editingId.value = p.id
  draft.value = {
    name: p.name,
    number: p.number === null ? '' : String(p.number),
    position: p.position,
  }
}
function cancel() {
  editingId.value = null
  draft.value = emptyDraft()
}
const remove = (id: string) => persist((store.squad?.data.players ?? []).filter((p) => p.id !== id))
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.team.title') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.team.title') }}</h1>
    <TeamNav />

    <form
      class="grid grid-cols-[1fr_5rem] items-end gap-2 sm:grid-cols-[1fr_5rem_11rem_auto]"
      @submit.prevent="submit"
    >
      <UFormField :label="t('tools.team.playerName')" class="col-span-2 sm:col-span-1">
        <UInput v-model="draft.name" maxlength="60" class="w-full" data-testid="player-name" />
      </UFormField>
      <UFormField :label="t('tools.team.playerNumber')">
        <UInput
          v-model="draft.number"
          type="number"
          min="0"
          max="99"
          class="w-full"
          data-testid="player-number"
        />
      </UFormField>
      <UFormField :label="t('tools.team.playerPosition')">
        <USelect
          v-model="draft.position"
          :items="positionOptions"
          class="w-full"
          data-testid="player-position"
        />
      </UFormField>
      <div class="flex gap-2">
        <UButton
          type="submit"
          :icon="editingId ? 'i-lucide-check' : 'i-lucide-plus'"
          :disabled="!draft.name.trim()"
          data-testid="player-submit"
        >
          {{ editingId ? t('tools.team.savePlayer') : t('tools.team.addPlayer') }}
        </UButton>
        <UButton v-if="editingId" color="neutral" variant="soft" @click="cancel">
          {{ t('tools.team.cancel') }}
        </UButton>
      </div>
    </form>

    <EmptyState
      v-if="!players.length"
      icon="i-lucide-users"
      :title="t('tools.team.squadEmpty')"
      :description="t('tools.team.squadEmptyHint')"
    />
    <ul v-else class="grid gap-2 sm:grid-cols-2" data-testid="player-list">
      <li
        v-for="p in players"
        :key="p.id"
        class="flex items-center gap-2 rounded-lg border border-default p-2 pl-3"
      >
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary"
          aria-hidden="true"
        >
          {{ p.number ?? '·' }}
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-medium">{{ p.name }}</span>
          <span class="text-sm text-muted">
            {{ t(`tools.team.positions.${p.position}`) }} ·
            <template v-if="attendanceRate(trainingData, p.id) !== null">
              {{ t('tools.team.attendanceRate', { n: attendanceRate(trainingData, p.id) }) }}
            </template>
            <template v-else>{{ t('tools.team.noAttendance') }}</template>
          </span>
        </span>
        <UButton
          icon="i-lucide-pencil"
          color="neutral"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.team.editPlayer')}: ${p.name}`"
          @click="edit(p)"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.team.removePlayer')}: ${p.name}`"
          @click="remove(p.id)"
        />
      </li>
    </ul>
  </section>
</template>
