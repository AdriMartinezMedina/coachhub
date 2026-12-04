<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

const props = withDefaults(
  defineProps<{
    entries: ContentEntry[]
    /** Resultados tras filtrar (para el pie de la hoja). */
    count: number
    showLevel?: boolean
    showAge?: boolean
    placeholder?: string
  }>(),
  { showLevel: true, showAge: true, placeholder: undefined },
)
const text = defineModel<string>('text', { default: '' })
const level = defineModel<string>('level', { default: 'all' })
const age = defineModel<string>('age', { default: 'all' })
const { t } = useI18n()
const open = ref(false)

const levels = computed(() => [
  { label: t('filters.all'), value: 'all' },
  ...(['basic', 'intermediate', 'advanced'] as const).map((l) => ({
    label: t(`level.${l}`),
    value: l,
  })),
])
const ages = computed(() => {
  const set = sortAges([...new Set(props.entries.flatMap((e) => e.ageGroups))])
  return [
    { label: t('filters.allAges'), value: 'all' },
    ...set.map((a) => ({ label: t(`ages.${a}`), value: a })),
  ]
})
/** Filtros de la hoja (el texto se ve siempre en el buscador). */
const sheetActive = computed(() => Number(level.value !== 'all') + Number(age.value !== 'all'))
const active = computed(() => sheetActive.value + Number(!!text.value.trim()))
const hasSheet = computed(() => props.showLevel || props.showAge)

function clear() {
  text.value = ''
  level.value = 'all'
  age.value = 'all'
}
defineExpose({ clear, active })
</script>

<template>
  <div
    class="flex flex-col gap-3 lg:flex-row lg:items-center"
    role="group"
    :aria-label="t('filters.label')"
  >
    <div class="flex flex-1 gap-2">
      <UInput
        v-model="text"
        icon="i-lucide-search"
        :placeholder="placeholder ?? t('filters.text')"
        :aria-label="placeholder ?? t('filters.text')"
        class="flex-1"
      >
        <template v-if="text" #trailing>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="link"
            size="sm"
            class="-mr-1 min-h-9"
            :aria-label="t('search.clear')"
            @click="text = ''"
          />
        </template>
      </UInput>
      <UDrawer v-if="hasSheet" v-model:open="open" :title="t('filters.title')" class="md:hidden">
        <UButton
          icon="i-lucide-sliders-horizontal"
          color="neutral"
          variant="outline"
          class="md:hidden"
          data-testid="filters-open"
        >
          {{ t('filters.title') }}
          <span
            v-if="sheetActive"
            class="grid size-5 place-items-center rounded-full bg-primary text-xs text-inverted"
          >
            {{ sheetActive }}
          </span>
        </UButton>
        <template #body>
          <div class="space-y-6">
            <fieldset v-if="showLevel">
              <legend class="mb-2 font-semibold text-highlighted">{{ t('filters.level') }}</legend>
              <div class="grid grid-cols-2 gap-2">
                <UButton
                  v-for="l in levels"
                  :key="l.value"
                  :color="level === l.value ? 'primary' : 'neutral'"
                  :variant="level === l.value ? 'soft' : 'outline'"
                  :aria-pressed="level === l.value"
                  class="min-h-12 justify-center"
                  @click="level = l.value"
                >
                  {{ l.label }}
                </UButton>
              </div>
            </fieldset>
            <fieldset v-if="showAge">
              <legend class="mb-2 font-semibold text-highlighted">{{ t('filters.age') }}</legend>
              <div class="flex flex-wrap gap-2">
                <UButton
                  v-for="a in ages"
                  :key="a.value"
                  :color="age === a.value ? 'primary' : 'neutral'"
                  :variant="age === a.value ? 'soft' : 'outline'"
                  :aria-pressed="age === a.value"
                  class="rounded-full"
                  @click="age = a.value"
                >
                  {{ a.label }}
                </UButton>
              </div>
            </fieldset>
          </div>
        </template>
        <template #footer>
          <div class="grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)]">
            <UButton color="neutral" variant="ghost" class="justify-center" @click="clear">
              {{ t('filters.clear') }}
            </UButton>
            <UButton class="justify-center" @click="open = false">
              {{ t('filters.showResults', count) }}
            </UButton>
          </div>
        </template>
      </UDrawer>
    </div>
    <div v-if="hasSheet" class="hidden gap-3 md:flex lg:contents">
      <SegmentedControl
        v-if="showLevel"
        v-model="level"
        :items="levels"
        :label="t('filters.level')"
        class="flex-1 lg:w-auto lg:flex-none"
      />
      <USelect
        v-if="showAge"
        v-model="age"
        :items="ages"
        icon="i-lucide-users"
        :aria-label="t('filters.age')"
        class="w-56"
      />
    </div>
    <UButton
      v-if="active"
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      class="hidden justify-center md:inline-flex"
      @click="clear"
    >
      {{ t('filters.clearN', { n: active }) }}
    </UButton>
  </div>
</template>
