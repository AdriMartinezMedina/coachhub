<script setup lang="ts">
defineProps<{ title: string; description: string; confirmLabel: string }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
const { t } = useI18n()
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description">
    <template #header>
      <div class="flex items-start gap-3">
        <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
          <UIcon name="i-lucide-trash-2" class="size-5" />
        </span>
        <div>
          <h2 class="text-lg font-bold">{{ title }}</h2>
          <p class="mt-1 text-sm text-muted">{{ description }}</p>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="grid w-full grid-cols-2 gap-2 sm:flex sm:justify-end">
        <UButton color="neutral" variant="outline" class="justify-center" @click="open = false">
          {{ t('common.cancel') }}
        </UButton>
        <UButton
          color="error"
          class="justify-center"
          data-testid="confirm-delete"
          @click="(emit('confirm'), (open = false))"
        >
          {{ confirmLabel }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
