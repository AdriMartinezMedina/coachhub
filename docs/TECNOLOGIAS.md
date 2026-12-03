# Tecnologías de CoachHub

## Lenguajes

| Lenguaje                          | Dónde se usa                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------ |
| **TypeScript**                    | Toda la lógica: páginas, stores, servicios, utilidades y tests                 |
| **Vue 3 (SFC, `<script setup>`)** | Páginas y componentes                                                          |
| **Markdown + YAML (frontmatter)** | Contenido editorial y ejercicios (`content/`), incluidos los diagramas en JSON |
| **SQL (PostgreSQL)**              | Migraciones de Supabase con políticas RLS (`supabase/migrations`)              |
| **CSS** (Tailwind v4)             | Estilos vía Nuxt UI                                                            |
| **Kotlin/Swift (generado)**       | Proyectos nativos de Capacitor (`android/`, `ios/`)                            |

## Stack

| Capa               | Tecnología                                                                                              | Por qué                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Framework          | **Nuxt 4** en modo SPA (`ssr: false`)                                                                   | Un único build estático para web, PWA y apps nativas      |
| UI                 | **Nuxt UI 4** + **Tailwind CSS 4** + iconos Lucide                                                      | Componentes accesibles y mobile-first                     |
| Contenido          | **Nuxt Content 3** (colecciones tipadas con Zod, SQLite WASM)                                           | Contenido en Markdown versionado con el código            |
| Estado             | **Pinia**                                                                                               | Stores por dominio (auth, datos de usuario, herramientas) |
| Backend (opcional) | **Supabase** (Auth + Postgres con RLS)                                                                  | Cuentas y sincronización sin mantener servidor propio     |
| Validación         | **Zod 4**                                                                                               | Esquemas de contenido y de documentos de herramientas     |
| Búsqueda           | **Fuse.js**                                                                                             | Búsqueda difusa en cliente, también sin conexión          |
| i18n               | **@nuxtjs/i18n**                                                                                        | Español e inglés sin prefijo de ruta                      |
| Imágenes           | **@nuxt/image**                                                                                         | Imágenes optimizadas                                      |
| PWA                | **@vite-pwa/nuxt** (Workbox)                                                                            | Instalable, caché del shell y del contenido visitado      |
| Móvil              | **Capacitor 8** (App, Filesystem, Haptics, Local Notifications, Preferences, Share, Splash, Status Bar) | Apps Android/iOS desde el mismo build                     |

## Calidad y herramientas

| Herramienta                                | Uso                                                             |
| ------------------------------------------ | --------------------------------------------------------------- |
| **Vitest** + @nuxt/test-utils + happy-dom  | Tests unitarios                                                 |
| **Playwright** + **@axe-core/playwright**  | e2e en móvil, modo sin conexión y accesibilidad WCAG 2.1 AA     |
| **Lighthouse**                             | Auditoría de rendimiento y accesibilidad (`npm run lighthouse`) |
| **ESLint** (`@nuxt/eslint`) + **Prettier** | Lint y formato comunes a mis proyectos Nuxt                     |
| **Husky** + **lint-staged**                | Lint y formato en cada commit                                   |
| **vue-tsc** (`nuxt typecheck`)             | Comprobación de tipos                                           |
| **GitHub Actions**                         | CI: lint, typecheck, tests y build en cada push                 |
| **Vercel**                                 | Hosting estático de la web/PWA                                  |
