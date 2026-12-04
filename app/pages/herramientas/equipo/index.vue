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
const groups = computed(() =>
  playerPositions
    .map((pos) => ({ pos, items: players.value.filter((p) => p.position === pos) }))
    .filter((g) => g.items.length),
)
const rateOf = (id: string) => attendanceRate(trainingData.value, id)
const remove = (id: string) => persist((store.squad?.data.players ?? []).filter((p) => p.id !== id))
</script>

<template>
  <TeamLayout :crumb="t('tools.team.squad')">
    <template #form>
      <form class="space-y-4" @submit.prevent="submit">
        <h2 class="text-base font-bold">
          {{ editingId ? t('tools.team.editPlayer') : t('tools.team.addPlayer') }}
        </h2>
        <UFormField :label="t('tools.team.playerName')">
          <UInput v-model="draft.name" maxlength="60" class="w-full" data-testid="player-name" />
        </UFormField>
        <div class="grid grid-cols-[6rem_1fr] gap-3">
          <UFormField :label="t('tools.team.playerNumber')">
            <UInput
              v-model="draft.number"
              type="number"
              min="0"
              max="99"
              inputmode="numeric"
              class="w-full"
              :ui="{ base: 'text-center font-mono' }"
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
        </div>
        <div class="flex gap-2">
          <UButton
            type="submit"
            :icon="editingId ? 'i-lucide-check' : 'i-lucide-plus'"
            :disabled="!draft.name.trim()"
            class="flex-1 justify-center"
            data-testid="player-submit"
          >
            {{ editingId ? t('tools.team.savePlayer') : t('tools.team.addPlayer') }}
          </UButton>
          <UButton v-if="editingId" color="neutral" variant="outline" @click="cancel">
            {{ t('tools.team.cancel') }}
          </UButton>
        </div>
      </form>
    </template>

    <EmptyState
      v-if="!players.length"
      icon="i-lucide-users"
      :title="t('tools.team.squadEmpty')"
      :description="t('tools.team.squadEmptyHint')"
    />
    <div
      v-else
      class="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
      data-testid="player-list"
    >
      <section
        v-for="g in groups"
        :key="g.pos"
        class="card overflow-hidden"
        :aria-labelledby="`pos-${g.pos}`"
      >
        <header class="flex items-center justify-between border-b border-default px-4 py-3">
          <h2 :id="`pos-${g.pos}`" class="text-base font-bold">
            {{ t(`tools.team.positionsPlural.${g.pos}`) }}
          </h2>
          <span class="rounded-full bg-elevated px-2.5 py-0.5 font-mono text-sm font-bold">{{
            g.items.length
          }}</span>
        </header>
        <ul class="divide-y divide-default">
          <li
            v-for="p in g.items"
            :key="p.id"
            class="flex min-h-[68px] items-center gap-3 px-4 py-2"
          >
            <PlayerDorsal :number="p.number" :goalkeeper="p.position === 'gk'" />
            <div class="min-w-0 flex-1">
              <p class="truncate font-[650] text-highlighted">{{ p.name }}</p>
              <div v-if="rateOf(p.id) !== null" class="flex items-center gap-2">
                <span
                  class="h-1.5 w-14 overflow-hidden rounded-full bg-elevated"
                  aria-hidden="true"
                >
                  <span
                    class="block h-full rounded-full"
                    :class="rateOf(p.id)! < 70 ? 'bg-warning' : 'bg-primary'"
                    :style="{ width: `${rateOf(p.id)}%` }"
                  />
                </span>
                <span
                  class="text-[13px] whitespace-nowrap"
                  :class="rateOf(p.id)! < 70 ? 'text-warning' : 'text-muted'"
                >
                  {{ t('tools.team.attendanceRate', { n: rateOf(p.id) }) }}
                </span>
              </div>
              <p v-else class="text-[13px] text-muted">{{ t('tools.team.noAttendance') }}</p>
            </div>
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
    </div>
  </TeamLayout>
</template>
