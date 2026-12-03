<script setup lang="ts">
const { t } = useI18n()
const quick = mainNav.filter((i) => i.key !== 'home')
useHead({ title: () => t('app.name') })
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-3xl font-bold">{{ t('home.title') }}</h1>
      <p class="mt-1 text-muted">{{ t('home.subtitle') }}</p>
    </div>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <NuxtLink
        v-for="item in quick"
        :key="item.key"
        :to="item.to"
        class="flex min-h-24 flex-col justify-between rounded-lg border border-default p-4 transition hover:border-primary"
      >
        <UIcon :name="item.icon" class="size-6 text-primary" />
        <span class="font-medium">{{ t(`nav.${item.key}`) }}</span>
      </NuxtLink>
    </div>
    <RecommendedForYou />
  </section>
</template>
