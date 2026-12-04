<script setup lang="ts">
import type { MatchData, Player } from '~/types/tools'
import { playerPositions } from '~/types/tools'
import { MAX_STARTERS, sortPlayers, toggleCallup, toggleStarter } from '~/utils/team'

const props = defineProps<{ modelValue: MatchData; players: Player[] }>()
const emit = defineEmits<{ 'update:modelValue': [MatchData] }>()
const { t } = useI18n()

const sorted = computed(() => sortPlayers(props.players))
const groups = computed(() =>
  playerPositions
    .map((pos) => ({ pos, items: sorted.value.filter((p) => p.position === pos) }))
    .filter((g) => g.items.length),
)
const called = (id: string) => props.modelValue.callup.includes(id)
const starter = (id: string) => props.modelValue.starters.includes(id)
const full = computed(() => props.modelValue.starters.length >= MAX_STARTERS)
const bench = computed(() =>
  sorted.value.filter((p) => called(p.id) && !starter(p.id)).map((p) => p.name),
)
const roleOf = (id: string) =>
  !called(id)
    ? t('tools.team.notCalled')
    : starter(id)
      ? t('tools.team.starter')
      : t('tools.team.substitute')
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
    <aside class="lg:order-last">
      <div class="card space-y-3 p-4 md:p-5 lg:sticky lg:top-24">
        <h2 class="text-base font-bold">{{ t('tools.team.callupTitle') }}</h2>
        <p class="font-semibold text-highlighted" data-testid="callup-count" role="status">
          {{
            t('tools.team.callupCount', {
              n: modelValue.callup.length,
              s: modelValue.starters.length,
            })
          }}
        </p>
        <div class="h-2 overflow-hidden rounded-full bg-elevated" aria-hidden="true">
          <div
            class="h-full rounded-full bg-primary"
            :style="{ width: `${(modelValue.starters.length / MAX_STARTERS) * 100}%` }"
          />
        </div>
        <p v-if="full" class="rounded-xl bg-warning/10 p-3 text-sm font-medium text-warning">
          {{ t('tools.team.startersFull') }}
        </p>
        <p v-if="bench.length" class="text-sm text-muted">
          {{ t('tools.team.benchList', { names: bench.join(', ') }) }}
        </p>
      </div>
    </aside>
    <div class="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      <section v-for="g in groups" :key="g.pos" class="card overflow-hidden">
        <h3 class="border-b border-default px-4 py-3 text-base font-bold">
          {{ t(`tools.team.positionsPlural.${g.pos}`) }}
        </h3>
        <ul class="divide-y divide-default">
          <li
            v-for="p in g.items"
            :key="p.id"
            class="flex min-h-[72px] items-center gap-3 px-3 py-2"
          >
            <button
              type="button"
              role="checkbox"
              :aria-checked="called(p.id)"
              :aria-label="`${t('tools.team.called')}: ${p.name}`"
              class="grid size-14 flex-none place-items-center rounded-xl border-2 transition-colors"
              :class="
                called(p.id)
                  ? 'border-primary bg-primary text-inverted'
                  : 'border-accented bg-default text-transparent'
              "
              data-testid="callup-toggle"
              @click="emit('update:modelValue', toggleCallup(modelValue, p.id))"
            >
              <UIcon name="i-lucide-check" class="size-7" />
            </button>
            <PlayerDorsal
              :number="p.number"
              :goalkeeper="p.position === 'gk'"
              :dim="!called(p.id)"
            />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-[650] text-highlighted">{{ p.name }}</span>
              <span
                class="block text-[13px]"
                :class="starter(p.id) ? 'font-semibold text-primary' : 'text-muted'"
              >
                {{ roleOf(p.id) }}
              </span>
            </span>
            <button
              type="button"
              :aria-pressed="starter(p.id)"
              :aria-label="`${t('tools.team.starter')}: ${p.name}`"
              :disabled="!called(p.id) || (!starter(p.id) && full)"
              class="grid size-14 flex-none place-items-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              :class="
                starter(p.id)
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-default bg-default text-muted'
              "
              data-testid="starter-toggle"
              @click="emit('update:modelValue', toggleStarter(modelValue, p.id))"
            >
              <UIcon
                name="i-lucide-star"
                class="size-6"
                :class="starter(p.id) ? 'fill-current' : ''"
              />
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
