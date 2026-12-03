<script setup lang="ts">
const props = defineProps<{ id: string; title: string }>()
const { t } = useI18n()
const play = ref(false)
const src = computed(() => youtubeEmbedUrl(props.id))
</script>

<template>
  <div v-if="src" class="aspect-video overflow-hidden rounded-lg border border-default bg-muted">
    <iframe
      v-if="play"
      :src="src"
      :title="t('exercises.videoTitle', { title })"
      class="size-full"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
    />
    <button
      v-else
      type="button"
      class="flex size-full min-h-11 flex-col items-center justify-center gap-2"
      data-testid="video-play"
      @click="play = true"
    >
      <UIcon name="i-lucide-circle-play" class="size-12 text-primary" />
      <span class="text-sm">{{ t('exercises.videoPlay') }}</span>
      <span class="text-xs text-muted">{{ t('exercises.videoPrivacy') }}</span>
    </button>
  </div>
</template>
