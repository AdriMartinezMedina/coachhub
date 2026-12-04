<script setup lang="ts">
import type { ContentEntry } from '~/types/content'

const props = defineProps<{
  entry: Pick<ContentEntry, 'path' | 'title' | 'summary' | 'tags' | 'level'>
  icon?: string
  /** Muestra el nombre de la sección (útil en listas mixtas: favoritos, recomendados). */
  showSection?: boolean
  /** Formación («4-3-3»): sustituye al icono por una baldosa en mono. */
  formation?: string
}>()
const { t } = useI18n()
const section = computed(() => sectionFromContentPath(props.entry.path))
const iconName = computed(
  () => props.icon ?? (section.value ? contentSections[section.value].icon : 'i-lucide-file-text'),
)
</script>

<template>
  <article class="card-link relative flex h-full flex-col gap-3 p-4">
    <div class="flex items-start gap-3">
      <span v-if="formation" class="icon-tile h-10 min-w-14 px-1.5 font-mono text-sm font-bold">
        {{ formation }}
      </span>
      <span v-else class="icon-tile size-10">
        <UIcon :name="iconName" class="size-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p v-if="showSection && section" class="eyebrow mb-0.5 text-primary">
          {{ t(`nav.${section}`) }}
        </p>
        <h3 class="text-[17px] leading-6 font-semibold">
          <NuxtLink :to="contentPathToRoute(entry.path)" class="stretched-link">
            {{ entry.title }}
          </NuxtLink>
        </h3>
        <p class="mt-1 line-clamp-2 text-sm text-muted">{{ entry.summary }}</p>
      </div>
      <div v-if="$slots.action" class="relative z-10 -mt-1.5 -mr-1.5 shrink-0">
        <slot name="action" />
      </div>
    </div>
    <div class="mt-auto flex flex-wrap items-center gap-1.5">
      <UBadge
        v-if="entry.level"
        :label="t(`level.${entry.level}`)"
        color="primary"
        variant="subtle"
      />
      <TagChip v-for="tag in entry.tags.slice(0, 3)" :key="tag" :label="tag" />
      <div v-if="$slots.footer" class="relative z-10 ml-auto">
        <slot name="footer" />
      </div>
    </div>
  </article>
</template>
