<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const route = useRoute()
const store = useUserDataStore()
const collection = computed(() => store.collections.find((c) => c.id === String(route.params.id)))
const { data: entries, pending } = useContentEntries(() => collection.value?.items ?? [])
const editing = ref(false)
const confirmOpen = ref(false)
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
const crumbs = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.myZone'), to: '/mi-zona' },
  { label: t('zone.collections'), to: '/mi-zona/colecciones' },
  { label: collection.value?.name ?? '…' },
])
</script>

<template>
  <section>
    <template v-if="store.ready && !collection">
      <PageHeader :title="t('zone.collections')" icon="i-lucide-folder" :breadcrumbs="crumbs" />
      <EmptyState
        icon="i-lucide-folder-x"
        :title="t('zone.collectionNotFound')"
        :description="t('zone.notFoundHint')"
      >
        <UButton
          to="/mi-zona/colecciones"
          color="neutral"
          variant="soft"
          icon="i-lucide-arrow-left"
        >
          {{ t('nav.backTo', { label: t('zone.collections') }) }}
        </UButton>
      </EmptyState>
    </template>

    <template v-else-if="collection">
      <form
        v-if="editing"
        class="card mb-6 space-y-3 p-4 md:mb-8"
        @submit.prevent="saveName"
        @keydown.esc="editing = false"
      >
        <UFormField :label="t('zone.collectionName')">
          <UInput v-model="draft" class="w-full" maxlength="80" autofocus />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton color="neutral" variant="ghost" @click="editing = false">
            {{ t('common.cancel') }}
          </UButton>
          <UButton type="submit" icon="i-lucide-check">{{ t('zone.save') }}</UButton>
        </div>
      </form>
      <PageHeader
        v-else
        :title="collection.name"
        :description="t('zone.itemCount', { n: collection.items.length })"
        icon="i-lucide-folder-open"
        :breadcrumbs="crumbs"
      >
        <template #actions>
          <UButton
            icon="i-lucide-pencil"
            color="neutral"
            variant="outline"
            class="justify-center"
            @click="startEdit"
          >
            {{ t('zone.rename') }}
          </UButton>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="outline"
            class="justify-center"
            data-testid="delete-collection"
            @click="confirmOpen = true"
          >
            {{ t('zone.delete') }}
          </UButton>
        </template>
      </PageHeader>

      <ListSkeleton v-if="pending && !entries.length" :count="3" />
      <EmptyState
        v-else-if="!entries.length"
        icon="i-lucide-folder-open"
        :title="t('zone.emptyCollection')"
        :description="t('zone.emptyCollectionHint')"
      >
        <UButton to="/ejercicios" color="primary" variant="soft" icon="i-lucide-dumbbell">
          {{ t('zone.exploreExercises') }}
        </UButton>
      </EmptyState>
      <div v-else class="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        <ContentCard v-for="e in entries" :key="e.path" :entry="e" show-section>
          <template #footer>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              :aria-label="t('zone.removeFromCollectionNamed', { title: e.title })"
              @click="store.toggleInCollection(collection.id, e.path)"
            >
              {{ t('zone.remove') }}
            </UButton>
          </template>
        </ContentCard>
      </div>

      <ConfirmDialog
        v-model:open="confirmOpen"
        :title="t('zone.confirmDelete.title', { name: collection.name })"
        :description="t('zone.confirmDelete.text', { n: collection.items.length })"
        :confirm-label="t('zone.confirmDelete.action')"
        @confirm="remove"
      />
    </template>
  </section>
</template>
