<script setup lang="ts">
/** Campo numérico con botones − / + de 56 px (uso en el campo, con una mano). */
const props = withDefaults(
  defineProps<{
    label: string
    min?: number
    max?: number
    step?: number
    unit?: string
    testid?: string
  }>(),
  { min: 0, max: 9999, step: 1, unit: undefined, testid: undefined },
)
const model = defineModel<number>({ required: true })
const { t } = useI18n()
const id = useId()
const clamp = (n: number) => Math.min(props.max, Math.max(props.min, n))
const bump = (d: number) => (model.value = clamp((Number(model.value) || 0) + d))
</script>

<template>
  <div class="flex min-h-14 items-center gap-3">
    <label :for="id" class="min-w-0 flex-1 font-semibold text-highlighted">
      {{ label }}
      <span v-if="unit" class="block text-xs font-normal text-muted">{{ unit }}</span>
    </label>
    <div class="flex items-center gap-1.5">
      <UButton
        icon="i-lucide-minus"
        color="neutral"
        variant="outline"
        class="size-14 justify-center rounded-xl"
        :aria-label="t('common.decrease', { label })"
        :disabled="model <= min"
        @click="bump(-step)"
      />
      <input
        :id="id"
        v-model.number="model"
        type="number"
        inputmode="numeric"
        :min="min"
        :max="max"
        class="h-14 w-20 rounded-xl border border-default bg-default text-center font-mono text-xl font-bold text-highlighted tabular-nums focus:outline-2 focus:outline-primary"
        :data-testid="testid"
      />
      <UButton
        icon="i-lucide-plus"
        color="neutral"
        variant="outline"
        class="size-14 justify-center rounded-xl"
        :aria-label="t('common.increase', { label })"
        :disabled="model >= max"
        @click="bump(step)"
      />
    </div>
  </div>
</template>
