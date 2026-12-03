<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const props = defineProps<{ path: string }>()
const { t } = useI18n()
const store = useUserDataStore()
const open = ref(false)
const newName = ref('')

const isFav = computed(() => store.isFavorite(props.path))

async function createAndAdd() {
  const name = newName.value.trim()
  if (!name) return
  const id = await store.createCollection(name)
  await store.toggleInCollection(id, props.path)
  newName.value = ''
}
</script>

<template>
  <div class="flex items-center gap-2">
    <UButton
      icon="i-lucide-heart"
      :color="isFav ? 'primary' : 'neutral'"
      :variant="isFav ? 'solid' : 'outline'"
      class="min-h-11"
      :aria-pressed="isFav"
      data-testid="favorite-toggle"
      @click="store.toggleFavorite(path)"
    >
      {{ isFav ? t('zone.favorited') : t('zone.addFavorite') }}
    </UButton>
    <UButton
      icon="i-lucide-folder-plus"
      color="neutral"
      variant="outline"
      class="min-h-11"
      data-testid="collection-open"
      @click="open = true"
    >
      {{ t('zone.addToCollection') }}
    </UButton>

    <UModal v-model:open="open" :title="t('zone.addToCollection')">
      <template #body>
        <div class="space-y-4">
          <p v-if="!store.collections.length" class="text-sm text-muted">
            {{ t('zone.noCollectionsYet') }}
          </p>
          <ul class="space-y-2">
            <li v-for="c in store.collections" :key="c.id">
              <UCheckbox
                :model-value="c.items.includes(path)"
                :label="c.name"
                @update:model-value="store.toggleInCollection(c.id, path)"
              />
            </li>
          </ul>
          <form class="flex gap-2" @submit.prevent="createAndAdd">
            <UInput
              v-model="newName"
              :placeholder="t('zone.newCollectionName')"
              :aria-label="t('zone.newCollectionName')"
              class="flex-1"
              maxlength="80"
            />
            <UButton type="submit" icon="i-lucide-plus" :disabled="!newName.trim()">
              {{ t('zone.create') }}
            </UButton>
          </form>
        </div>
      </template>
    </UModal>
  </div>
</template>
