<script setup lang="ts">
import type { MatchData, Player } from '~/types/tools'
import { MAX_STARTERS, sortPlayers, toggleCallup, toggleStarter } from '~/utils/team'

const props = defineProps<{ modelValue: MatchData; players: Player[] }>()
const emit = defineEmits<{ 'update:modelValue': [MatchData] }>()
const { t } = useI18n()

const sorted = computed(() => sortPlayers(props.players))
</script>

<template>
  <div class="space-y-3">
    <h2 class="text-lg font-semibold">{{ t('tools.team.callupTitle') }}</h2>
    <p class="text-sm text-muted" data-testid="callup-count" aria-live="polite">
      {{
        t('tools.team.callupCount', {
          n: modelValue.callup.length,
          s: modelValue.starters.length,
        })
      }}
    </p>
    <ul class="grid gap-2 sm:grid-cols-2">
      <li
        v-for="p in sorted"
        :key="p.id"
        class="flex items-center gap-3 rounded-lg border border-default p-2 pl-3"
      >
        <span class="min-w-0 flex-1 truncate font-medium">
          <span class="text-muted">{{ p.number ?? '·' }}</span> {{ p.name }}
        </span>
        <UCheckbox
          :model-value="modelValue.callup.includes(p.id)"
          :label="t('tools.team.called')"
          data-testid="callup-toggle"
          @update:model-value="emit('update:modelValue', toggleCallup(modelValue, p.id))"
        />
        <UCheckbox
          :model-value="modelValue.starters.includes(p.id)"
          :label="t('tools.team.starter')"
          :disabled="
            !modelValue.callup.includes(p.id) ||
            (!modelValue.starters.includes(p.id) && modelValue.starters.length >= MAX_STARTERS)
          "
          data-testid="starter-toggle"
          @update:model-value="emit('update:modelValue', toggleStarter(modelValue, p.id))"
        />
      </li>
    </ul>
  </div>
</template>
