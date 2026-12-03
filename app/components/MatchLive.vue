<script setup lang="ts">
import type { MatchData, MatchEventType, Player } from '~/types/tools'
import { matchEventTypes } from '~/types/tools'
import type { SearchDoc } from '~/utils/search'
import {
  addEvent,
  benchPlayers,
  clockSeconds,
  eventNeedsPlayer,
  matchMinute,
  pauseClock,
  playersOnPitch,
  removeEvent,
  score,
  startClock,
  suggestionKeyFor,
} from '~/utils/team'
import { formatClock } from '~/utils/timer'

const props = defineProps<{ modelValue: MatchData; players: Player[] }>()
const emit = defineEmits<{ 'update:modelValue': [MatchData] }>()
const { t } = useI18n()

const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  ticker = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(ticker))

const update = (patch: Partial<MatchData>) =>
  emit('update:modelValue', { ...props.modelValue, ...patch })

const running = computed(() => props.modelValue.clock.startedAt !== null)
const live = computed(() => props.modelValue.status === 'live')
const seconds = computed(() => clockSeconds(props.modelValue.clock, now.value))
const currentMinute = computed(() => matchMinute(props.modelValue.clock, now.value))
const result = computed(() => score(props.modelValue.events))

const nameOf = (id: string | undefined) =>
  props.players.find((p) => p.id === id)?.name ?? t('tools.team.unknownPlayer')
const labelOf = (id: string) => {
  const p = props.players.find((x) => x.id === id)
  return p ? `${p.number ?? '·'} ${p.name}` : t('tools.team.unknownPlayer')
}

const pitch = computed(() => playersOnPitch(props.modelValue))
const bench = computed(() => benchPlayers(props.modelValue))
const outOptions = computed(() =>
  (pitch.value.length ? pitch.value : props.modelValue.callup).map((id) => ({
    label: labelOf(id),
    value: id,
  })),
)
const inOptions = computed(() => bench.value.map((id) => ({ label: labelOf(id), value: id })))

function start() {
  update({ status: 'live', clock: startClock(props.modelValue.clock, Date.now()) })
}
const pause = () => update({ clock: pauseClock(props.modelValue.clock, Date.now()) })
function finish() {
  update({ status: 'finished', clock: pauseClock(props.modelValue.clock, Date.now()) })
}
const reopen = () => update({ status: 'live' })

// ---- Formulario de eventos ----
const type = ref<MatchEventType>('note')
const playerId = ref<string | undefined>()
const playerInId = ref<string | undefined>()
const minuteInput = ref('')
const text = ref('')

const needsPlayer = computed(() => eventNeedsPlayer(type.value))
const canAdd = computed(() => {
  if (type.value === 'note') return text.value.trim().length > 0
  if (!needsPlayer.value) return true
  if (type.value === 'sub') return !!playerId.value && !!playerInId.value
  return !!playerId.value
})

const suggestions = ref<SearchDoc[]>([])
const suggestionFor = ref<MatchEventType | null>(null)

async function suggest(eventType: MatchEventType) {
  const key = suggestionKeyFor(eventType)
  suggestions.value = []
  suggestionFor.value = key ? eventType : null
  if (!key) return
  const found = await searchContent(t(`tools.team.suggestionQuery.${key}`))
  suggestions.value = (found.matchSituations ?? []).slice(0, 3)
}

async function add() {
  if (!canAdd.value) return
  const parsed = Number.parseInt(String(minuteInput.value), 10)
  const minute = Number.isInteger(parsed) ? Math.min(Math.max(parsed, 0), 200) : currentMinute.value
  const logged = type.value
  update({
    events: addEvent(props.modelValue.events, {
      id: crypto.randomUUID(),
      minute: Math.min(minute, 200),
      type: logged,
      playerId: needsPlayer.value ? playerId.value : undefined,
      playerInId: logged === 'sub' ? playerInId.value : undefined,
      text: text.value.trim(),
    }),
  })
  playerId.value = undefined
  playerInId.value = undefined
  minuteInput.value = ''
  text.value = ''
  await suggest(logged)
}

function describe(e: MatchData['events'][number]): string {
  const label = t(`tools.team.eventTypes.${e.type}`)
  if (e.type === 'sub')
    return `${label}: ${t('tools.team.subLine', { out: nameOf(e.playerId), in: nameOf(e.playerInId) })}`
  const who = e.playerId ? ` · ${nameOf(e.playerId)}` : ''
  return `${label}${who}${e.text ? ` — ${e.text}` : ''}`
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-4 rounded-lg border border-default p-4">
      <p class="font-mono text-4xl font-bold tabular-nums" data-testid="match-clock" role="timer">
        {{ formatClock(seconds) }}
      </p>
      <p class="text-3xl font-bold" data-testid="match-score">
        {{ result.for }} - {{ result.against }}
      </p>
      <div class="ml-auto flex flex-wrap gap-2">
        <UButton
          v-if="modelValue.status === 'scheduled' || (live && !running)"
          icon="i-lucide-play"
          data-testid="match-start"
          @click="start"
        >
          {{
            modelValue.status === 'scheduled'
              ? t('tools.team.startMatch')
              : t('tools.team.resumeClock')
          }}
        </UButton>
        <UButton
          v-if="live && running"
          icon="i-lucide-pause"
          color="neutral"
          variant="soft"
          data-testid="match-pause"
          @click="pause"
        >
          {{ t('tools.team.pauseClock') }}
        </UButton>
        <UButton
          v-if="live"
          icon="i-lucide-flag"
          color="error"
          variant="soft"
          data-testid="match-finish"
          @click="finish"
        >
          {{ t('tools.team.finishMatch') }}
        </UButton>
        <UButton
          v-if="modelValue.status === 'finished'"
          icon="i-lucide-rotate-ccw"
          color="neutral"
          variant="soft"
          @click="reopen"
        >
          {{ t('tools.team.reopenMatch') }}
        </UButton>
      </div>
    </div>

    <form class="space-y-3 rounded-lg border border-default p-4" @submit.prevent="add">
      <div class="flex flex-wrap gap-2" role="group" :aria-label="t('tools.team.addEvent')">
        <UButton
          v-for="et in matchEventTypes"
          :key="et"
          type="button"
          size="sm"
          :color="type === et ? 'primary' : 'neutral'"
          :variant="type === et ? 'solid' : 'soft'"
          :aria-pressed="type === et"
          :data-testid="`event-type-${et}`"
          @click="type = et"
        >
          {{ t(`tools.team.eventTypes.${et}`) }}
        </UButton>
      </div>
      <div class="flex flex-wrap items-end gap-2">
        <UFormField :label="t('tools.team.minute')" class="w-24">
          <UInput
            v-model="minuteInput"
            type="number"
            min="0"
            max="200"
            :placeholder="String(currentMinute)"
            data-testid="event-minute"
          />
        </UFormField>
        <UFormField
          v-if="needsPlayer"
          :label="type === 'sub' ? t('tools.team.eventPlayerOut') : t('tools.team.eventPlayer')"
          class="min-w-44 flex-1"
        >
          <USelect
            v-model="playerId"
            :items="outOptions"
            class="w-full"
            data-testid="event-player"
          />
        </UFormField>
        <UFormField
          v-if="type === 'sub'"
          :label="t('tools.team.eventPlayerIn')"
          class="min-w-44 flex-1"
        >
          <USelect
            v-model="playerInId"
            :items="inOptions"
            class="w-full"
            data-testid="event-player-in"
          />
        </UFormField>
        <UFormField :label="t('tools.team.eventText')" class="min-w-44 flex-1">
          <UInput v-model="text" maxlength="300" class="w-full" data-testid="event-text" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" :disabled="!canAdd" data-testid="event-add">
          {{ t('tools.team.addEvent') }}
        </UButton>
      </div>
    </form>

    <UAlert
      v-if="suggestionFor && suggestions.length"
      color="warning"
      variant="subtle"
      icon="i-lucide-siren"
      :title="t('tools.team.suggestionTitle')"
      data-testid="match-suggestion"
      :close="true"
      @update:open="suggestionFor = null"
    >
      <template #description>
        <ul class="mt-1 space-y-1">
          <li v-for="s in suggestions" :key="s.path">
            <NuxtLink :to="contentPathToRoute(s.path)" class="font-medium underline">
              {{ s.title }}
            </NuxtLink>
            <span class="block text-sm">{{ s.summary }}</span>
          </li>
        </ul>
      </template>
    </UAlert>

    <div class="grid gap-4 sm:grid-cols-2">
      <section>
        <h2 class="mb-2 text-lg font-semibold">{{ t('tools.team.onPitch') }}</h2>
        <p v-if="!pitch.length" class="text-sm text-muted">—</p>
        <ul v-else class="flex flex-wrap gap-1" data-testid="on-pitch">
          <li v-for="id in pitch" :key="id">
            <UBadge :label="labelOf(id)" color="primary" variant="subtle" />
          </li>
        </ul>
      </section>
      <section>
        <h2 class="mb-2 text-lg font-semibold">{{ t('tools.team.bench') }}</h2>
        <p v-if="!bench.length" class="text-sm text-muted">—</p>
        <ul v-else class="flex flex-wrap gap-1">
          <li v-for="id in bench" :key="id">
            <UBadge :label="labelOf(id)" color="neutral" variant="subtle" />
          </li>
        </ul>
      </section>
    </div>

    <section class="space-y-2">
      <h2 class="text-lg font-semibold">{{ t('tools.team.timeline') }}</h2>
      <p v-if="!modelValue.events.length" class="text-sm text-muted">
        {{ t('tools.team.noEvents') }}
      </p>
      <ul v-else class="space-y-1" data-testid="event-list">
        <li
          v-for="e in modelValue.events"
          :key="e.id"
          class="flex items-center gap-2 rounded-lg border border-default py-1 pl-3 pr-1"
        >
          <span class="w-10 shrink-0 font-mono text-sm text-muted">{{ e.minute }}'</span>
          <span class="flex-1">{{ describe(e) }}</span>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            class="size-11 justify-center"
            :aria-label="`${t('tools.team.removeEvent')}: ${describe(e)}`"
            @click="update({ events: removeEvent(modelValue.events, e.id) })"
          />
        </li>
      </ul>
    </section>
  </div>
</template>
