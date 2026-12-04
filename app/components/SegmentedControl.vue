<script setup lang="ts" generic="T extends string">
const props = defineProps<{
  items: { label: string; value: T; icon?: string }[]
  label: string
  /** Prefijo de data-testid por opción: `${testid}-${value}`. */
  testid?: string
}>()
const model = defineModel<T>({ required: true })

function onKey(e: KeyboardEvent, i: number) {
  const step =
    e.key === 'ArrowRight' || e.key === 'ArrowDown'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : 0
  if (!step) return
  e.preventDefault()
  const next = props.items[(i + step + props.items.length) % props.items.length]!
  model.value = next.value
  ;(
    (e.currentTarget as HTMLElement).parentElement?.children[
      props.items.indexOf(next)
    ] as HTMLElement
  )?.focus()
}
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-elevated p-1"
  >
    <button
      v-for="(item, i) in items"
      :key="item.value"
      type="button"
      role="radio"
      :aria-checked="model === item.value"
      :tabindex="model === item.value ? 0 : -1"
      :data-testid="testid ? `${testid}-${item.value}` : undefined"
      class="flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-primary"
      :class="
        model === item.value
          ? 'bg-default text-highlighted shadow-card ring-1 ring-default'
          : 'text-muted hover:text-highlighted'
      "
      @click="model = item.value"
      @keydown="onKey($event, i)"
    >
      <UIcon v-if="item.icon" :name="item.icon" class="size-4.5" />
      {{ item.label }}
    </button>
  </div>
</template>
