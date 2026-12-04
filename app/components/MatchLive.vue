<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { MatchData, MatchEvent, MatchEventType, Player } from '~/types/tools'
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

const pitch = computed(() => playersOnPitch(props.modelValue))
const bench = computed(() => benchPlayers(props.modelValue))
const playerOf = (id: string) => props.players.find((p) => p.id === id)
/** Jugadores elegibles: en el campo (o convocados si aún no hay titulares). */
const outIds = computed(() => (pitch.value.length ? pitch.value : props.modelValue.callup))

function start() {
  update({ status: 'live', clock: startClock(props.modelValue.clock, Date.now()) })
}
const pause = () => update({ clock: pauseClock(props.modelValue.clock, Date.now()) })
function finish() {
  update({ status: 'finished', clock: pauseClock(props.modelValue.clock, Date.now()) })
}
const reopen = () => update({ status: 'live' })

// ---- Registro de eventos en 2 toques: tipo → jugador ----
/** Orden de la rejilla: acciones frecuentes arriba; Roja y Roja al rival separadas. */
const GRID: MatchEventType[] = [
  'goal',
  'concede',
  'sub',
  'note',
  'yellow',
  'red',
  'injury',
  'opponentRed',
]
const ICONS: Partial<Record<MatchEventType, string>> = {
  goal: 'i-lucide-goal',
  concede: 'i-lucide-shield-alert',
  sub: 'i-lucide-arrow-left-right',
  note: 'i-lucide-notebook-pen',
  injury: 'i-lucide-briefcase-medical',
}
const CARD_COLOR: Partial<Record<MatchEventType, string>> = {
  yellow: 'bg-[#facc15]',
  red: 'bg-[#dc2626]',
  opponentRed: 'bg-[#dc2626]',
}

const isDesktop = useMediaQuery('(min-width: 64rem)')
const type = ref<MatchEventType | null>(null)
const subOut = ref<string | null>(null)
const minute = ref(0)
const text = ref('')
const pickerOpen = computed({
  get: () => !!type.value && !isDesktop.value,
  set: (v: boolean) => {
    if (!v) cancelPick()
  },
})

const question = computed(() => {
  if (!type.value) return ''
  if (type.value === 'sub')
    return subOut.value
      ? t('tools.team.who.subIn', { name: nameOf(subOut.value) })
      : t('tools.team.who.subOut')
  if (type.value === 'note') return t('tools.team.noteHint')
  return t(
    `tools.team.who.${type.value === 'goal' ? 'goal' : type.value === 'injury' ? 'injury' : 'red'}`,
  )
})
const choices = computed(() => (type.value === 'sub' && subOut.value ? bench.value : outIds.value))

function cancelPick() {
  type.value = null
  subOut.value = null
  text.value = ''
}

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

/** Aviso con «Deshacer» durante 5 s. */
const toast = ref<{ id: string; text: string } | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(toastTimer))

async function log(eventType: MatchEventType, playerId?: string, playerInId?: string) {
  const event: MatchEvent = {
    id: crypto.randomUUID(),
    minute: Math.min(Math.max(minute.value, 0), 200),
    type: eventType,
    playerId,
    playerInId,
    text: text.value.trim(),
  }
  update({ events: addEvent(props.modelValue.events, event) })
  cancelPick()
  clearTimeout(toastTimer)
  toast.value = { id: event.id, text: `${describe(event)} · ${event.minute}′` }
  toastTimer = setTimeout(() => (toast.value = null), 5000)
  await suggest(eventType)
}
function undoLast() {
  if (!toast.value) return
  update({ events: removeEvent(props.modelValue.events, toast.value.id) })
  toast.value = null
  suggestionFor.value = null
}

function chooseType(et: MatchEventType) {
  minute.value = currentMinute.value
  if (!eventNeedsPlayer(et) && et !== 'note') {
    void log(et)
    return
  }
  subOut.value = null
  text.value = ''
  type.value = type.value === et ? null : et
}
function pick(id: string) {
  if (!type.value) return
  if (type.value === 'sub' && !subOut.value) {
    subOut.value = id
    return
  }
  if (type.value === 'sub') void log('sub', subOut.value!, id)
  else void log(type.value, id)
}

function describe(e: MatchData['events'][number]): string {
  const label = t(`tools.team.eventTypes.${e.type}`)
  if (e.type === 'sub')
    return `${label}: ${t('tools.team.subLine', { out: nameOf(e.playerId), in: nameOf(e.playerInId) })}`
  const who = e.playerId ? ` · ${nameOf(e.playerId)}` : ''
  return `${label}${who}${e.text ? ` — ${e.text}` : ''}`
}
const timeline = computed(() => [...props.modelValue.events].reverse())
const clockState = computed(() =>
  props.modelValue.status === 'finished'
    ? 'final'
    : running.value
      ? 'live'
      : live.value
        ? 'paused'
        : 'scheduled',
)
</script>

<template>
  <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
    <div class="min-w-0 space-y-4">
      <!-- Marcador -->
      <div class="rounded-3xl bg-inverted p-5 text-inverted md:p-6">
        <div class="flex items-center justify-between gap-2">
          <span
            v-if="clockState === 'live'"
            class="eyebrow inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bib)] px-2.5 py-1 text-[var(--color-on-bib)]"
          >
            <span class="size-1.5 animate-pulse rounded-full bg-current" />
            {{ t('tools.team.liveBadge') }}
          </span>
          <span
            v-else-if="clockState === 'paused'"
            class="eyebrow rounded-full bg-warning px-2.5 py-1 text-inverted"
          >
            {{ t('tools.team.pausedBadge') }}
          </span>
          <span
            v-else-if="clockState === 'final'"
            class="eyebrow rounded-full bg-white/15 px-2.5 py-1"
          >
            {{ t('tools.team.finalBadge') }}
          </span>
          <span v-else class="eyebrow rounded-full bg-white/15 px-2.5 py-1">
            {{ t('tools.team.matchStatus.scheduled') }}
          </span>
          <p
            class="font-mono text-[22px] font-bold tabular-nums md:text-[28px]"
            data-testid="match-clock"
            role="timer"
          >
            {{ formatClock(seconds) }}
          </p>
        </div>
        <div class="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <p class="truncate text-sm font-semibold opacity-80 md:text-base">
            {{ t('tools.team.us') }}
          </p>
          <p
            class="font-mono text-5xl font-bold tracking-tight tabular-nums md:text-6xl"
            data-testid="match-score"
          >
            {{ result.for }} - {{ result.against }}
          </p>
          <p class="truncate text-right text-sm font-semibold opacity-80 md:text-base">
            {{ modelValue.rival }}
          </p>
        </div>
      </div>

      <!-- Controles del reloj -->
      <div class="grid grid-cols-2 gap-2">
        <UButton
          v-if="modelValue.status === 'scheduled' || (live && !running)"
          icon="i-lucide-play"
          class="min-h-14 justify-center text-base"
          :class="modelValue.status === 'scheduled' ? 'col-span-2' : ''"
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
          variant="outline"
          class="min-h-14 justify-center text-base"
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
          class="min-h-14 justify-center text-base"
          data-testid="match-finish"
          @click="finish"
        >
          {{ t('tools.team.finishMatch') }}
        </UButton>
        <UButton
          v-if="modelValue.status === 'finished'"
          icon="i-lucide-rotate-ccw"
          color="neutral"
          variant="outline"
          class="col-span-2 min-h-14 justify-center"
          @click="reopen"
        >
          {{ t('tools.team.reopenMatch') }}
        </UButton>
      </div>

      <!-- Sugerencia de guía -->
      <div
        v-if="suggestionFor && suggestions.length"
        class="rounded-2xl border border-warning/30 bg-warning/10 p-4"
        data-testid="match-suggestion"
      >
        <div class="flex items-start gap-3">
          <UIcon name="i-lucide-life-buoy" class="mt-0.5 size-5 flex-none text-warning" />
          <div class="min-w-0 flex-1">
            <p class="font-bold text-highlighted">{{ t('tools.team.suggestionTitle') }}</p>
            <ul class="mt-2 flex flex-wrap gap-2">
              <li v-for="s in suggestions" :key="s.path">
                <NuxtLink
                  :to="contentPathToRoute(s.path)"
                  class="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-default px-3 text-sm font-semibold text-highlighted ring-1 ring-default hover:ring-primary"
                >
                  <UIcon name="i-lucide-siren" class="size-4 text-warning" />
                  {{ s.title }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            class="size-11 justify-center"
            :aria-label="t('tools.team.dismiss')"
            @click="suggestionFor = null"
          />
        </div>
      </div>

      <!-- Rejilla de eventos -->
      <section class="card space-y-3 p-4 md:p-5" aria-labelledby="log-title">
        <div>
          <h2 id="log-title" class="text-base font-bold">{{ t('tools.team.logEvent') }}</h2>
          <p class="text-sm text-muted">{{ t('tools.team.logHint', { m: currentMinute }) }}</p>
        </div>
        <div class="grid grid-cols-4 gap-2" role="group" :aria-label="t('tools.team.logEvent')">
          <button
            v-for="et in GRID"
            :key="et"
            type="button"
            class="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1 text-center text-[13px] leading-tight font-semibold transition-colors md:min-h-[84px] md:text-[15px]"
            :class="
              type === et
                ? 'border-2 border-primary bg-primary-soft text-primary'
                : 'border-default bg-default text-highlighted hover:border-accented'
            "
            :aria-pressed="type === et"
            :data-testid="`event-type-${et}`"
            @click="chooseType(et)"
          >
            <span
              v-if="CARD_COLOR[et]"
              class="relative h-6 w-[18px] -rotate-12 rounded-[3px] shadow-sm"
              :class="CARD_COLOR[et]"
              aria-hidden="true"
            >
              <UIcon
                v-if="et === 'opponentRed'"
                name="i-lucide-shield"
                class="absolute -right-2.5 -bottom-1.5 size-4 rotate-12 rounded-full bg-default text-toned"
              />
            </span>
            <UIcon v-else :name="ICONS[et]!" class="size-6" />
            {{ t(`tools.team.eventTypes.${et}`) }}
          </button>
        </div>

        <!-- Selector en línea (lg) -->
        <div v-if="type && isDesktop" class="rounded-2xl border-2 border-primary p-4">
          <MatchPicker
            v-model:minute="minute"
            v-model:text="text"
            :type="type"
            :question="question"
            :ids="choices"
            :player-of="playerOf"
            @pick="pick"
            @note="log('note')"
            @close="cancelPick"
          />
        </div>
      </section>
    </div>

    <div class="space-y-4">
      <section class="card overflow-hidden" aria-labelledby="timeline-title">
        <header class="flex items-center justify-between border-b border-default px-4 py-3">
          <h2 id="timeline-title" class="text-base font-bold">{{ t('tools.team.timeline') }}</h2>
          <span class="text-sm text-muted">{{
            t('tools.team.eventsN', modelValue.events.length)
          }}</span>
        </header>
        <p v-if="!modelValue.events.length" class="p-4 text-sm text-muted">
          {{ t('tools.team.noEvents') }}
        </p>
        <ul v-else class="divide-y divide-default" data-testid="event-list">
          <li
            v-for="e in timeline"
            :key="e.id"
            class="flex min-h-[60px] items-center gap-3 py-1 pr-1 pl-4"
          >
            <span class="w-9 flex-none font-mono text-sm font-bold text-muted"
              >{{ e.minute }}′</span
            >
            <span
              v-if="CARD_COLOR[e.type]"
              class="h-5 w-3.5 flex-none -rotate-12 rounded-[2px]"
              :class="CARD_COLOR[e.type]"
              aria-hidden="true"
            />
            <UIcon v-else :name="ICONS[e.type]!" class="size-5 flex-none text-primary" />
            <span class="min-w-0 flex-1 text-sm leading-snug text-highlighted">{{
              describe(e)
            }}</span>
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

      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
        <section class="card p-4">
          <h2 class="mb-2 text-sm font-bold">{{ t('tools.team.onPitch') }} · {{ pitch.length }}</h2>
          <p v-if="!pitch.length" class="text-sm text-muted">—</p>
          <ul v-else class="flex flex-wrap gap-1.5" data-testid="on-pitch">
            <li
              v-for="id in pitch"
              :key="id"
              class="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary-soft py-1 pr-3 pl-1 text-sm font-semibold text-primary"
            >
              <PlayerDorsal
                :number="playerOf(id)?.number ?? null"
                :size="32"
                :goalkeeper="playerOf(id)?.position === 'gk'"
              />
              {{ nameOf(id) }}
            </li>
          </ul>
        </section>
        <section class="card p-4">
          <h2 class="mb-2 text-sm font-bold">{{ t('tools.team.bench') }} · {{ bench.length }}</h2>
          <p v-if="!bench.length" class="text-sm text-muted">—</p>
          <ul v-else class="flex flex-wrap gap-1.5">
            <li
              v-for="id in bench"
              :key="id"
              class="inline-flex min-h-10 items-center gap-2 rounded-full bg-elevated py-1 pr-3 pl-1 text-sm font-semibold text-toned"
            >
              <PlayerDorsal :number="playerOf(id)?.number ?? null" :size="32" />
              {{ nameOf(id) }}
            </li>
          </ul>
        </section>
      </div>
    </div>

    <!-- Selector en hoja inferior (móvil y tablet) -->
    <UDrawer
      v-model:open="pickerOpen"
      :title="question"
      :description="type ? t(`tools.team.eventTypes.${type}`) : ''"
    >
      <template #body>
        <MatchPicker
          v-if="type"
          v-model:minute="minute"
          v-model:text="text"
          :type="type"
          :question="question"
          :ids="choices"
          :player-of="playerOf"
          hide-question
          @pick="pick"
          @note="log('note')"
          @close="cancelPick"
        />
      </template>
    </UDrawer>

    <!-- Confirmación con deshacer -->
    <div
      v-if="toast"
      class="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex min-h-14 max-w-md items-center gap-3 rounded-2xl bg-inverted py-2 pr-2 pl-4 text-inverted shadow-raised lg:bottom-6"
      role="status"
    >
      <UIcon name="i-lucide-check-circle-2" class="size-5 flex-none text-[var(--color-bib)]" />
      <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ toast.text }}</span>
      <button
        type="button"
        class="min-h-11 rounded-xl px-3 text-sm font-bold text-[var(--color-bib)] hover:bg-white/10"
        @click="undoLast"
      >
        {{ t('tools.team.undo') }}
      </button>
    </div>
  </div>
</template>
