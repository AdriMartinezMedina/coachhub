<script setup lang="ts">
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

const fieldOptions = computed(() =>
  boardFields.map((f) => ({ label: t(`tools.board.field.${f}`), value: f })),
)

function load(id: string | undefined) {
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
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.board.title') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('tools.board.title') }}</h1>
    <p id="board-hint" class="text-sm text-muted">{{ t('tools.board.hint') }}</p>

    <div class="flex flex-wrap items-end gap-3">
      <UFormField :label="t('tools.board.fieldLabel')">
        <USelect
          :model-value="data.field"
          :items="fieldOptions"
          class="w-40"
          data-testid="board-field"
          @update:model-value="(v: string) => change(changeField(data, v as BoardField))"
        />
      </UFormField>
      <UFormField :label="t('tools.board.zoneColor')">
        <div class="flex gap-1" role="group" :aria-label="t('tools.board.zoneColor')">
          <UButton
            v-for="c in zoneColors"
            :key="c"
            :label="t(`tools.board.color.${c}`)"
            size="sm"
            :color="zoneColor === c ? 'primary' : 'neutral'"
            :variant="zoneColor === c ? 'solid' : 'outline'"
            :aria-pressed="zoneColor === c"
            @click="zoneColor = c"
          />
        </div>
      </UFormField>
      <div class="ml-auto flex gap-1">
        <UButton
          icon="i-lucide-undo-2"
          color="neutral"
          variant="outline"
          class="size-11 justify-center"
          :aria-label="t('tools.board.undo')"
          :disabled="!canUndo(history)"
          data-testid="board-undo"
          @click="doUndo"
        />
        <UButton
          icon="i-lucide-redo-2"
          color="neutral"
          variant="outline"
          class="size-11 justify-center"
          :aria-label="t('tools.board.redo')"
          :disabled="!canRedo(history)"
          data-testid="board-redo"
          @click="doRedo"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="neutral"
          variant="outline"
          class="size-11 justify-center"
          :aria-label="t('tools.board.clear')"
          :disabled="isEmptyBoard(data)"
          @click="change(emptyBoard(data.field))"
        />
      </div>
    </div>

    <div
      class="flex flex-wrap gap-1"
      role="toolbar"
      :aria-label="t('tools.board.toolbar')"
      data-testid="board-toolbar"
    >
      <UButton
        v-for="item in TOOLS"
        :key="item.key"
        :icon="item.icon"
        :label="t(`tools.board.tool.${item.key}`)"
        size="sm"
        class="min-h-11"
        :color="tool === item.key ? 'primary' : 'neutral'"
        :variant="tool === item.key ? 'solid' : 'outline'"
        :aria-pressed="tool === item.key"
        :data-testid="`tool-${item.key}`"
        @click="tool = item.key"
      />
    </div>

    <TacticalBoard
      ref="board"
      :data="data"
      :tool="tool"
      :zone-color="zoneColor"
      :label="t('tools.board.canvasLabel')"
      aria-describedby="board-hint"
      @change="change"
    />

    <form class="flex flex-wrap gap-2" @submit.prevent="save">
      <UInput
        v-model="name"
        :placeholder="t('tools.board.name')"
        :aria-label="t('tools.board.name')"
        class="min-w-48 flex-1"
        maxlength="80"
        data-testid="board-name"
      />
      <UButton type="submit" icon="i-lucide-save" data-testid="board-save">
        {{ t('tools.board.save') }}
      </UButton>
      <UButton
        type="button"
        icon="i-lucide-image-down"
        color="neutral"
        variant="outline"
        data-testid="board-export"
        @click="exportPng"
      >
        {{ t('tools.board.exportPng') }}
      </UButton>
      <UButton
        v-if="currentId"
        type="button"
        icon="i-lucide-file-plus"
        color="neutral"
        variant="ghost"
        @click="startNew"
      >
        {{ t('tools.board.new') }}
      </UButton>
    </form>
    <p
      v-if="status"
      role="status"
      class="text-sm"
      :class="status === 'saved' ? 'text-primary' : 'text-error'"
    >
      {{ t(`tools.board.${status}`) }}
    </p>

    <h2 class="pt-2 text-lg font-semibold">{{ t('tools.board.mySaved') }}</h2>
    <EmptyState
      v-if="!store.boards.length"
      icon="i-lucide-presentation"
      :title="t('tools.board.empty')"
    />
    <ul v-else class="grid gap-2 sm:grid-cols-2">
      <li
        v-for="b in store.boards"
        :key="b.id"
        class="flex items-center gap-2 rounded-lg border border-default p-2 pl-4"
        :class="b.id === currentId ? 'border-primary' : ''"
      >
        <NuxtLink :to="{ query: { id: b.id } }" class="min-h-11 flex-1 content-center font-medium">
          {{ b.name }}
        </NuxtLink>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="size-11 justify-center"
          :aria-label="`${t('tools.board.delete')}: ${b.name}`"
          @click="store.remove(b.id)"
        />
      </li>
    </ul>
  </section>
</template>
