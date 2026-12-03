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
const progress = computed(() => {
  const seg = current.value
  return seg ? 100 - (state.value.remainingMs / (seg.seconds * 1000)) * 100 : 0
})
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.timer.title') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.timer.title') }}</h1>

    <div class="flex gap-2" role="group" :aria-label="t('tools.timer.title')">
      <UButton
        v-for="m in ['intervals', 'session'] as const"
        :key="m"
        :label="t(m === 'intervals' ? 'tools.timer.modeIntervals' : 'tools.timer.modeSession')"
        :color="mode === m ? 'primary' : 'neutral'"
        :variant="mode === m ? 'solid' : 'outline'"
        :aria-pressed="mode === m"
        class="min-h-11"
        :data-testid="`mode-${m}`"
        @click="mode = m"
      />
    </div>

    <div v-if="mode === 'intervals'" class="flex flex-wrap gap-3">
      <UFormField :label="t('tools.timer.work')">
        <UInput
          v-model.number="workSeconds"
          type="number"
          min="5"
          max="3600"
          class="w-28"
          data-testid="timer-work"
        />
      </UFormField>
      <UFormField :label="t('tools.timer.rest')">
        <UInput
          v-model.number="restSeconds"
          type="number"
          min="0"
          max="3600"
          class="w-28"
          data-testid="timer-rest"
        />
      </UFormField>
      <UFormField :label="t('tools.timer.rounds')">
        <UInput
          v-model.number="rounds"
          type="number"
          min="1"
          max="50"
          class="w-28"
          data-testid="timer-rounds"
        />
      </UFormField>
    </div>
    <template v-else>
      <EmptyState
        v-if="!sessionOptions.length"
        icon="i-lucide-clipboard-list"
        :title="t('tools.timer.noSessions')"
        :description="t('tools.timer.noSessionsHint')"
      />
      <UFormField v-else :label="t('tools.timer.pickSession')">
        <USelect v-model="sessionId" :items="sessionOptions" class="w-full sm:w-80" />
      </UFormField>
    </template>

    <UCard v-if="segments.length">
      <div class="space-y-3 text-center" aria-live="polite">
        <p class="text-sm text-muted">
          {{ t('tools.timer.segmentCount', { i: state.index + 1, n: segments.length }) }}
          ·
          {{ t('tools.timer.totalTime', { time: formatClock(planSeconds(segments)) }) }}
        </p>
        <p class="text-xl font-semibold" data-testid="timer-label">
          {{ finished ? t('tools.timer.finished') : current?.label }}
        </p>
        <p
          class="font-mono text-7xl font-bold tabular-nums"
          :class="current?.kind === 'rest' ? 'text-warning' : 'text-primary'"
          data-testid="timer-clock"
        >
          {{ formatClock(state.remainingMs / 1000) }}
        </p>
        <UProgress :model-value="progress" aria-hidden="true" />
        <p class="text-sm text-muted">
          {{ upcoming ? t('tools.timer.next', { label: upcoming.label }) : t('tools.timer.last') }}
        </p>
      </div>
    </UCard>

    <div class="flex flex-wrap items-center gap-3">
      <UButton
        size="xl"
        :icon="state.status === 'running' ? 'i-lucide-pause' : 'i-lucide-play'"
        :disabled="!canStart"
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
        data-testid="timer-reset"
        @click="reset"
      >
        {{ t('tools.timer.reset') }}
      </UButton>
      <USwitch v-model="sound" :label="t('tools.timer.sound')" />
      <USwitch v-model="vibrate" :label="t('tools.timer.vibrate')" />
    </div>
  </section>
</template>
