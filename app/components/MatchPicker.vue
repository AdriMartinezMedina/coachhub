<script setup lang="ts">
import type { MatchEventType, Player } from '~/types/tools'

/** Segundo toque del registro: minuto + jugador (o texto, si es una nota). */
defineProps<{
  type: MatchEventType
  question: string
  ids: string[]
  playerOf: (id: string) => Player | undefined
  /** En la hoja inferior la pregunta ya va en su título. */
  hideQuestion?: boolean
}>()
const emit = defineEmits<{ pick: [string]; note: []; close: [] }>()
const minute = defineModel<number>('minute', { required: true })
const text = defineModel<string>('text', { required: true })
const { t } = useI18n()
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-2">
      <p v-if="!hideQuestion" class="min-w-0 flex-1 text-lg font-bold text-highlighted">
        {{ question }}
      </p>
      <span v-else class="flex-1 text-sm font-semibold text-muted">{{
        t('tools.team.minute')
      }}</span>
      <div class="flex items-center gap-1 rounded-xl bg-elevated p-1">
        <button
          type="button"
          class="grid size-10 place-items-center rounded-lg hover:bg-default"
          :aria-label="t('tools.team.minuteDown')"
          @click="minute = Math.max(0, minute - 1)"
        >
          <UIcon name="i-lucide-minus" class="size-5" />
        </button>
        <span
          class="w-12 text-center font-mono text-lg font-bold tabular-nums"
          :aria-label="`${t('tools.team.minute')} ${minute}`"
        >
          {{ minute }}′
        </span>
        <button
          type="button"
          class="grid size-10 place-items-center rounded-lg hover:bg-default"
          :aria-label="t('tools.team.minuteUp')"
          @click="minute = Math.min(200, minute + 1)"
        >
          <UIcon name="i-lucide-plus" class="size-5" />
        </button>
      </div>
      <UButton
        v-if="!hideQuestion"
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        class="size-11 justify-center"
        :aria-label="t('tools.team.close')"
        @click="emit('close')"
      />
    </div>

    <form v-if="type === 'note'" class="space-y-3" @submit.prevent="text.trim() && emit('note')">
      <UTextarea
        v-model="text"
        :rows="3"
        maxlength="300"
        class="w-full"
        :aria-label="t('tools.team.eventText')"
        data-testid="event-text"
        autofocus
      />
      <UButton
        type="submit"
        icon="i-lucide-plus"
        block
        class="min-h-14"
        :disabled="!text.trim()"
        data-testid="event-add"
      >
        {{ t('tools.team.addEvent') }}
      </UButton>
    </form>
    <p v-else-if="!ids.length" class="text-sm text-muted">—</p>
    <ul v-else class="grid grid-cols-3 gap-2 md:grid-cols-4">
      <li v-for="id in ids" :key="id">
        <button
          type="button"
          class="flex min-h-[72px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-default bg-default p-2 text-center text-sm leading-tight font-semibold text-highlighted hover:border-primary active:bg-primary-soft"
          :data-testid="`event-pick-${id}`"
          @click="emit('pick', id)"
        >
          <PlayerDorsal
            :number="playerOf(id)?.number ?? null"
            :size="32"
            :goalkeeper="playerOf(id)?.position === 'gk'"
          />
          <span class="line-clamp-2">{{
            playerOf(id)?.name ?? t('tools.team.unknownPlayer')
          }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
