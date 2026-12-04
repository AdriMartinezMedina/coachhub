<template>
  <div class="app-shell min-h-dvh bg-muted text-default">
    <a href="#main" class="skip-link">{{ $t('nav.skip') }}</a>
    <UpdateBanner />
    <AnalyticsBanner />
    <LayoutAppSidebar />

    <div class="lg:pl-70 print:pl-0">
      <AppHeader />
      <main
        id="main"
        tabindex="-1"
        class="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(8rem+var(--banner-space-analytics,0px)+var(--banner-space-update,0px))] outline-none md:px-6 md:pt-8 lg:px-8 lg:pb-[calc(4rem+var(--banner-space-analytics,0px)+var(--banner-space-update,0px))]"
      >
        <slot />
      </main>
    </div>

    <LayoutAppTabBar />
  </div>
</template>
