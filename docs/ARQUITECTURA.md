# Arquitectura de CoachHub

CoachHub es una **SPA estática** (Nuxt con `ssr: false` + `nuxt generate`) sin servidor propio. El contenido editorial
se compila en el build (Nuxt Content) y los datos del usuario viven en el dispositivo y, si hay credenciales, en
**Supabase**. El mismo build se sirve como web/PWA (Vercel) y se empaqueta como app nativa (Capacitor).

```
                 ┌──────────── build (nuxt generate) ────────────┐
content/*.md ──► Nuxt Content (SQLite WASM) + índice JSON ──► .output/public ──► Vercel (web/PWA)
                                                                             └─► Capacitor (Android/iOS)

En el navegador / app:
páginas ─► stores (Pinia) ─► services/ (interfaces) ─┬─► local*  (dispositivo, modo invitado)
                                                    └─► synced* = local + syncQueue ─► supabase* (RLS)
composables/platform/ ─► adaptador web o nativo (Capacitor) según la plataforma
```

## Estructura de carpetas

```
app/
  pages/                Rutas en español: /ejercicios, /tacticas, /herramientas/{pizarra,sesiones,cronometro,equipo}...
  components/           UI reutilizable: listados/detalles genéricos de contenido, pizarra, diagramas, partido...
  composables/          Acceso a contenido (useContentEntries, useContentIndex), estado de conexión
    platform/           Adaptadores web/nativos: almacenamiento, archivos, feedback háptico, notificaciones, shell
  stores/               Pinia: auth, datos de usuario, documentos de herramientas, valoraciones, analítica
  services/             Capa de datos desacoplada del proveedor (ver abajo)
  types/                Tipos y esquemas Zod (contenido, ejercicios, herramientas, datos de usuario)
  utils/                Lógica pura y testeada: diagramas, filtros, búsqueda, pizarra, historial, cronómetro, equipo...
content/                Markdown editorial: metodologías, tácticas, enseñar, imprevistos, glosario y ejercicios
content.config.ts       Colecciones de Nuxt Content con esquemas Zod
i18n/locales/           es.json, en.json
supabase/migrations/    Tablas con RLS (zona personal, documentos de herramientas, analítica y comunidad)
scripts/                Índice de contenido, sitemap y Lighthouse
tests/unit/             Vitest
e2e/                    Playwright (navegación, contenido, herramientas, offline, accesibilidad con axe)
android/ ios/           Proyectos nativos de Capacitor
resources/              Iconos y splash de origen para Capacitor
docs/                   Esta documentación
```

## Capa de servicios

`app/services/types.ts` define interfaces (`AuthService`, `UserDataRepository`, `ToolDocsRepository`...). Hay tres
implementaciones de cada una:

| Implementación | Cuándo se usa                                                                                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `local*`       | Sin credenciales de Supabase o sin sesión: todo se guarda en el dispositivo                                                                                    |
| `supabase*`    | Acceso directo a Supabase (tablas con RLS: cada usuario solo ve sus filas)                                                                                     |
| `synced*`      | Con sesión: lee de la caché local y encola cada escritura en `syncQueue.ts`, que se envía al recuperar conexión con reintento exponencial (`utils/backoff.ts`) |

`createServices` (`services/index.ts`) elige según haya credenciales, y `plugins/services.ts` los inyecta. Al iniciar
sesión, lo guardado como invitado se fusiona con la cuenta.

## Decisiones de arquitectura (ADR)

1. **SPA estática (`ssr: false`)**: sin rutas `server/`; todo el backend vive en Supabase. Permite usar `nuxt generate`
   como `webDir` de Capacitor y servir la web como archivos estáticos.
2. **Nuxt UI + Tailwind v4**: color primario `grass` (tema césped) en `app/assets/css/main.css` y `app/app.config.ts`.
   Modo oscuro vía `useColorMode`.
3. **i18n sin prefijo de ruta** (`no_prefix`): ideal para deep links y apps nativas. Todo texto visible sale de
   `i18n/locales`.
4. **Navegación**: fuente única en `app/utils/navigation.ts`; barra inferior en móvil (4 accesos + "Más") y lateral
   a partir de `lg`; safe areas con `env(safe-area-inset-*)`.
5. **Abstracción de plataforma**: `app/composables/platform/` detecta Capacitor y elige el adaptador nativo o el web.
6. **Fuentes del sistema**: sin fuentes remotas (offline-first y builds reproducibles).
7. **PWA** con `@vite-pwa/nuxt` (`generateSW`, `registerType: 'prompt'` + aviso de actualización).
8. **Contenido sin SQLite en los listados**: `scripts/build-content-index.mjs` genera un índice JSON ligero; la base
   SQLite WASM de Nuxt Content solo se carga en las páginas de detalle.
9. **Diagramas como datos**: los ejercicios describen su diagrama en JSON (frontmatter) y `utils/diagram.ts` lo
   convierte en SVG; la pizarra táctica reutiliza el mismo motor.
10. `.npmrc` usa `legacy-peer-deps` por un conflicto de peer `esbuild` entre dependencias de terceros.

## Tests

- **Unitarios** (`npm test`): lógica pura de `app/utils` y repositorios con mocks.
- **e2e** (`npm run test:e2e`): viewport móvil sobre la build estática, incluidos modo sin conexión (`context.setOffline`)
  y accesibilidad WCAG 2.1 AA con axe-core.
- **Lighthouse** (`npm run lighthouse`): rendimiento y accesibilidad en móvil.
