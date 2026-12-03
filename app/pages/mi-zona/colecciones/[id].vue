<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const route = useRoute()
const store = useUserDataStore()
const collection = computed(() => store.collections.find((c) => c.id === String(route.params.id)))
const { data: entries, pending } = useContentEntries(() => collection.value?.items ?? [])
const editing = ref(false)
const draft = ref('')

useSeoMeta({
  title: () => `${collection.value?.name ?? t('zone.collections')} · ${t('app.name')}`,
})

function startEdit() {
  draft.value = collection.value?.name ?? ''
  editing.value = true
}
async function saveName() {
  if (collection.value) await store.renameCollection(collection.value.id, draft.value)
  editing.value = false
}
async function remove() {
  if (!collection.value) return
  await store.deleteCollection(collection.value.id)
  await navigateTo('/mi-zona/colecciones')
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.collections'), to: '/mi-zona/colecciones' },
        { label: collection?.name ?? '…' },
      ]"
    />
    <EmptyState
      v-if="store.ready && !collection"
      icon="i-lucide-folder-x"
      :title="t('zone.collectionNotFound')"
    />
    <template v-else-if="collection">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <form v-if="editing" class="flex flex-1 gap-2" @submit.prevent="saveName">
          <UInput
            v-model="draft"
            :aria-label="t('zone.collectionName')"
            class="flex-1"
            maxlength="80"
            autofocus
          />
          <UButton type="submit" icon="i-lucide-check">{{ t('zone.save') }}</UButton>
        </form>
        <h1 v-else class="text-2xl font-bold">{{ collection.name }}</h1>
        <div v-if="!editing" class="flex gap-2">
          <UButton icon="i-lucide-pencil" color="neutral" variant="outline" @click="startEdit">
            {{ t('zone.rename') }}
          </UButton>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="outline"
            data-testid="delete-collection"
            @click="remove"
          >
            {{ t('zone.delete') }}
          </UButton>
        </div>
      </header>
      <ListSkeleton v-if="pending && !entries.length" />
      <EmptyState
        v-else-if="!entries.length"
        icon="i-lucide-folder-open"
        :title="t('zone.emptyCollection')"
        :description="t('zone.emptyCollectionHint')"
      />
      <div v-else class="grid gap-3 sm:grid-cols-2">
        <div v-for="e in entries" :key="e.path" class="space-y-1">
          <ContentCard :entry="e" />
          <UButton
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            @click="store.toggleInCollection(collection.id, e.path)"
          >
            {{ t('zone.removeFromCollection') }}
          </UButton>
        </div>
      </div>
    </template>
  </section>
</template>
