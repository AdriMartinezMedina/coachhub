<script setup lang="ts">
import { useUserDataStore } from '~/stores/userData'

const { t } = useI18n()
const store = useUserDataStore()
const lookup = useEntryLookup()
const name = ref('')
useSeoMeta({ title: () => `${t('zone.collections')} · ${t('app.name')}` })

async function create() {
  if (!name.value.trim()) return
  await store.createCollection(name.value)
  name.value = ''
}
const preview = (items: string[]) =>
  items.slice(0, 3).map((p) => {
    const section = sectionFromContentPath(p)
    return {
      path: p,
      title: lookup(p)?.title ?? p,
      icon: section ? contentSections[section].icon : 'i-lucide-file-text',
    }
  })
</script>

<template>
  <section>
    <PageHeader
      :title="t('zone.collections')"
      :description="t('zone.noCollectionsHint')"
      icon="i-lucide-folder"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.myZone'), to: '/mi-zona' },
        { label: t('zone.collections') },
      ]"
    />
    <div class="space-y-6">
      <form class="card flex flex-col gap-2 p-4 md:flex-row md:items-end" @submit.prevent="create">
        <UFormField :label="t('zone.newCollection')" class="flex-1">
          <UInput
            v-model="name"
            :placeholder="t('zone.newCollectionPlaceholder')"
            :aria-label="t('zone.newCollectionName')"
            class="w-full"
            maxlength="80"
          />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" class="justify-center" :disabled="!name.trim()">
          {{ t('zone.create') }}
        </UButton>
      </form>

      <EmptyState
        v-if="!store.collections.length"
        icon="i-lucide-folder"
        :title="t('zone.noCollections')"
        :description="t('zone.noCollectionsCreateHint')"
      />
      <ul v-else class="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        <li v-for="c in store.collections" :key="c.id">
          <NuxtLink :to="`/mi-zona/colecciones/${c.id}`" class="card-link flex h-full flex-col p-4">
            <div class="flex items-center gap-3">
              <span class="icon-tile size-10"><UIcon name="i-lucide-folder" class="size-5" /></span>
              <h2 class="min-w-0 flex-1 truncate text-[17px] font-semibold">{{ c.name }}</h2>
              <UBadge
                :label="t('zone.itemCount', { n: c.items.length })"
                color="neutral"
                variant="subtle"
              />
            </div>
            <ul v-if="c.items.length" class="mt-3 space-y-1.5 border-t border-default pt-3 text-sm">
              <li
                v-for="it in preview(c.items)"
                :key="it.path"
                class="flex items-center gap-2 text-toned"
              >
                <UIcon :name="it.icon" class="size-4 shrink-0 text-primary" />
                <span class="truncate">{{ it.title }}</span>
              </li>
              <li v-if="c.items.length > 3" class="text-muted">
                {{ t('zone.andMore', { n: c.items.length - 3 }) }}
              </li>
            </ul>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>
