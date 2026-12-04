<script setup lang="ts">
import { usePlatformFiles } from '~/composables/platform/usePlatformFiles'
import type { MatchData, Player } from '~/types/tools'
import { buildReport } from '~/utils/team'

const props = defineProps<{ modelValue: MatchData; players: Player[] }>()
const emit = defineEmits<{ 'update:modelValue': [MatchData] }>()
const { t } = useI18n()
const files = usePlatformFiles()

const report = computed(() => buildReport(props.modelValue))
const RESULT_CLS = {
  win: 'bg-primary-soft text-primary',
  draw: 'bg-elevated text-toned',
  loss: 'bg-error/10 text-error',
} as const
const reopen = () => emit('update:modelValue', { ...props.modelValue, status: 'live' })
const shareNote = ref(false)

const nameOf = (id: string | undefined) =>
  props.players.find((p) => p.id === id)?.name ?? t('tools.team.nobody')

const header = computed(() =>
  t('tools.team.shareScore', {
    team: t('app.name'),
    gf: report.value.score.for,
    ga: report.value.score.against,
    rival: props.modelValue.rival,
  }),
)

async function share() {
  const r = report.value
  const lines = [
    `${header.value} (${t(`tools.team.result.${r.result}`)})`,
    ...r.scorers.map((s) =>
      t('tools.team.shareLine', {
        min: s.minute,
        type: t('tools.team.eventTypes.goal'),
        player: nameOf(s.playerId),
      }),
    ),
    ...r.cards.map((c) =>
      t('tools.team.shareLine', {
        min: c.minute,
        type: t(`tools.team.eventTypes.${c.type}`),
        player: nameOf(c.playerId),
      }),
    ),
    props.modelValue.report,
  ].filter(Boolean)
  shareNote.value = !(await files.shareText(props.modelValue.rival, lines.join('\n')))
}
</script>

<template>
  <article class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]" data-testid="match-report">
    <div class="min-w-0 space-y-4">
      <div
        class="rounded-3xl bg-inverted p-5 text-inverted md:p-6 print:border print:bg-white print:text-black"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="eyebrow rounded-full bg-white/15 px-2.5 py-1">{{
            t('tools.team.finalBadge')
          }}</span>
          <span
            class="rounded-full px-3 py-1 text-sm font-bold"
            :class="RESULT_CLS[report.result]"
            data-testid="report-result"
            >{{ t(`tools.team.result.${report.result}`) }}</span
          >
        </div>
        <p
          class="mt-3 text-center font-mono text-3xl font-bold tracking-tight md:text-4xl"
          data-testid="report-score"
        >
          {{ header }}
        </p>
        <p class="mt-1 text-center text-sm opacity-75">
          {{ modelValue.date }} ·
          {{ t(`tools.team.homeAway.${modelValue.home ? 'home' : 'away'}`) }}
        </p>
      </div>

      <h2 class="text-lg font-bold">{{ t('tools.team.reportTitle') }}</h2>
      <div class="grid gap-3 md:grid-cols-2">
        <section class="card p-4">
          <h3 class="mb-2 flex items-center gap-2 text-sm font-bold">
            <UIcon name="i-lucide-goal" class="size-4 text-primary" />{{ t('tools.team.scorers') }}
          </h3>
          <ul v-if="report.scorers.length" class="space-y-1 text-sm">
            <li v-for="(s, i) in report.scorers" :key="i">
              <span class="mr-2 font-mono font-bold text-muted">{{ s.minute }}′</span
              >{{ nameOf(s.playerId) }}
            </li>
          </ul>
          <p v-else class="text-sm text-muted">{{ t('tools.team.none') }}</p>
        </section>
        <section class="card p-4">
          <h3 class="mb-2 flex items-center gap-2 text-sm font-bold">
            <span class="h-4 w-3 -rotate-12 rounded-[2px] bg-[#facc15]" aria-hidden="true" />{{
              t('tools.team.cards')
            }}
          </h3>
          <ul v-if="report.cards.length" class="space-y-1 text-sm">
            <li v-for="(c, i) in report.cards" :key="i">
              <span class="mr-2 font-mono font-bold text-muted">{{ c.minute }}′</span
              >{{ t(`tools.team.eventTypes.${c.type}`) }} · {{ nameOf(c.playerId) }}
            </li>
          </ul>
          <p v-else class="text-sm text-muted">{{ t('tools.team.none') }}</p>
        </section>
        <section class="card p-4">
          <h3 class="mb-2 flex items-center gap-2 text-sm font-bold">
            <UIcon name="i-lucide-arrow-left-right" class="size-4 text-primary" />{{
              t('tools.team.subs')
            }}
          </h3>
          <ul v-if="report.substitutions.length" class="space-y-1 text-sm">
            <li v-for="e in report.substitutions" :key="e.id">
              <span class="mr-2 font-mono font-bold text-muted">{{ e.minute }}′</span
              >{{ t('tools.team.subLine', { out: nameOf(e.playerId), in: nameOf(e.playerInId) }) }}
            </li>
          </ul>
          <p v-else class="text-sm text-muted">{{ t('tools.team.none') }}</p>
        </section>
        <section class="card p-4">
          <h3 class="mb-2 flex items-center gap-2 text-sm font-bold">
            <UIcon name="i-lucide-briefcase-medical" class="size-4 text-primary" />{{
              t('tools.team.injuries')
            }}
          </h3>
          <ul v-if="report.injuries.length" class="space-y-1 text-sm">
            <li v-for="e in report.injuries" :key="e.id">
              <span class="mr-2 font-mono font-bold text-muted">{{ e.minute }}′</span
              >{{ nameOf(e.playerId) }}
            </li>
          </ul>
          <p v-else class="text-sm text-muted">{{ t('tools.team.none') }}</p>
        </section>
        <section v-if="report.notes.length" class="card p-4 md:col-span-2">
          <h3 class="mb-2 flex items-center gap-2 text-sm font-bold">
            <UIcon name="i-lucide-notebook-pen" class="size-4 text-primary" />{{
              t('tools.team.keyNotes')
            }}
          </h3>
          <ul class="space-y-1 text-sm">
            <li v-for="e in report.notes" :key="e.id">
              <span class="mr-2 font-mono font-bold text-muted">{{ e.minute }}′</span>{{ e.text }}
            </li>
          </ul>
        </section>
      </div>

      <div class="card p-4 md:p-5 print:hidden">
        <UFormField :label="t('tools.team.reportNotes')">
          <UTextarea
            :model-value="modelValue.report"
            :rows="5"
            maxlength="2000"
            :placeholder="t('tools.team.reportNotesHint')"
            class="w-full"
            data-testid="report-notes"
            @update:model-value="
              (v: string) => emit('update:modelValue', { ...modelValue, report: v })
            "
          />
        </UFormField>
      </div>
      <p v-if="modelValue.report" class="hidden whitespace-pre-wrap print:block">
        {{ modelValue.report }}
      </p>
    </div>

    <aside class="print:hidden">
      <div class="space-y-4 lg:sticky lg:top-24">
        <dl class="hidden grid-cols-2 gap-2 lg:grid">
          <div
            v-for="s in [
              { k: 'goalsFor', v: report.score.for },
              { k: 'goalsAgainst', v: report.score.against },
              { k: 'cards', v: report.cards.length },
              { k: 'subs', v: report.substitutions.length },
            ]"
            :key="s.k"
            class="card p-3"
          >
            <dd class="font-mono text-2xl font-bold text-highlighted">{{ s.v }}</dd>
            <dt class="text-xs font-medium text-muted">{{ t(`tools.team.${s.k}`) }}</dt>
          </div>
        </dl>
        <div class="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <UButton icon="i-lucide-share-2" class="min-h-[52px] justify-center" @click="share">
            {{ t('tools.team.share') }}
          </UButton>
          <UButton
            icon="i-lucide-printer"
            color="neutral"
            variant="outline"
            class="min-h-[52px] justify-center"
            data-testid="report-print"
            @click="files.print()"
          >
            {{ t('tools.team.print') }}
          </UButton>
          <UButton
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="ghost"
            class="col-span-2 justify-center lg:col-span-1"
            @click="reopen"
          >
            {{ t('tools.team.reopenMatch') }}
          </UButton>
        </div>
        <p v-if="shareNote" class="text-sm text-muted" role="status">
          {{ t('tools.team.shareNote') }}
        </p>
      </div>
    </aside>
  </article>
</template>
