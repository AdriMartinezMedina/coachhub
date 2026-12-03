<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

const props = defineProps<{ paths: string[] }>()
const { t } = useI18n()

type PathQuery = { path: (p: string) => { first: () => Promise<ContentEntry | null> } }

const { data: items } = await useAsyncData(
  () => `related-${props.paths.join(',')}`,
  async () => {
    const found = await Promise.all(
      props.paths.map(async (p) => {
        const key = sectionFromContentPath(p)
        if (!key) return null
        const q = queryCollection(contentSections[key].collection as 'methodologies')
        return (q as unknown as PathQuery).path(p).first()
      }),
    )
    return found.filter((i): i is ContentEntry => i !== null)
  },
  { watch: [() => props.paths] },
)
</script>

<template>
  <section v-if="items?.length" class="space-y-3">
    <h2 class="text-lg font-semibold">{{ t('content.related') }}</h2>
    <div class="grid gap-3 sm:grid-cols-2">
      <ContentCard v-for="entry in items" :key="entry.path" :entry="entry" />
    </div>
  </section>
</template>
