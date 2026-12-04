<script setup lang="ts">
import { usePlatformFeedback } from '~/composables/platform/usePlatformFeedback'
import { usePlatformNotifications } from '~/composables/platform/usePlatformNotifications'
import { useToolDocsStore } from '~/stores/toolDocs'
import type { TimerEvent } from '~/utils/timer'
import {
  buildIntervalPlan,
  buildSessionPlan,
  formatClock,
  initialTimerState,
  pauseTimer,
  planSeconds,
  startTimer,
  tickTimer,
} from '~/utils/timer'

const { t } = useI18n()
const route = useRoute()
const store = useToolDocsStore()
const feedback = usePlatformFeedback()
const notifications = usePlatformNotifications()
useSeoMeta({ title: () => `${t('tools.timer.title')} · ${t('app.name')}` })

const mode = ref<'intervals' | 'session'>(route.query.sesion ? 'session' : 'intervals')
const workSeconds = ref(60)
const restSeconds = ref(15)
const rounds = ref(5)
const sessionId = ref(typeof route.query.sesion === 'string' ? route.query.sesion : '')
const sound = ref(true)
const vibrate = ref(true)

const sessionOptions = computed(() => store.sessions.map((s) => ({ label: s.name, value: s.id })))

const segments = computed(() => {
  if (mode.value === 'session') {
    const doc = store.get(sessionId.value)
    return doc?.kind === 'session' ? buildSessionPlan(doc.data.blocks) : []
  }
  return buildIntervalPlan({
    workSeconds: workSeconds.value,
    restSeconds: restSeconds.value,
    rounds: rounds.value,
    workLabel: t('tools.timer.workLabel'),
    restLabel: t('tools.timer.restLabel'),
  })
})

const state = ref(initialTimerState(segments.value))
let interval: ReturnType<typeof setInterval> | undefined
let last = 0

function stop() {
  void notifications.cancel()
  clearInterval(interval)
  interval = undefined
}

const FEEDBACK: Record<TimerEvent, 'tick' | 'segment' | 'finish'> = {
  warning: 'tick',
  'segment-start': 'segment',
  finished: 'finish',
}

function step() {
  const now = performance.now()
  const result = tickTimer(segments.value, state.value, now - last)
  last = now
  state.value = result.state
  for (const event of result.events) {
    feedback.notify(FEEDBACK[event], { sound: sound.value, vibrate: vibrate.value })
  }
  if (result.state.status !== 'running') stop()
}

function toggle() {
  if (state.value.status === 'running') {
    state.value = pauseTimer(state.value)
    stop()
    return
  }
  last = performance.now()
  state.value = startTimer(state.value)
  const later = segments.value.slice(state.value.index + 1).reduce((n, s) => n + s.seconds, 0)
  void notifications.scheduleIn(
    state.value.remainingMs / 1000 + later,
    t('app.name'),
    t('tools.timer.finished'),
  )
  interval = setInterval(step, 200)
}

function reset() {
  stop()
  state.value = initialTimerState(segments.value)
}

watch(segments, reset)
onBeforeUnmount(stop)

const current = computed(() => segments.value[state.value.index])
const upcoming = computed(() => segments.value[state.value.index + 1])
const finished = computed(() => state.value.status === 'finished' && segments.value.length > 0)
const canStart = computed(() => segments.value.length > 0 && !finished.value)
const startLabel = computed(() =>
  state.value.status === 'running'
    ? t('tools.timer.pause')
    : state.value.status === 'paused'
      ? t('tools.timer.resume')
      : t('tools.timer.start'),
)
const running = computed(() => state.value.status === 'running')
const isRest = computed(() => current.value?.kind === 'rest')
const modes = computed(() => [
  { label: t('tools.timer.modeIntervals'), value: 'intervals' as const, icon: 'i-lucide-repeat' },
  { label: t('tools.timer.modeSession'), value: 'session' as const, icon: 'i-lucide-list-checks' },
])
const progress = computed(() => {
  const seg = current.value
  return seg ? 100 - (state.value.remainingMs / (seg.seconds * 1000)) * 100 : 0
})
</script>

<template>
  <section>
    <PageHeader
      :title="t('tools.timer.title')"
      :description="t('tools.hub.timerDesc')"
      icon="i-lucide-timer"
      area="prepare"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.timer.title') },
      ]"
    />

    <SegmentedControl
      v-model="mode"
      :items="modes"
      :label="t('tools.timer.modeLabel')"
      testid="mode"
      class="mb-5 w-full sm:w-96"
    />

    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div class="space-y-4">
        <div
          v-if="segments.length"
          class="card rounded-3xl p-5 text-center md:p-8"
          aria-live="polite"
        >
          <div class="flex flex-wrap items-center justify-center gap-2">
            <span
              class="eyebrow rounded-full px-3 py-1.5"
              :class="
                finished
                  ? 'bg-primary-soft text-primary'
                  : isRest
                    ? 'bg-warning/15 text-warning'
                    : 'bg-primary-soft text-primary'
              "
              data-testid="timer-label"
            >
              {{ finished ? t('tools.timer.finished') : current?.label }}
            </span>
            <span
              v-if="running"
              class="eyebrow inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bib)] px-3 py-1.5 text-[var(--color-on-bib)]"
            >
              <span class="size-2 animate-pulse rounded-full bg-current" />
              {{ t('tools.timer.running') }}
            </span>
          </div>
          <p class="mt-3 text-sm font-semibold text-muted">
            {{ t('tools.timer.segmentCount', { i: state.index + 1, n: segments.length }) }}
          </p>
          <p
            class="my-2 font-mono text-[96px] leading-none font-bold tracking-tight tabular-nums md:text-[150px] xl:text-[176px]"
            :class="isRest && !finished ? 'text-warning' : 'text-highlighted'"
            data-testid="timer-clock"
          >
            {{ formatClock(state.remainingMs / 1000) }}
          </p>
          <div
            class="mx-auto h-3 max-w-xl overflow-hidden rounded-full bg-elevated"
            aria-hidden="true"
          >
            <div
              class="h-full rounded-full transition-[width] duration-200"
              :class="isRest ? 'bg-warning' : 'bg-primary'"
              :style="{ width: `${progress}%` }"
            />
          </div>
          <p class="mt-3 flex flex-wrap justify-center gap-x-4 text-sm text-muted">
            <span>{{
              upcoming ? t('tools.timer.next', { label: upcoming.label }) : t('tools.timer.last')
            }}</span>
            <span>{{
              t('tools.timer.totalTime', { time: formatClock(planSeconds(segments)) })
            }}</span>
          </p>
        </div>
        <EmptyState
          v-else-if="mode === 'session'"
          icon="i-lucide-list-checks"
          :title="t('tools.timer.noSessions')"
          :description="t('tools.timer.noSessionsHint')"
        >
          <UButton to="/herramientas/sesiones" icon="i-lucide-plus">{{
            t('nav.sessions')
          }}</UButton>
        </EmptyState>

        <div
          class="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 -mx-1 flex gap-2 rounded-2xl bg-muted/90 p-1 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
        >
          <UButton
            size="xl"
            :icon="running ? 'i-lucide-pause' : 'i-lucide-play'"
            :disabled="!canStart"
            class="min-h-16 flex-1 justify-center text-lg"
            data-testid="timer-toggle"
            @click="toggle"
          >
            {{ startLabel }}
          </UButton>
          <UButton
            size="xl"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="outline"
            :disabled="!segments.length"
            class="min-h-16 justify-center bg-default"
            data-testid="timer-reset"
            @click="reset"
          >
            {{ t('tools.timer.reset') }}
          </UButton>
        </div>
      </div>

      <div class="space-y-4">
        <div class="card p-5">
          <h2 class="mb-2 text-base font-bold">
            {{ mode === 'intervals' ? t('tools.timer.intervals') : t('tools.timer.pickSession') }}
          </h2>
          <div v-if="mode === 'intervals'" class="divide-y divide-default">
            <NumberStepper
              v-model="workSeconds"
              :label="t('tools.timer.work')"
              :unit="t('tools.timer.seconds')"
              :min="5"
              :max="3600"
              :step="5"
              testid="timer-work"
              class="py-2"
            />
            <NumberStepper
              v-model="restSeconds"
              :label="t('tools.timer.rest')"
              :unit="t('tools.timer.seconds')"
              :min="0"
              :max="3600"
              :step="5"
              testid="timer-rest"
              class="py-2"
            />
            <NumberStepper
              v-model="rounds"
              :label="t('tools.timer.rounds')"
              :min="1"
              :max="50"
              testid="timer-rounds"
              class="py-2"
            />
          </div>
          <template v-else>
            <USelect
              v-if="sessionOptions.length"
              v-model="sessionId"
              :items="sessionOptions"
              :aria-label="t('tools.timer.pickSession')"
              :placeholder="t('tools.timer.pickSession')"
              class="w-full"
            />
            <p v-else class="text-sm text-muted">{{ t('tools.timer.noSessionsHint') }}</p>
          </template>
        </div>
        <div class="card p-5">
          <h2 class="mb-1 text-base font-bold">{{ t('tools.timer.alerts') }}</h2>
          <div class="divide-y divide-default">
            <USwitch
              v-model="sound"
              size="xl"
              :label="t('tools.timer.sound')"
              class="flex min-h-14 flex-row-reverse items-center justify-between"
            />
            <USwitch
              v-model="vibrate"
              size="xl"
              :label="t('tools.timer.vibrate')"
              class="flex min-h-14 flex-row-reverse items-center justify-between"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
