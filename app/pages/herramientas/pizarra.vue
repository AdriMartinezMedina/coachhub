<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import TacticalBoard from '~/components/TacticalBoard.vue'
import { usePlatformFiles } from '~/composables/platform/usePlatformFiles'
import { useToolDocsStore } from '~/stores/toolDocs'
import { boardFields, zoneColors } from '~/types/tools'
import type { BoardData, BoardField, BoardTool, ZoneColor } from '~/types/tools'

const { t } = useI18n()
const route = useRoute()
const store = useToolDocsStore()
const files = usePlatformFiles()
useSeoMeta({ title: () => `${t('tools.board.title')} · ${t('app.name')}` })

const GROUPS: { key: 'pieces' | 'strokes' | 'zone'; tools: BoardTool[] }[] = [
  {
    key: 'pieces',
    tools: ['select', 'player', 'opponent', 'gk', 'neutral', 'cone', 'ball', 'goal'],
  },
  { key: 'strokes', tools: ['pass', 'run', 'dribble', 'shot'] },
  { key: 'zone', tools: ['zone', 'erase'] },
]
const ZONE_SWATCH: Record<ZoneColor, string> = {
  blue: '#2563eb',
  red: '#dc2626',
  yellow: '#eab308',
}
const TOOLS: { key: BoardTool; icon: string }[] = [
  { key: 'select', icon: 'i-lucide-mouse-pointer-2' },
  { key: 'player', icon: 'i-lucide-circle' },
  { key: 'opponent', icon: 'i-lucide-circle-dot' },
  { key: 'gk', icon: 'i-lucide-shield' },
  { key: 'neutral', icon: 'i-lucide-circle-dashed' },
  { key: 'cone', icon: 'i-lucide-triangle' },
  { key: 'ball', icon: 'i-lucide-volleyball' },
  { key: 'goal', icon: 'i-lucide-goal' },
  { key: 'pass', icon: 'i-lucide-move-right' },
  { key: 'run', icon: 'i-lucide-arrow-right' },
  { key: 'dribble', icon: 'i-lucide-spline' },
  { key: 'shot', icon: 'i-lucide-target' },
  { key: 'zone', icon: 'i-lucide-square-dashed' },
  { key: 'erase', icon: 'i-lucide-eraser' },
]

const history = ref(createHistory<BoardData>(emptyBoard('full')))
const data = computed(() => history.value.present)
const tool = ref<BoardTool>('select')
const zoneColor = ref<ZoneColor>('blue')
const name = ref('')
const currentId = ref<string | null>(null)
const status = ref<'saved' | 'exportFailed' | null>(null)
const board = ref<InstanceType<typeof TacticalBoard> | null>(null)
/** Nombre y datos tal como están guardados; 
ull si la pizarra aún no se ha guardado. */
const savedState = ref<string | null>(null)
const snapshot = () => JSON.stringify({ name: name.value.trim(), data: data.value })

const fieldOptions = computed(() =>
  boardFields.map((f) => ({ label: t(`tools.board.field.${f}`), value: f })),
)

function load(id: string | undefined) {
  // Al guardar una pizarra nueva la URL pasa a llevar su id: ya está cargada, no se recarga.
  if (id && id === currentId.value) return
  const doc = id ? store.get(id) : undefined
  if (doc?.kind === 'board') {
    history.value = createHistory(doc.data)
    name.value = doc.name
    currentId.value = doc.id
  } else {
    history.value = createHistory(emptyBoard('full'))
    name.value = ''
    currentId.value = null
  }
  savedState.value = doc?.kind === 'board' ? snapshot() : null
  status.value = null
}
watch(
  () => [store.ready, route.query.id] as const,
  ([ready, id]) => ready && load(typeof id === 'string' ? id : undefined),
  { immediate: true },
)

const change = (next: BoardData) => {
  history.value = commit(history.value, next)
  status.value = null
}
const doUndo = () => (history.value = undo(history.value))
const doRedo = () => (history.value = redo(history.value))

function onKey(e: KeyboardEvent) {
  if (!(e.ctrlKey || e.metaKey) || e.target instanceof HTMLInputElement) return
  const key = e.key.toLowerCase()
  if (key === 'z' && !e.shiftKey) doUndo()
  else if (key === 'y' || (key === 'z' && e.shiftKey)) doRedo()
  else return
  e.preventDefault()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

async function save() {
  const finalName = name.value.trim() || t('tools.board.defaultName')
  name.value = finalName
  const existing = currentId.value ? store.get(currentId.value) : undefined
  if (existing?.kind === 'board') {
    await store.save({ ...existing, name: finalName, data: data.value })
  } else {
    currentId.value = await store.createBoard(finalName, data.value)
    await navigateTo({ query: { id: currentId.value } }, { replace: true })
  }
  savedState.value = snapshot()
  status.value = 'saved'
}

async function exportPng() {
  try {
    const blob = await board.value!.toPng()
    const slug = (name.value || 'pizarra').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    await files.saveBlob(blob, `${slug}.png`)
  } catch {
    status.value = 'exportFailed'
  }
}

const startNew = () => navigateTo('/herramientas/pizarra')
const isDesktop = useMediaQuery('(min-width: 64rem)')
const iconOf = (k: BoardTool) => TOOLS.find((x) => x.key === k)!.icon
const dirty = computed(() =>
  savedState.value === null ? !isEmptyBoard(data.value) : snapshot() !== savedState.value,
)
// Si se cambia algo (también el nombre) después de guardar, el aviso «Guardado» deja de valer.
watch(dirty, (d) => d && status.value === 'saved' && (status.value = null))
</script>

<template>
  <section>
    <PageHeader
      :title="t('tools.board.title')"
      icon="i-lucide-presentation"
      area="prepare"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.board.title') },
      ]"
    >
      <p id="board-hint" class="text-sm text-muted">{{ t('tools.board.hint') }}</p>
    </PageHeader>

    <!-- Barra de documento -->
    <form class="card mb-4 flex flex-wrap items-center gap-2 p-3" @submit.prevent="save">
      <div class="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-x-2 gap-y-1">
        <UInput
          v-model="name"
          :placeholder="t('tools.board.name')"
          :aria-label="t('tools.board.name')"
          class="min-w-0 flex-1"
          variant="soft"
          maxlength="80"
          data-testid="board-name"
        />
        <span
          v-if="status"
          role="status"
          class="inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap"
          :class="status === 'saved' ? 'text-primary' : 'text-error'"
        >
          <UIcon
            :name="status === 'saved' ? 'i-lucide-check' : 'i-lucide-triangle-alert'"
            class="size-4"
          />
          {{ t(`tools.board.${status}`) }}
        </span>
        <span v-else-if="dirty" class="hidden text-sm text-muted sm:inline">{{
          t('tools.board.unsaved')
        }}</span>
      </div>
      <div class="flex items-center gap-1">
        <UButton
          icon="i-lucide-undo-2"
          color="neutral"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="t('tools.board.undo')"
          :disabled="!canUndo(history)"
          data-testid="board-undo"
          @click="doUndo"
        />
        <UButton
          icon="i-lucide-redo-2"
          color="neutral"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="t('tools.board.redo')"
          :disabled="!canRedo(history)"
          data-testid="board-redo"
          @click="doRedo"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="neutral"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="t('tools.board.clear')"
          :disabled="isEmptyBoard(data)"
          @click="change(emptyBoard(data.field))"
        />
      </div>
      <div class="flex w-full gap-2 sm:w-auto">
        <UButton
          v-if="currentId"
          type="button"
          icon="i-lucide-file-plus"
          color="neutral"
          variant="ghost"
          class="justify-center"
          @click="startNew"
        >
          <span class="sr-only md:not-sr-only">{{ t('tools.board.new') }}</span>
        </UButton>
        <UButton
          type="button"
          icon="i-lucide-image-down"
          color="neutral"
          variant="outline"
          class="flex-1 justify-center sm:flex-none"
          data-testid="board-export"
          @click="exportPng"
        >
          {{ t('tools.board.export') }}
        </UButton>
        <UButton
          type="submit"
          icon="i-lucide-save"
          class="flex-1 justify-center sm:flex-none"
          data-testid="board-save"
        >
          {{ t('tools.board.save') }}
        </UButton>
      </div>
    </form>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-[288px_minmax(0,1fr)]">
      <!-- Paleta: vertical en lg, tira desplazable debajo -->
      <div
        class="order-2 min-w-0 max-lg:sticky max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))] max-lg:z-20 lg:order-none"
      >
        <div
          class="card scroll-x p-1.5 max-lg:shadow-raised lg:sticky lg:top-24 lg:space-y-4 lg:overflow-visible lg:p-4"
          role="toolbar"
          :aria-label="t('tools.board.toolbar')"
          data-testid="board-toolbar"
        >
          <UFormField v-if="isDesktop" :label="t('tools.board.fieldLabel')">
            <USelect
              :model-value="data.field"
              :items="fieldOptions"
              class="w-full"
              data-testid="board-field"
              @update:model-value="(v: string) => change(changeField(data, v as BoardField))"
            />
          </UFormField>
          <div class="flex gap-1 lg:block lg:space-y-4">
            <div v-for="g in GROUPS" :key="g.key" class="flex gap-1 lg:block">
              <p class="eyebrow mb-2 hidden text-muted lg:block">
                {{ t(`tools.board.group.${g.key}`) }}
              </p>
              <div class="flex gap-1 lg:grid lg:grid-cols-2">
                <button
                  v-for="k in g.tools"
                  :key="k"
                  type="button"
                  class="flex h-[60px] w-16 flex-none flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-tight font-semibold transition-colors lg:h-11 lg:w-auto lg:flex-row lg:justify-start lg:gap-2 lg:px-3 lg:text-sm"
                  :class="
                    tool === k
                      ? 'bg-primary text-inverted'
                      : k === 'erase'
                        ? 'text-error hover:bg-error/10'
                        : 'text-toned hover:bg-elevated'
                  "
                  :aria-pressed="tool === k"
                  :data-testid="`tool-${k}`"
                  @click="tool = k"
                >
                  <UIcon :name="iconOf(k)" class="size-5 flex-none" />
                  <span class="max-w-full truncate">{{ t(`tools.board.tool.${k}`) }}</span>
                </button>
              </div>
            </div>
          </div>
          <fieldset class="hidden lg:block">
            <legend class="eyebrow mb-2 text-muted">{{ t('tools.board.zoneColor') }}</legend>
            <div class="flex gap-2">
              <button
                v-for="c in zoneColors"
                :key="c"
                type="button"
                class="grid size-11 place-items-center rounded-xl border-2"
                :class="zoneColor === c ? 'border-primary' : 'border-transparent'"
                :aria-pressed="zoneColor === c"
                :aria-label="t(`tools.board.color.${c}`)"
                @click="zoneColor = c"
              >
                <span
                  class="size-7 rounded-lg opacity-80"
                  :style="{ background: ZONE_SWATCH[c] }"
                />
              </button>
            </div>
          </fieldset>
        </div>
      </div>

      <div class="min-w-0 space-y-3">
        <div v-if="!isDesktop" class="flex flex-wrap items-center gap-2">
          <USelect
            :model-value="data.field"
            :items="fieldOptions"
            :aria-label="t('tools.board.fieldLabel')"
            icon="i-lucide-land-plot"
            class="w-44"
            data-testid="board-field"
            @update:model-value="(v: string) => change(changeField(data, v as BoardField))"
          />
          <div
            v-if="tool === 'zone'"
            class="flex gap-1"
            role="group"
            :aria-label="t('tools.board.zoneColor')"
          >
            <button
              v-for="c in zoneColors"
              :key="c"
              type="button"
              class="grid size-11 place-items-center rounded-xl border-2"
              :class="zoneColor === c ? 'border-primary' : 'border-transparent'"
              :aria-pressed="zoneColor === c"
              :aria-label="t(`tools.board.color.${c}`)"
              @click="zoneColor = c"
            >
              <span class="size-7 rounded-lg opacity-80" :style="{ background: ZONE_SWATCH[c] }" />
            </button>
          </div>
        </div>
        <div class="card overflow-hidden p-2 md:p-3">
          <TacticalBoard
            ref="board"
            :data="data"
            :tool="tool"
            :zone-color="zoneColor"
            :label="t('tools.board.canvasLabel')"
            aria-describedby="board-hint"
            @change="change"
          />
        </div>
      </div>
    </div>

    <section class="mt-8 space-y-3" aria-labelledby="my-boards">
      <h2 id="my-boards" class="text-lg font-bold">{{ t('tools.board.mySaved') }}</h2>
      <EmptyState
        v-if="!store.boards.length"
        icon="i-lucide-presentation"
        :title="t('tools.board.empty')"
      />
      <ul v-else class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="b in store.boards"
          :key="b.id"
          class="card-link relative flex items-center gap-3 p-3 pl-4"
          :class="b.id === currentId ? '!border-primary' : ''"
        >
          <span class="icon-tile size-10"
            ><UIcon name="i-lucide-presentation" class="size-5"
          /></span>
          <NuxtLink
            :to="{ query: { id: b.id } }"
            class="stretched-link min-w-0 flex-1 truncate font-semibold text-highlighted"
          >
            {{ b.name }}
          </NuxtLink>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            class="relative z-10 size-11 justify-center"
            :aria-label="`${t('tools.board.delete')}: ${b.name}`"
            @click="store.remove(b.id)"
          />
        </li>
      </ul>
    </section>
  </section>
</template>
