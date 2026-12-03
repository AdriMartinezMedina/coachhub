<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const store = useUserDataStore()
const name = ref('')
useSeoMeta({ title: () => `${t('zone.collections')} · ${t('app.name')}` })

async function create() {
  if (!name.value.trim()) return
  await store.createCollection(name.value)
  name.value = ''
}
</script>

<template>
  <section class="space-y-4">
    <Breadcrumbs
      :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.collections') },
      ]"
    />
    <h1 class="text-2xl font-bold">{{ t('zone.collections') }}</h1>
    <form class="flex gap-2" @submit.prevent="create">
      <UInput
        v-model="name"
        :placeholder="t('zone.newCollectionName')"
        :aria-label="t('zone.newCollectionName')"
        class="flex-1"
        maxlength="80"
      />
      <UButton type="submit" icon="i-lucide-plus" :disabled="!name.trim()">
        {{ t('zone.create') }}
      </UButton>
    </form>
    <EmptyState
      v-if="!store.collections.length"
      icon="i-lucide-folder"
      :title="t('zone.noCollections')"
      :description="t('zone.noCollectionsHint')"
    />
    <ul v-else class="grid gap-3 sm:grid-cols-2">
      <li v-for="c in store.collections" :key="c.id">
        <NuxtLink
          :to="`/mi-zona/colecciones/${c.id}`"
          class="flex min-h-11 items-center gap-3 rounded-lg border border-default p-4 hover:border-primary"
        >
          <UIcon name="i-lucide-folder" class="size-6 text-primary" />
          <span class="flex-1 font-semibold">{{ c.name }}</span>
          <UBadge
            :label="t('zone.itemCount', { n: c.items.length })"
            color="neutral"
            variant="subtle"
          />
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
