<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import type { NavArea } from '~/types/navigation'

const props = defineProps<{
  title: string
  description?: string
  icon?: string
  /** Área (eyebrow); por defecto se deduce de la ruta. */
  area?: NavArea
  hideArea?: boolean
  breadcrumbs?: BreadcrumbItem[]
}>()
const { t } = useI18n()
const route = useRoute()

const eyebrow = computed(() => {
  if (props.hideArea) return ''
  const area = props.area ?? areaOf(route.path)
  return area ? t(`nav.areas.${area}`) : ''
})
/** En móvil las migas se sustituyen por un «Volver» al nivel anterior. */
const back = computed(() => {
  const withLink = (props.breadcrumbs ?? []).filter((b) => b.to && b.to !== '/')
  return withLink.at(-1)
})
</script>

<template>
  <header class="mb-6 space-y-3 md:mb-8">
    <Breadcrumbs v-if="breadcrumbs?.length" :items="breadcrumbs" class="hidden md:flex" />
    <NuxtLink
      v-if="back"
      :to="back.to"
      class="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary md:hidden"
    >
      <UIcon name="i-lucide-chevron-left" class="size-5" />
      {{ t('nav.backTo', { label: back.label }) }}
    </NuxtLink>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div class="flex min-w-0 items-center gap-3 md:gap-4">
        <span v-if="icon" class="icon-tile size-12 rounded-2xl md:size-14">
          <UIcon :name="icon" class="size-6 md:size-7" />
        </span>
        <div class="min-w-0">
          <p v-if="eyebrow" class="eyebrow text-primary">{{ eyebrow }}</p>
          <h1
            class="text-[26px] leading-8 font-extrabold tracking-tight break-words md:text-3xl md:leading-9"
          >
            {{ title }}
          </h1>
        </div>
      </div>
      <div v-if="$slots.actions" class="flex flex-wrap gap-2 max-md:[&>*]:flex-1">
        <slot name="actions" />
      </div>
    </div>
    <p v-if="description" class="max-w-2xl text-base text-muted md:text-lg">{{ description }}</p>
    <slot />
  </header>
</template>
