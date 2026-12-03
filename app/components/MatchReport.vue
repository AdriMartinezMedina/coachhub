<script setup lang="ts">
import { usePlatformFiles } from '~/composables/platform/usePlatformFiles'
import type { MatchData, Player } from '~/types/tools'
import { buildReport } from '~/utils/team'

const props = defineProps<{ modelValue: MatchData; players: Player[] }>()
const emit = defineEmits<{ 'update:modelValue': [MatchData] }>()
const { t } = useI18n()
const files = usePlatformFiles()

const report = computed(() => buildReport(props.modelValue))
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
  <article class="space-y-4" data-testid="match-report">
    <header class="flex flex-wrap items-center gap-3">
      <h2 class="text-xl font-semibold">{{ t('tools.team.reportTitle') }}</h2>
      <UBadge
        :label="t(`tools.team.result.${report.result}`)"
        :color="
          report.result === 'win' ? 'success' : report.result === 'loss' ? 'error' : 'neutral'
        "
        data-testid="report-result"
      />
    </header>
    <p class="text-3xl font-bold" data-testid="report-score">{{ header }}</p>
    <p class="text-sm text-muted">
      {{ modelValue.date }} · {{ t(`tools.team.homeAway.${modelValue.home ? 'home' : 'away'}`) }}
    </p>

    <dl class="grid gap-4 sm:grid-cols-2">
      <div>
        <dt class="font-semibold">{{ t('tools.team.scorers') }}</dt>
        <dd>
          <ul v-if="report.scorers.length">
            <li v-for="(s, i) in report.scorers" :key="i">
              {{ s.minute }}' {{ nameOf(s.playerId) }}
            </li>
          </ul>
          <span v-else class="text-muted">{{ t('tools.team.none') }}</span>
        </dd>
      </div>
      <div>
        <dt class="font-semibold">{{ t('tools.team.cards') }}</dt>
        <dd>
          <ul v-if="report.cards.length">
            <li v-for="(c, i) in report.cards" :key="i">
              {{ c.minute }}' {{ t(`tools.team.eventTypes.${c.type}`) }} · {{ nameOf(c.playerId) }}
            </li>
          </ul>
          <span v-else class="text-muted">{{ t('tools.team.none') }}</span>
        </dd>
      </div>
      <div>
        <dt class="font-semibold">{{ t('tools.team.subs') }}</dt>
        <dd>
          <ul v-if="report.substitutions.length">
            <li v-for="e in report.substitutions" :key="e.id">
              {{ e.minute }}'
              {{ t('tools.team.subLine', { out: nameOf(e.playerId), in: nameOf(e.playerInId) }) }}
            </li>
          </ul>
          <span v-else class="text-muted">{{ t('tools.team.none') }}</span>
        </dd>
      </div>
      <div>
        <dt class="font-semibold">{{ t('tools.team.injuries') }}</dt>
        <dd>
          <ul v-if="report.injuries.length">
            <li v-for="e in report.injuries" :key="e.id">
              {{ e.minute }}' {{ nameOf(e.playerId) }}
            </li>
          </ul>
          <span v-else class="text-muted">{{ t('tools.team.none') }}</span>
        </dd>
      </div>
    </dl>

    <section v-if="report.notes.length">
      <h3 class="font-semibold">{{ t('tools.team.keyNotes') }}</h3>
      <ul>
        <li v-for="e in report.notes" :key="e.id">{{ e.minute }}' {{ e.text }}</li>
      </ul>
    </section>

    <UFormField :label="t('tools.team.reportNotes')" class="print:hidden">
      <UTextarea
        :model-value="modelValue.report"
        :rows="5"
        maxlength="2000"
        :placeholder="t('tools.team.reportNotesHint')"
        class="w-full"
        data-testid="report-notes"
        @update:model-value="(v: string) => emit('update:modelValue', { ...modelValue, report: v })"
      />
    </UFormField>
    <p v-if="modelValue.report" class="hidden whitespace-pre-wrap print:block">
      {{ modelValue.report }}
    </p>

    <div class="flex flex-wrap gap-2 print:hidden">
      <UButton icon="i-lucide-printer" data-testid="report-print" @click="files.print()">
        {{ t('tools.team.print') }}
      </UButton>
      <UButton icon="i-lucide-share-2" color="neutral" variant="soft" @click="share">
        {{ t('tools.team.share') }}
      </UButton>
    </div>
    <p v-if="shareNote" class="text-sm text-muted" role="status">{{ t('tools.team.shareNote') }}</p>
  </article>
</template>
