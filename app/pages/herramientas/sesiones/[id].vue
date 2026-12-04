<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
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
const isDesktop = useMediaQuery('(min-width: 64rem)')
const libraryOpen = computed(() => isDesktop.value || showLibrary.value)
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
/** Minuto de inicio de cada bloque (para el raíl). */
const starts = computed(() => {
  let acc = 0
  return data.value.blocks.map((b) => {
    const start = acc
    acc += b.durationMin
    return start
  })
})

async function share() {
  const lines = data.value.blocks.map((b, i) =>
    t('tools.sessions.shareLine', { i: i + 1, title: b.title, n: b.durationMin }),
  )
  const text = [...lines, t('tools.sessions.total', { n: total.value })].join('\n')
  shareNote.value = !(await files.shareText(name.value, text))
}
</script>

<template>
  <section v-if="!found" class="mx-auto max-w-xl py-10">
    <EmptyState
      icon="i-lucide-clipboard-x"
      :title="t('tools.sessions.notFound')"
      :description="t('tools.sessions.notFoundHint')"
      heading="h1"
    >
      <UButton to="/herramientas/sesiones" icon="i-lucide-arrow-left">
        {{ t('content.backTo', { section: t('nav.sessions') }) }}
      </UButton>
    </EmptyState>
  </section>

  <section v-else>
    <div class="space-y-5 print:hidden">
      <div>
        <Breadcrumbs
          class="mb-4 hidden md:block"
          :items="[
            { label: t('nav.home'), to: '/' },
            { label: t('nav.tools'), to: '/herramientas' },
            { label: t('tools.sessions.title'), to: '/herramientas/sesiones' },
            { label: name },
          ]"
        />
        <NuxtLink
          to="/herramientas/sesiones"
          class="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary md:hidden"
        >
          <UIcon name="i-lucide-chevron-left" class="size-5" />
          {{ t('nav.backTo', { label: t('nav.sessions') }) }}
        </NuxtLink>
        <p class="eyebrow text-primary">{{ t('nav.areas.prepare') }} · {{ t('nav.sessions') }}</p>
        <h1 class="sr-only">{{ name }}</h1>
        <input
          v-model="name"
          :aria-label="t('tools.sessions.name')"
          maxlength="80"
          class="-mx-2 mt-1 w-[calc(100%+1rem)] rounded-xl border border-transparent bg-transparent px-2 py-1 text-[26px] leading-tight font-bold text-highlighted hover:border-default focus:border-primary focus:outline-none md:text-3xl"
          data-testid="session-name"
          @input="schedule"
        />
        <p class="mt-1 inline-flex items-center gap-1.5 text-sm text-muted" role="status">
          <UIcon name="i-lucide-cloud-check" class="size-4 text-primary" />
          {{ t('tools.sessions.autosaved') }}
        </p>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <UButton
          :to="{ path: '/herramientas/cronometro', query: { sesion: id } }"
          icon="i-lucide-timer"
          :disabled="!data.blocks.length"
          class="col-span-2 justify-center sm:col-span-1"
        >
          {{ t('tools.sessions.useInTimer') }}
        </UButton>
        <UButton
          icon="i-lucide-share-2"
          color="neutral"
          variant="outline"
          :disabled="!data.blocks.length"
          class="justify-center"
          @click="share"
        >
          {{ t('tools.sessions.share') }}
        </UButton>
        <UButton
          icon="i-lucide-file-down"
          color="neutral"
          variant="outline"
          :disabled="!data.blocks.length"
          class="justify-center"
          data-testid="session-print"
          @click="files.print()"
        >
          {{ t('tools.sessions.print') }}
        </UButton>
      </div>
      <p v-if="shareNote" role="status" class="text-sm text-muted">
        {{ t('tools.sessions.shareUnavailable') }}
      </p>

      <div class="card space-y-3 p-4 md:p-5">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-bold">{{ t('tools.sessions.duration') }}</h2>
          <p class="font-mono text-lg font-bold text-highlighted" data-testid="session-total">
            {{ t('tools.sessions.total', { n: total }) }}
          </p>
        </div>
        <SessionTimeline v-if="data.blocks.length" :blocks="data.blocks" size="lg" />
        <p v-else class="text-sm text-muted">{{ t('tools.sessions.noBlocks') }}</p>
      </div>

      <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div class="min-w-0 space-y-3">
          <h2 class="text-lg font-bold">{{ t('tools.sessions.blocks') }}</h2>
          <EmptyState
            v-if="!data.blocks.length"
            icon="i-lucide-list-plus"
            :title="t('tools.sessions.noBlocks')"
          />
          <ol v-else class="relative space-y-3" data-testid="session-blocks">
            <li v-for="(b, i) in data.blocks" :key="b.id" class="grid grid-cols-[3rem_1fr] gap-3">
              <div class="flex flex-col items-center pt-3">
                <span
                  class="font-mono text-xs font-bold text-muted"
                  :aria-label="t('tools.sessions.startsAt', { n: starts[i] })"
                >
                  {{ starts[i] }}′
                </span>
                <span
                  class="mt-1 grid size-8 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-inverted"
                >
                  {{ i + 1 }}
                </span>
                <span
                  v-if="i < data.blocks.length - 1"
                  class="mt-1 w-0.5 flex-1 bg-accented"
                  aria-hidden="true"
                />
              </div>
              <div class="card space-y-3 p-3 md:p-4">
                <div class="flex flex-wrap items-end gap-2">
                  <UFormField :label="t('tools.sessions.blockTitle')" class="min-w-40 flex-1">
                    <UInput
                      :model-value="b.title"
                      class="w-full"
                      maxlength="120"
                      @update:model-value="
                        (v: string) =>
                          setBlocks(updateBlock(data.blocks, b.id, { title: v || b.title }))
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
                      :ui="{ base: 'font-mono text-center' }"
                      :data-testid="`block-minutes-${i}`"
                      @update:model-value="
                        (v: string | number) =>
                          setBlocks(updateBlock(data.blocks, b.id, { durationMin: Number(v) }))
                      "
                    />
                  </UFormField>
                </div>
                <UInput
                  :model-value="b.notes"
                  :placeholder="t('tools.sessions.blockNotes')"
                  :aria-label="t('tools.sessions.blockNotes')"
                  class="w-full"
                  variant="soft"
                  maxlength="500"
                  @update:model-value="
                    (v: string) => setBlocks(updateBlock(data.blocks, b.id, { notes: v }))
                  "
                />
                <div class="flex flex-wrap items-center gap-1">
                  <NuxtLink
                    v-if="b.path"
                    :to="contentPathToRoute(b.path)"
                    class="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"
                  >
                    <UIcon name="i-lucide-external-link" class="size-4" />
                    {{ t('tools.sessions.openExercise') }}
                  </NuxtLink>
                  <div class="ml-auto flex">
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
              </div>
            </li>
          </ol>
        </div>

        <aside class="space-y-4">
          <div class="card p-4 md:p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-bold">{{ t('tools.sessions.library') }}</h2>
              <UButton
                v-if="!isDesktop"
                :icon="showLibrary ? 'i-lucide-chevron-up' : 'i-lucide-plus'"
                color="neutral"
                variant="soft"
                data-testid="library-toggle"
                @click="showLibrary = !showLibrary"
              >
                {{
                  showLibrary ? t('tools.sessions.hideLibrary') : t('tools.sessions.addFromLibrary')
                }}
              </UButton>
            </div>
            <div v-if="libraryOpen" class="mt-3 space-y-2">
              <UInput
                v-model="query"
                icon="i-lucide-search"
                :placeholder="t('tools.sessions.searchExercise')"
                :aria-label="t('tools.sessions.searchExercise')"
                class="w-full"
              />
              <p v-if="!library.length" class="text-sm text-muted">
                {{ t('tools.sessions.noResults') }}
              </p>
              <ul class="-mx-1 max-h-96 divide-y divide-default overflow-y-auto">
                <li
                  v-for="e in library"
                  :key="e.path"
                  class="flex min-h-14 items-center gap-2 px-1"
                >
                  <span class="min-w-0 flex-1 text-sm leading-snug font-medium text-highlighted">{{
                    e.title
                  }}</span>
                  <span class="font-mono text-xs text-muted">{{ e.durationMin }}′</span>
                  <UButton
                    icon="i-lucide-plus"
                    color="primary"
                    variant="soft"
                    class="size-11 justify-center"
                    :aria-label="`${t('tools.sessions.add')}: ${e.title}`"
                    :data-testid="`add-${e.path.split('/').pop()}`"
                    @click="addExercise(e)"
                  />
                </li>
              </ul>
            </div>
          </div>

          <form class="card space-y-3 p-4 md:p-5" @submit.prevent="addCustom">
            <h2 class="text-base font-bold">{{ t('tools.sessions.addCustom') }}</h2>
            <div class="flex items-end gap-2">
              <UFormField :label="t('tools.sessions.customTitle')" class="min-w-0 flex-1">
                <UInput
                  v-model="customTitle"
                  class="w-full"
                  maxlength="120"
                  data-testid="custom-title"
                />
              </UFormField>
              <UFormField :label="t('tools.sessions.blockMinutes')">
                <UInput
                  v-model.number="customMinutes"
                  type="number"
                  min="1"
                  max="240"
                  class="w-20"
                  :ui="{ base: 'font-mono text-center' }"
                />
              </UFormField>
            </div>
            <UButton
              type="submit"
              icon="i-lucide-plus"
              color="neutral"
              variant="outline"
              block
              :disabled="!customTitle.trim()"
            >
              {{ t('tools.sessions.addCustom') }}
            </UButton>
          </form>

          <div class="card p-4 md:p-5">
            <UFormField :label="t('tools.sessions.sessionNotes')">
              <UTextarea
                v-model="data.notes"
                class="w-full"
                :rows="4"
                maxlength="1000"
                @update:model-value="schedule"
              />
            </UFormField>
          </div>
        </aside>
      </div>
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
