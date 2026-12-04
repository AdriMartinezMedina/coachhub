<script setup lang="ts">
/** Cabecera común de las tres listas de Equipo y partido + rejilla formulario/lista. */
defineProps<{ crumb: string }>()
const { t } = useI18n()
</script>

<template>
  <section>
    <PageHeader
      :title="t('tools.team.title')"
      :description="t('tools.team.description')"
      icon="i-lucide-users"
      area="manage"
      :breadcrumbs="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.tools'), to: '/herramientas' },
        { label: t('tools.team.title'), to: '/herramientas/equipo' },
        { label: crumb },
      ]"
    />
    <TeamNav />
    <div class="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div>
        <div class="card p-4 md:p-5 lg:sticky lg:top-24">
          <slot name="form" />
        </div>
      </div>
      <div class="min-w-0">
        <slot />
      </div>
    </div>
  </section>
</template>
