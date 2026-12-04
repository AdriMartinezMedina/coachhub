<script setup lang="ts">
import { useAnalyticsStore } from '~/stores/analytics'
import { useRatingsStore } from '~/stores/ratings'

const props = defineProps<{ path: string }>()
const { t } = useI18n()
const store = useRatingsStore()
const analytics = useAnalyticsStore()
const current = computed(() => store.ratings[props.path] ?? 0)

async function set(stars: number) {
  await store.rate(props.path, stars)
  analytics.track('rating_set', { stars })
}
onMounted(() => store.init())
</script>

<template>
  <div role="radiogroup" :aria-label="t('exercises.rate')" class="-mx-1.5 flex items-center">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      role="radio"
      :aria-checked="current === n"
      :aria-label="t('exercises.stars', { n })"
      class="flex size-11 items-center justify-center rounded-xl transition hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
      :data-testid="`star-${n}`"
      @click="set(n)"
    >
      <UIcon
        name="i-lucide-star"
        class="size-7"
        :class="n <= current ? 'fill-current text-warning' : 'text-dimmed'"
      />
    </button>
  </div>
</template>
