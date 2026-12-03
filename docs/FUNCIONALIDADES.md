# Funcionalidades de CoachHub

Inventario completo de la aplicación por fases. Para la parte técnica ver [ARQUITECTURA.md](./ARQUITECTURA.md) y [TECNOLOGIAS.md](./TECNOLOGIAS.md).

## Fase 0 – Base

- PWA instalable (SPA estática) con navegación inferior en móvil (4 accesos + "Más") y barra lateral en escritorio.
- Interfaz en español e inglés, modo claro/oscuro y tema "césped".
- Funciona sin cuenta (modo local) y con cuenta (Supabase).

## Fase 1 – Contenido editorial

- Colecciones de Nuxt Content (`content.config.ts`, esquemas Zod): `methodologies`, `tactics`, `teaching`, `matchSituations` (`content/match-situations`) y `glossary`. Campos comunes: `title`, `summary`, `tags`, `ageGroups`, `level`, `cover`, `updatedAt`, `related`.
- Mapeo carpeta → ruta pública en `app/utils/contentSections.ts` (por ejemplo `/tactics/x` → `/tacticas/x`). `related` usa paths de contenido.
- Listados y detalles genéricos: `ContentSectionList` / `ContentSectionDetail`.
- Buscador global: Fuse.js en cliente (`app/utils/search.ts`), página `/buscar` con resultados por sección.
- Se usa `content.experimental.nativeSqlite` (`node:sqlite`, Node ≥ 22.5) para no depender de `better-sqlite3`.
- SEO: `useSeoMeta` en listados y detalles. Sitemap/robots solo en build web: `SITE_URL=https://tu-dominio npm run generate:web`.

## Fase 2 – Biblioteca de ejercicios

- Colección `exercises` (`content/exercises/*.md`, 22 ejercicios semilla) con ficha completa: categoría, objetivo, jugadores (mín–máx), duración, intensidad, espacio, material y cuerpo markdown (descripción, organización, variantes, coaching, errores).
- Diagramas SVG generados desde JSON en el frontmatter (`diagram`): `field` (`full`, `half`, `box`, `none`), `items` (player, opponent, neutral, gk, cone, goal, ball) y `arrows` (pass, run, dribble, shot). Coordenadas en % (0–100). Lógica pura en `app/utils/diagram.ts`; dibujo en `ExerciseDiagram.vue`.
- Filtros combinables (texto, tipo, nivel, edad, nº de jugadores, duración máx., intensidad) persistidos en la URL (`q`, `cat`, `lvl`, `age`, `pl`, `dur`, `int`); lógica en `app/utils/exerciseFilters.ts`.
- Los ejercicios entran en el buscador global y el sitemap.

## Fase 3 – Autenticación y zona personal

- Capa `app/services/` desacoplada del proveedor: interfaces `AuthService` y `UserDataRepository` (`types.ts`); implementaciones Supabase (`supabaseAuth.ts`, `supabaseUserData.ts`) y local (`localAuth.ts`, `localUserData.ts`). `createServices` (`index.ts`) elige según haya credenciales.
- Sin credenciales la app funciona en **modo local**: favoritos, colecciones y ajustes se guardan en el dispositivo y el login queda deshabilitado con aviso.
- Variables de entorno (ver `.env.example`): `NUXT_PUBLIC_SUPABASE_URL`, `NUXT_PUBLIC_SUPABASE_ANON_KEY`.
- Base de datos: `supabase/migrations/20260101000000_user_zone.sql` (`profiles`, `favorites`, `collections` con RLS: cada usuario solo ve sus filas). Aplicar con `supabase db push` o pegándola en el SQL editor.
- Auth en Supabase: activar Email (magic link) y, si se quiere, Google/Apple; añadir `<origen>/mi-zona` a las Redirect URLs. Apple es obligatorio en iOS si se ofrece login social.
- Invitados: pueden guardar favoritos; al iniciar sesión se fusionan con los de la cuenta (los ajustes locales solo se usan si la cuenta no tiene).
- Sincronización offline-first: la caché local es la fuente de lectura, cada escritura entra en una cola persistente (`syncQueue.ts`) y se envía al recuperar conexión. El servidor manda solo cuando la cola está vacía.
- Rutas: `/mi-zona`, `/mi-zona/favoritos`, `/mi-zona/colecciones[/id]`, `/mi-zona/ajustes` (idioma, tema, grupo de edad).
- Tests: unitarios con mocks (`tests/unit/userData.test.ts`) y e2e en modo local (`e2e/myzone.spec.ts`).

## Fase 4 – Herramientas del entrenador

- Hub en `/herramientas` con tres herramientas; "Equipo y partido" llega en la Fase 5.
- **Pizarra táctica** (`/herramientas/pizarra`): SVG propio sin dependencias, con pointer events (táctil y ratón). Jugadores, rivales, porteros, comodines, conos, balón y portería; flechas (pase, desmarque, conducción, disparo) y zonas de color; deshacer/rehacer (botones y Ctrl+Z / Ctrl+Y); plantillas de campo F11, F8, F7 y medio campo; exportar PNG. Lógica pura en `app/utils/board.ts` y `history.ts`; dibujo en `TacticalBoard.vue` (reutiliza `DiagramItemShape.vue` y el motor de `diagram.ts`).
- **Constructor de sesiones** (`/herramientas/sesiones`): bloques de la biblioteca o propios, duración editable y total, reordenar, notas, guardado automático. **Exportar PDF** = vista de impresión (`window.print`; la navegación se oculta con `print:hidden`); **Compartir** = Web Share con resumen en texto.
- **Cronómetro** (`/herramientas/cronometro`): intervalos (trabajo/descanso/rondas) o bloques de una sesión guardada (`?sesion=<id>`); aviso sonoro y vibración a los 3 s y en cada cambio. La máquina de estados es pura (`app/utils/timer.ts`) y se basa en tiempo real transcurrido, no en contar ticks.
- **Persistencia**: pizarras y sesiones son "documentos" (`ToolDocsRepository` en `app/services/`), con el mismo modelo offline-first que la Fase 3 (local + cola de sincronización + Supabase). Migración: `supabase/migrations/20260201000000_tool_documents.sql` (RLS por usuario). Los documentos de invitado se fusionan al iniciar sesión.
- **Plataforma**: `composables/platform/usePlatformFiles.ts` (guardar archivo, compartir, imprimir) y `usePlatformFeedback.ts` (sonido y vibración), con adaptadores web y nativos (Share, Filesystem, Haptics).
- Tests: unitarios de historial, pizarra, sesión, cronómetro y repositorios (`tests/unit/tools.test.ts`) y e2e (`e2e/tools.spec.ts`).

## Fase 5 – Equipo y partido

- Hub en `/herramientas/equipo` con tres secciones (navegación `TeamNav`):
  - **Plantilla** (`/herramientas/equipo`): jugadores con nombre, dorsal y posición; ordenados porteros primero. Muestra el % de asistencia de cada uno.
  - **Entrenamientos** (`/herramientas/equipo/entrenamientos[/id]`): fecha, pasar lista (presente / ausente / justificado, o "todos presentes"), recuento y notas. Guardado automático.
  - **Partidos** (`/herramientas/equipo/partidos[/id]`), en tres pestañas:
    - _Convocatoria_: convocados y hasta 11 titulares.
    - _Partido_: reloj con pausa (persistido, sobrevive a recargas), marcador, eventos (nota, gol, gol en contra, cambio, amarilla, roja, lesión, roja al rival) con minuto editable, cronología, jugadores en campo y banquillo. Al registrar una roja propia, una lesión o un gol en contra se **sugiere una guía de imprevistos** buscando por texto en el contenido (`match-situations`) con el término de `tools.team.suggestionQuery.*`, así cada idioma busca con sus palabras.
    - _Informe_: resultado, goleadores, tarjetas, cambios, lesiones, notas clave y valoración libre; imprimir (`window.print`) o compartir texto.
- Persistencia: reutiliza `tool_documents` con los nuevos `kind` `squad` (una por usuario), `training` y `match`; mismo modelo offline-first y fusión de invitado. La migración `20260301000000_tool_documents_team_kinds.sql` solo amplía el `check` de `kind` (no hay tablas nuevas).
- Lógica pura y testeada en `app/utils/team.ts`; esquemas Zod en `app/types/tools.ts`.
- Tests: `tests/unit/team.test.ts` y `e2e/team.spec.ts`.

## Fase 6 – Offline, rendimiento y accesibilidad

- Caché PWA (`nuxt.config.ts`, `workbox`): el shell se precachea; el contenido (`/__nuxt_content/*`, la base SQLite en WASM) se cachea **bajo demanda** con `StaleWhileRevalidate`, de modo que lo visitado funciona sin conexión. `registerType: 'prompt'` + `UpdateBanner` avisa de nuevas versiones.
- Datos del usuario: cola offline existente + reintento con espera exponencial (`app/utils/backoff.ts`, `plugins/services.ts`) y al volver la conexión. `ConnectionStatus` (cabecera) muestra "Sin conexión" / cambios pendientes.
- Accesibilidad: enlace "Saltar al contenido", `<main id="main">`, contraste del color primario corregido (700/800 en claro), nombre accesible del logo y pizarra manejable con teclado (Tab elige pieza, flechas mueven, Mayús = salto grande, Supr borra).
- Auditoría: `e2e/a11y.spec.ts` (axe-core, WCAG 2.1 AA, viewport móvil) y `e2e/offline.spec.ts` (`context.setOffline`).
- Lighthouse: `npm run generate && npm run lighthouse` (móvil, Chrome/Edge local o `CHROME_PATH`). Inicio, pizarra y cronómetro: ≥ 95 en rendimiento y 100 en accesibilidad. `/ejercicios` (informativo) ronda 50 en rendimiento por cargar SQLite WASM con red simulada.

## Fase 7 – Empaquetado móvil (Capacitor)

- `capacitor.config.ts` (`appId: com.coachhub.app`, `webDir: .output/public`) y carpetas `android/` e `ios/`.
- Adaptadores en `app/composables/platform/` con fallback web: Preferences (`usePlatformStorage`), Haptics (`usePlatformFeedback`), Share + Filesystem (`usePlatformFiles`), Local Notifications (`usePlatformNotifications`, aviso de fin del cronómetro en segundo plano) y `useNativeShell` (Status Bar según tema, Splash, botón atrás de Android, deep links `coachhub://`, lógica en `app/utils/deepLink.ts`).
- Safe areas (`viewport-fit=cover` + `env(safe-area-inset-*)`) y gestos (sin overscroll, `touch-action: manipulation`).
- Scripts `cap:sync`, `cap:android`, `cap:ios`, `cap:assets`; iconos/splash provisionales en `resources/`.
- Guía de publicación: [docs/PUBLICACION.md](./PUBLICACION.md).

## Fase 8 · Backlog

Implementado: recomendaciones por edad, índice JSON de contenido (listados sin SQLite WASM), analítica anónima con consentimiento opt-in (ajustable en Mi zona → Ajustes), vídeo de ejercicios (`video:` en el frontmatter = id de YouTube) y valoración personal. Diseño y migraciones de comunidad, CMS, push y premium en [docs/FASE8.md](./FASE8.md).

## Pendiente y limitaciones conocidas

- Probar en emulador Android y simulador iOS (requieren Android Studio / Mac+Xcode; no verificado en este entorno).
- Iconos/splash definitivos y firma de release.
- Sign in with Apple si se activa OAuth social (ver guía).

- Rendimiento de las listas de contenido (Lighthouse ~50 en `/ejercicios`): generar un índice JSON ligero en build o precargar el WASM para evitar la base de datos en el primer render.
- Pizarra: mover/editar flechas y zonas ya dibujadas con ratón (con teclado solo se borran).
- Eliminar un jugador no lo quita de convocatorias/eventos pasados (se muestra como "Jugador eliminado").
- Estadísticas por temporada y alineación sobre la pizarra: backlog.
- La búsqueda de guías depende del idioma del contenido (hoy solo en español).

- Probar contra un proyecto Supabase real (los tests usan mocks/adaptador local).
- El grupo de edad se guarda pero aún no se usa para recomendaciones (Fase 8).
- Husky está configurado (`.husky/pre-commit`) pero requiere `git init`; commitlint (commits convencionales) no está añadido.
