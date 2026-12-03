export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/content',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@vite-pwa/nuxt',
  ],
  css: ['~/assets/css/main.css'],
  content: { experimental: { nativeSqlite: true } },
  runtimeConfig: {
    public: {
      // Sin estas variables (NUXT_PUBLIC_SUPABASE_URL / NUXT_PUBLIC_SUPABASE_ANON_KEY) la app usa el adaptador local.
      supabaseUrl: '',
      supabaseAnonKey: '',
    },
  },
  typescript: { strict: true, typeCheck: false },
  colorMode: { preference: 'system', fallback: 'light' },
  i18n: {
    defaultLocale: 'es',
    strategy: 'no_prefix',
    langDir: 'locales',
    locales: [
      { code: 'es', language: 'es-ES', name: 'Español', file: 'es.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: { useCookie: true, cookieKey: 'coachhub_lang', fallbackLocale: 'es' },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#16a34a' },
      ],
    },
  },
  pwa: {
    registerType: 'prompt',
    manifest: {
      name: 'CoachHub',
      short_name: 'CoachHub',
      description: 'Recursos y herramientas para entrenadores de fútbol',
      lang: 'es',
      theme_color: '#16a34a',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      icons: [
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico,json,wasm}'],
      // Contenido bajo demanda: lo visitado queda disponible sin conexión y se refresca en segundo plano.
      runtimeCaching: [
        {
          urlPattern: ({ url }: { url: URL }) => url.pathname.startsWith('/__nuxt_content/'),
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'content-db',
            expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
          },
        },
      ],
    },
    devOptions: { enabled: false },
  },
})
