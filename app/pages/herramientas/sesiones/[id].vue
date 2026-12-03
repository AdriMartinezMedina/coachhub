<script setup lang="ts">
import { usePlatformFiles } from '~/composables/platform/usePlatformFiles'
import { useToolDocsStore } from '~/stores/toolDocs'
import type { SessionBlock, SessionData } from '~/types/tools'
import type { ExerciseEntry } from '~/types/exercise'
import { clampMinutes, moveBlock, removeBlock, totalDuration, updateBlock } from '~/utils/session'

const { t } = useI18n()
const route = useRoute()
const store = useToolDocsStore()
const files = usePlatformFiles()
const id = computed(() => String(route.params.id))

const name = ref('')
const data = ref<SessionData>({ blocks: [], notes: '' })
const found = ref(false)
const showLibrary = ref(false)
const query = ref('')
const customTitle = ref('')
const customMinutes = ref(10)
const shareNote = ref(false)

useSeoMeta({ title: () => `${name.value || t('tools.sessions.title')} · ${t('app.name')}` })

const { data: exercises } = await useSectionEntries('exercises')
const library = computed(() => {
  const q = query.value.trim().toLowerCase()
  return ((exercises.value ?? []) as ExerciseEntry[]).filter(
    (e) => !q || e.title.toLowerCase().includes(q) || e.objective?.toLowerCase().includes(q),
  )
})

function load() {
  const doc = store.get(id.value)
  if (doc?.kind !== 'session') {
    found.value = false
    return
  }
  found.value = true
  name.value = doc.name
  data.value = doc.data
}
watch(
  () => [store.ready, id.value] as const,
  ([ready]) => ready && load(),
  { immediate: true },
)

let timer: ReturnType<typeof setTimeout> | undefined
async function persist() {
  const doc = store.get(id.value)
  if (doc?.kind !== 'session') return
  await store.save({ ...doc, name: name.value.trim() || doc.name, data: data.value })
}
function schedule() {
  clearTimeout(timer)
  timer = setTimeout(() => void persist(), 500)
}
onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer)
    void persist()
  }
})

const setBlocks = (blocks: SessionBlock[]) => {
  data.value = { ...data.value, blocks }
  schedule()
}
const newBlockId = () => crypto.randomUUID()

const addExercise = (e: ExerciseEntry) =>
  setBlocks([
    ...data.value.blocks,
    {
      id: newBlockId(),
      path: e.path,
      title: e.title,
      durationMin: clampMinutes(e.durationMin),
      notes: '',
    },
  ])

function addCustom() {
  const title = customTitle.value.trim()
  if (!title) return
  setBlocks([
    ...data.value.blocks,
    { id: newBlockId(), title, durationMin: clampMinutes(customMinutes.value), notes: '' },
  ])
  customTitle.value = ''
}

const total = computed(() => totalDuration(data.value.blocks))

async function share() {
  const lines = data.value.blocks.map((b, i) =>
    t('tools.sessions.shareLine', { i: i + 1, title: b.title, n: b.durationMin }),
  )
  const text = [...lines, t('tools.sessions.total', { n: total.value })].join('\n')
  shareNote.value = !(await files.shareText(name.value, text))
}
</script>

<template>
  <EmptyState
    v-if="!found"
    icon="i-lucide-clipboard-x"
    :title="t('tools.sessions.notFound')"
    :description="t('tools.sessions.notFoundHint')"
  >
    <UButton to="/herramientas/sesiones" color="neutral" variant="soft">
      {{ t('tools.sessions.title') }}
    </UButton>
  </EmptyState>

  <section v-else class="space-y-4">
    <div class="space-y-4 print:hidden">
      <Breadcrumbs
        :items="[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.tools'), to: '/herramientas' },
          { label: t('tools.sessions.title'), to: '/herramientas/sesiones' },
          { label: name },
        ]"
      />
      <UFormField :label="t('tools.sessions.name')">
        <UInput
          v-model="name"
          size="lg"
          class="w-full"
          maxlength="80"
          data-testid="session-name"
          @update:model-value="schedule"
        />
      </UFormField>
      <div class="flex flex-wrap items-center gap-2">
        <UBadge
          :label="t('tools.sessions.total', { n: total })"
          size="lg"
          data-testid="session-total"
        />
        <span class="text-xs text-muted">{{ t('tools.sessions.autosaved') }}</span>
        <div class="ml-auto flex flex-wrap gap-2">
          <UButton
            :to="{ path: '/herramientas/cronometro', query: { sesion: id } }"
            icon="i-lucide-timer"
            color="neutral"
            variant="outline"
            :disabled="!data.blocks.length"
          >
            {{ t('tools.sessions.useInTimer') }}
          </UButton>
          <UButton
            icon="i-lucide-share-2"
            color="neutral"
            variant="outline"
            :disabled="!data.blocks.length"
            @click="share"
          >
            {{ t('tools.sessions.share') }}
          </UButton>
          <UButton
            icon="i-lucide-file-down"
            :disabled="!data.blocks.length"
            data-testid="session-print"
            @click="files.print()"
          >
            {{ t('tools.sessions.print') }}
          </UButton>
        </div>
      </div>
      <p v-if="shareNote" role="status" class="text-sm text-muted">
        {{ t('tools.sessions.shareUnavailable') }}
      </p>

      <h2 class="text-lg font-semibold">{{ t('tools.sessions.blocks') }}</h2>
      <EmptyState
        v-if="!data.blocks.length"
        icon="i-lucide-list-plus"
        :title="t('tools.sessions.noBlocks')"
      />
      <ol v-else class="space-y-3" data-testid="session-blocks">
        <li
          v-for="(b, i) in data.blocks"
          :key="b.id"
          class="space-y-2 rounded-lg border border-default p-3"
        >
          <div class="flex flex-wrap items-end gap-2">
            <span class="w-6 pb-2 text-center font-bold text-primary">{{ i + 1 }}</span>
            <UFormField :label="t('tools.sessions.blockTitle')" class="min-w-40 flex-1">
              <UInput
                :model-value="b.title"
                class="w-full"
                maxlength="120"
                @update:model-value="
                  (v: string) => setBlocks(updateBlock(data.blocks, b.id, { title: v || b.title }))
                "
              />
            </UFormField>
            <UFormField :label="t('tools.sessions.blockMinutes')">
              <UInput
                :model-value="b.durationMin"
                type="number"
                min="1"
                max="240"
                class="w-24"
                :data-testid="`block-minutes-${i}`"
                @update:model-value="
                  (v: string | number) =>
                    setBlocks(updateBlock(data.blocks, b.id, { durationMin: Number(v) }))
                "
              />
            </UFormField>
            <div class="flex">
              <UButton
                icon="i-lucide-chevron-up"
                color="neutral"
                variant="ghost"
                class="size-11 justify-center"
                :aria-label="t('tools.sessions.moveUp')"
                :disabled="i === 0"
                @click="setBlocks(moveBlock(data.blocks, b.id, -1))"
              />
              <UButton
                icon="i-lucide-chevron-down"
                color="neutral"
                variant="ghost"
                class="size-11 justify-center"
                :aria-label="t('tools.sessions.moveDown')"
                :disabled="i === data.blocks.length - 1"
                @click="setBlocks(moveBlock(data.blocks, b.id, 1))"
              />
              <UButton
                icon="i-lucide-trash-2"
                color="error"
                variant="ghost"
                class="size-11 justify-center"
                :aria-label="`${t('tools.sessions.remove')}: ${b.title}`"
                @click="setBlocks(removeBlock(data.blocks, b.id))"
              />
            </div>
          </div>
          <UInput
            :model-value="b.notes"
            :placeholder="t('tools.sessions.blockNotes')"
            :aria-label="t('tools.sessions.blockNotes')"
            class="w-full"
            maxlength="500"
            @update:model-value="
              (v: string) => setBlocks(updateBlock(data.blocks, b.id, { notes: v }))
            "
          />
          <NuxtLink
            v-if="b.path"
            :to="contentPathToRoute(b.path)"
            class="inline-flex min-h-11 items-center text-sm text-primary"
          >
            {{ t('tools.sessions.openExercise') }}
          </NuxtLink>
        </li>
      </ol>

      <UButton
        :icon="showLibrary ? 'i-lucide-chevron-up' : 'i-lucide-library'"
        color="neutral"
        variant="soft"
        data-testid="library-toggle"
        @click="showLibrary = !showLibrary"
      >
        {{ showLibrary ? t('tools.sessions.hideLibrary') : t('tools.sessions.addFromLibrary') }}
      </UButton>
      <div v-if="showLibrary" class="space-y-2 rounded-lg border border-default p-3">
        <UInput
          v-model="query"
          icon="i-lucide-search"
          :placeholder="t('tools.sessions.searchExercise')"
          :aria-label="t('tools.sessions.searchExercise')"
          class="w-full"
        />
        <p v-if="!library.length" class="text-sm text-muted">{{ t('tools.sessions.noResults') }}</p>
        <ul class="max-h-80 space-y-1 overflow-y-auto">
          <li v-for="e in library" :key="e.path" class="flex items-center gap-2">
            <span class="flex-1 text-sm">{{ e.title }}</span>
            <UBadge
              :label="t('tools.sessions.minutes', { n: e.durationMin })"
              color="neutral"
              variant="subtle"
            />
            <UButton
              icon="i-lucide-plus"
              size="sm"
              class="min-h-11"
              :aria-label="`${t('tools.sessions.add')}: ${e.title}`"
              :data-testid="`add-${e.path.split('/').pop()}`"
              @click="addExercise(e)"
            />
          </li>
        </ul>
      </div>

      <form class="flex flex-wrap items-end gap-2" @submit.prevent="addCustom">
        <UFormField :label="t('tools.sessions.customTitle')" class="min-w-40 flex-1">
          <UInput v-model="customTitle" class="w-full" maxlength="120" data-testid="custom-title" />
        </UFormField>
        <UFormField :label="t('tools.sessions.blockMinutes')">
          <UInput v-model.number="customMinutes" type="number" min="1" max="240" class="w-24" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" :disabled="!customTitle.trim()">
          {{ t('tools.sessions.addCustom') }}
        </UButton>
      </form>

      <UFormField :label="t('tools.sessions.sessionNotes')">
        <UTextarea
          v-model="data.notes"
          class="w-full"
          maxlength="1000"
          @update:model-value="schedule"
        />
      </UFormField>
    </div>

    <article class="hidden space-y-3 print:block" data-testid="session-print-view">
      <h1 class="text-2xl font-bold">{{ name }}</h1>
      <p class="font-medium">{{ t('tools.sessions.total', { n: total }) }}</p>
      <ol class="space-y-2">
        <li v-for="(b, i) in data.blocks" :key="b.id">
          <p class="font-semibold">
            {{ i + 1 }}. {{ b.title }} — {{ t('tools.sessions.minutes', { n: b.durationMin }) }}
          </p>
          <p v-if="b.notes" class="text-sm">{{ b.notes }}</p>
        </li>
      </ol>
      <p v-if="data.notes" class="whitespace-pre-line text-sm">{{ data.notes }}</p>
    </article>
  </section>
</template>
