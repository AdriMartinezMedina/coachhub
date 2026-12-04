<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

const props = defineProps<{ paths: string[]; variant?: 'grid' | 'rows' }>()
const { t } = useI18n()
const lookup = useEntryLookup()
const items = computed(() =>
  props.paths.map((p) => lookup(p)).filter((e): e is ContentEntry => !!e),
)
</script>

<template>
  <section v-if="items.length && variant === 'rows'" class="space-y-2">
    <h2 class="eyebrow text-muted">{{ t('content.related') }}</h2>
    <ul class="-mx-2">
      <li v-for="e in items" :key="e.path">
        <NuxtLink
          :to="contentPathToRoute(e.path)"
          class="group flex min-h-14 items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-elevated"
        >
          <span class="icon-tile size-9">
            <UIcon
              :name="contentSections[sectionFromContentPath(e.path)!]?.icon ?? 'i-lucide-file-text'"
              class="size-4"
            />
          </span>
          <span
            class="min-w-0 flex-1 text-sm leading-snug font-semibold text-highlighted group-hover:text-primary"
          >
            {{ e.title }}
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
  <section v-else-if="items.length" class="space-y-3 border-t border-default pt-6">
    <h2 class="text-xl font-bold tracking-tight">{{ t('content.related') }}</h2>
    <div class="grid gap-3 md:grid-cols-2">
      <ContentCard v-for="entry in items" :key="entry.path" :entry="entry" show-section />
    </div>
  </section>
</template>
