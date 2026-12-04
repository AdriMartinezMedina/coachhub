# Rediseño de la interfaz (diciembre de 2026)

Rediseño completo de la webapp en escritorio (1440 px), tablet (834 px) y móvil (390 px), modos claro y oscuro. Este
documento recoge el análisis previo, el sistema de diseño, la tabla de diseños y el resultado.

- Design system: [CoachHub · Design System](https://claude.ai/artifact/AGs3gAcJU3YaD34eLJNWd3) (Claude Design)
- Datos de demo reutilizables: [`scripts/demo-data.mjs`](../scripts/demo-data.mjs)
- Capturas reproducibles: [`scripts/screenshots.mjs`](../scripts/screenshots.mjs) →
  [`docs/screenshots/before/`](./screenshots/before/) y [`docs/screenshots/after/`](./screenshots/after/)

```bash
npm run generate
node scripts/screenshots.mjs --out docs/screenshots/after          # todas: 40 vistas × 3 viewports × 2 temas
node scripts/screenshots.mjs --only match-live --viewports mobile  # una sola
```

---

## 1. Inventario

### Páginas (38 rutas en `app/pages`)

| Área      | Rutas                                                                                                                                                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio    | `/`, `/buscar`                                                                                                                                                                                                                                          |
| Saber     | `/metodologias` `/metodologias/[slug]`, `/tacticas` `/tacticas/[slug]`, `/ensenar` `/ensenar/[slug]`, `/glosario` `/glosario/[slug]`, `/partido` `/partido/[slug]`, `/analisis`, `/fisico`, `/planificacion`, `/porteros`, `/psicologia`, `/reglamento` |
| Preparar  | `/ejercicios` `/ejercicios/[slug]`, `/herramientas`, `/herramientas/pizarra`, `/herramientas/cronometro`, `/herramientas/sesiones` `/herramientas/sesiones/[id]`                                                                                        |
| Gestionar | `/herramientas/equipo`, `/herramientas/equipo/entrenamientos` `/[id]`, `/herramientas/equipo/partidos` `/[id]` (convocatoria, partido en vivo, informe)                                                                                                 |
| Mi zona   | `/mi-zona`, `/mi-zona/favoritos`, `/mi-zona/colecciones` `/[id]`, `/mi-zona/ajustes`                                                                                                                                                                    |

### Componentes

| Tipo                | Componentes                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout y navegación | `layouts/default.vue` (barra lateral + barra inferior + hoja «Más»), `AppHeader`, `Breadcrumbs`, `TeamNav`                                                      |
| Contenido           | `ContentSectionList`, `ContentSectionDetail`, `SectionPlaceholder`, `ContentList`, `ContentCard`, `FilterBar`, `RelatedContent`, `RecommendedForYou`, `TagChip` |
| Ejercicios          | `ExerciseCard`, `ExerciseFilters`, `ExerciseDiagram`, `DiagramItemShape`, `ExerciseVideo`, `RatingStars`, `SaveActions` (modal de colección)                    |
| Herramientas        | `TacticalBoard`                                                                                                                                                 |
| Equipo y partido    | `MatchCallup`, `MatchLive`, `MatchReport`                                                                                                                       |
| Cuenta y sistema    | `AuthPanel`, `AnalyticsBanner`, `AnalyticsConsent`, `UpdateBanner`, `ConnectionStatus`                                                                          |
| Estados             | `EmptyState`, `ListSkeleton`                                                                                                                                    |

## 2. Problemas detectados (capturas en `docs/screenshots/before/`)

### Transversales

- **Táctil < 44 px (crítico).** Los `UButton`, `UInput` y `USelect` usan el tamaño `md` de Nuxt UI (≈ 32 px): filtros
  de ejercicios, buscador, selector de idioma, botones de tipo de evento del partido (≈ 28 px), colores de zona y
  herramientas de la pizarra (`size="sm"`), casillas de convocatoria (16 px), chips. En el campo, con guantes, fallan.
- **Contraste a pleno sol.** El texto secundario (`text-muted` = zinc-500, 4.8:1) se queda corto al sol; los badges
  `subtle` y los chips grises son muy pálidos. El tema oscuro usa zinc-900 sin matiz y el verde primario (grass-400)
  pierde identidad.
- **Navegación plana.** 15 secciones al mismo nivel en la barra lateral y en «Más»: no hay agrupación Saber / Preparar
  / Gestionar ni accesos a Pizarra, Sesiones, Cronómetro o Equipo. La barra lateral no marca subrutas como activas
  (en `/ejercicios/rondo-4-vs-1` no hay nada activo) y su borde se corta al hacer scroll.
- **Jerarquía débil.** Todas las cabeceras son `h1` 24 px + icono suelto; no se sabe a qué área pertenece la página.
  Tarjetas con borde fino sin fondo propio sobre fondo blanco: todo pesa igual.
- **Cabecera móvil saturada.** Buscador truncado («Buscar ejercic…») por el selector de idioma de 112 px.
- **Migas en móvil** ocupan una línea entera y se parten en rutas profundas (Equipo › Partidos › vs CD Ribera).
- **Consistencia.** Tres maneras de listar (tarjetas, filas con borde, badges), botones de acción en lugares
  distintos (arriba, abajo, en línea), `UCard` solo en algunas páginas, iconos de Ejercicios distintos en el menú
  (`dumbbell`) y en la cabecera (`clipboard-list`).

### Por viewport

| Viewport | Problemas                                                                                                                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1440     | Contenido limitado a `max-w-5xl` (1024 px) con mucho vacío a la derecha; artículos a ancho completo (líneas de > 110 caracteres); inicio = 14 baldosas iguales sin prioridad; pizarra pequeña respecto al espacio disponible.                               |
| 834      | Se comporta como un móvil ancho: barra inferior + listas a 2 columnas con huecos; formularios en fila que se parten de forma irregular (plantilla, partidos); el marcador del partido queda alineado a la izquierda con los botones lejos.                  |
| 390      | Los 7 filtros de ejercicios ocupan toda la primera pantalla; la barra de herramientas de la pizarra ocupa 4 filas; el modo partido obliga a hacer scroll para registrar un evento; ficha de ejercicio con estrellas y botones apilados antes del contenido. |

### Densidad y desbordes

- Sin scroll horizontal en ninguna página (comprobado), pero nombres largos de sesión/colección se cortan sin
  `truncate` en algunas filas y el `h1` de detalle salta a 3 líneas en móvil.
- Diagramas de ejercicio limitados a `max-w-2xl` aunque haya sitio.

## 3. Tokens actuales (antes)

| Familia    | Valor                                                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Colores    | `primary: grass` (escala Tailwind green; grass-800 en claro, grass-400 en oscuro), `neutral: zinc`, fondo blanco / zinc-900 |
| Tipografía | `system-ui`; h1 24–30 px 700, cuerpo 16 px, secundarios 14/12 px                                                            |
| Radios     | Nuxt UI por defecto (`--ui-radius: 0.25rem` → 6 px en controles, `rounded-lg` 8 px en tarjetas)                             |
| Sombras    | Ninguna salvo banners flotantes (`shadow-lg`)                                                                               |
| Espaciado  | `px-4 py-6`, `space-y-4/6`, `gap-2/3`                                                                                       |

## 4. Restricciones que se mantienen

- i18n es/en: todo texto nuevo en `i18n/locales/es.json` y `en.json`.
- PWA offline-first: sin fuentes web ni recursos remotos nuevos; fuente del sistema.
- Accesibilidad WCAG 2.1 AA (axe en `e2e/a11y.spec.ts`), enlace de salto, `aria-current`, foco visible.
- Nuxt UI 4 + Tailwind 4 como base; Nuxt Content sin cambios en `content/`.
- Rutas, lógica de negocio, capa de servicios offline y Supabase sin cambios.
- Safe areas (`env(safe-area-inset-*)`) y comportamiento nativo en Capacitor (barra de estado, atrás).
- Lighthouse: ninguna categoría baja respecto a antes (tabla en el apartado 7).

## 5. Sistema de diseño (después)

[CoachHub · Design System](https://claude.ai/artifact/AGs3gAcJU3YaD34eLJNWd3), implementado en
[`app/assets/css/main.css`](../app/assets/css/main.css) y [`app/app.config.ts`](../app/app.config.ts):

| Token               | Claro                                                                                    | Oscuro              | Uso                                          |
| ------------------- | ---------------------------------------------------------------------------------------- | ------------------- | -------------------------------------------- |
| `pitch` (primario)  | 700 `#0a7244`                                                                            | 400 `#3acb7f`       | Acciones, estado activo, enlaces             |
| `turf` (neutro)     | 50 `#f5f7f4` fondo · blanco superficie                                                   | 950 `#0a0f0c` · 900 | Fondos, bordes y texto con un punto de verde |
| `bib` (acento peto) | `#c8f03c` sobre `#1a2e05`                                                                | `#d4f75a`           | Solo «En vivo / En marcha»                   |
| `primary-soft`      | `#d3f8e0`                                                                                | `#0f2c1d`           | Baldosas de icono, estados seleccionados     |
| Radios              | 12 px controles · 16 px tarjetas · 24 px héroes                                          |                     |                                              |
| Objetivos táctiles  | 44 px mínimo · 56 px en uso en el campo (pasar lista, convocatoria, eventos, cronómetro) |                     |                                              |
| Tipografía          | Sistema; mono (`ui-monospace`) en relojes, marcadores, dorsales y cifras                 |                     |                                              |

Utilidades nuevas: `card`, `card-link` (+ `.stretched-link` para tarjetas enteras clicables), `eyebrow`, `icon-tile`,
`bg-primary-soft`, `shadow-card/raised`, `scroll-x`.

## 6. Diseños por página

| Grupo / páginas                                                                                     | Diseño (Claude Design)                                                | Componentes nuevos o rehechos                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout, Inicio, Buscar, Mi zona (favoritos, colecciones, detalle, ajustes)                          | [Inicio + Mi zona](https://claude.ai/artifact/FmzhMv1fkmciB45vYnRHG9) | `layout/AppSidebar`, `layout/AppTabBar` (hoja «Más»), `layout/NavLink`, `layout/AppLogo`, `AppHeader`, `PageHeader`, `StatTile`, `SettingsGroup`, `SegmentedControl`, `ConfirmDialog`, `home/AreaCard`, `AuthPanel`, banners                 |
| Saber: metodologías, tácticas, enseñar, glosario, imprevistos, detalle, secciones en preparación    | [Saber](https://claude.ai/artifact/S8NKJexyAvrB1eBu7SPBVp)            | `FilterBar` (hoja de filtros en móvil), `ContentSectionList` (pestañas de tácticas, índice A–Z, filas de imprevistos), `ContentSectionDetail` (ficha, índice, «Decisión recomendada»), `SectionPlaceholder`, `RelatedContent`, `ContentCard` |
| Preparar: ejercicios, detalle, herramientas, pizarra, cronómetro, sesiones                          | [Preparar](https://claude.ai/artifact/KgeeVH26Xtd9dm1Rvdcjt8)         | `ExerciseFilters`, `ExerciseCard` (miniatura del diagrama), `ExerciseDiagram` (modo miniatura), `NumberStepper`, `SessionTimeline`                                                                                                           |
| Gestionar: plantilla, entrenamientos, pasar lista, partidos, convocatoria, partido en vivo, informe | [Gestionar](https://claude.ai/artifact/U5M8QWzB4GKDNsqe4YV58S)        | `TeamNav` (segmentado), `team/TeamLayout`, `PlayerDorsal`, `DateTile`, `MatchCallup`, `MatchLive` (rejilla de eventos + registro en 2 toques + deshacer), `MatchPicker`, `MatchReport`                                                       |

## 7. Lighthouse (móvil, `npm run lighthouse`)

Lighthouse simula una red lenta y en esta máquina el FCP sale bimodal (0,9 s o 2,9–3,0 s según la pasada, también con
la versión anterior), así que se toma la **mejor de 5 pasadas**. «Antes» se midió por la mañana con la máquina en
reposo; «Antes (misma sesión)» es `develop` generado en un worktree y medido intercalado con la versión nueva.

| Ruta                       | Antes (rend./a11y/BP/SEO) | Antes, misma sesión | Después            |
| -------------------------- | ------------------------- | ------------------- | ------------------ |
| `/`                        | 95 / 100 / 96 / 90        | 95 / 100 / 96 / 90  | 95 / 100 / 96 / 90 |
| `/herramientas/pizarra`    | 93 / 100 / 96 / 90        | 94 / 100 / 96 / 90  | 94 / 100 / 96 / 90 |
| `/herramientas/cronometro` | 95 / 100 / 96 / 90        | 85 / 100 / 96 / 90  | 93 / 100 / 96 / 90 |
| `/ejercicios`              | 88 / 98 / 96 / 100        | 84 / 98 / 96 / 100  | 89 / 98 / 96 / 100 |

Accesibilidad, buenas prácticas y SEO no cambian. En rendimiento, el cronómetro queda 2 puntos por debajo de la
medición de la mañana pero por encima de la base medida en la misma sesión (85); el resto iguala o mejora.

Cambio de rendimiento incluido en el rediseño: los iconos se empaquetan en el cliente (`icon.clientBundle` en
`nuxt.config.ts`, 136 iconos, 39 KB sin comprimir). Antes se pedían a la API de Iconify al arrancar, lo que añadía una
petición externa y dejaba la app sin iconos sin conexión.

## 8. Desviaciones respecto a los diseños

- **Pizarra en móvil**: el diseño proponía girar el campo a vertical en 390 px. Se mantiene horizontal: girarlo cambia
  las coordenadas guardadas de las pizarras existentes (lógica de negocio) y la exportación PNG.
- **Formularios de Gestionar en móvil**: el diseño los abría en una hoja desde un botón de 56 px; se muestran en una
  tarjeta encima de la lista (un toque menos para la acción más frecuente y sin cambiar los flujos e2e).
- **Biblioteca de la sesión en móvil**: panel desplegable en la página en lugar de hoja, para poder seguir editando los
  bloques mientras se añaden ejercicios.
- **Hoja «Más»**: filas de 2/3 columnas en lugar de baldosas de 80 px y sin fila de Ajustes (ya está en Mi zona).
- **Buscar en móvil**: sin un segundo buscador en la página; se usa el de la barra superior.
- **`warning-soft` / `error-soft`**: se usan como `bg-warning/10` y `bg-error/10` (mismo resultado en ambos temas sin
  tokens nuevos).
- **Reloj del partido**: 22/28 px en lugar de 20 px del DS (legibilidad al sol), como proponía el propio diseño.
- **Cronómetro**: la pastilla de fase usa la etiqueta del tramo («Trabajo 1/5») que ya genera el plan de intervalos.

## 9. Verificación

| Comprobación                                 | Resultado                                                                                                |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run lint`                               | 0 errores; 2 avisos `vue/html-self-closing` en `<input />` (prettier reescribe la forma que pide ESLint) |
| `npm run typecheck`                          | sin errores                                                                                              |
| `npm test` (Vitest)                          | 57/57 (también en 0.9.2)                                                                                 |
| `npm run test:e2e` (Playwright)              | 128/128 en 0.9.0 y en 0.9.2 (incluye axe WCAG 2.1 AA en 36 rutas × móvil, escritorio y móvil oscuro)     |
| `npm run cap:sync`                           | sin errores ni cambios en los proyectos nativos                                                          |
| `npm run cap:assets` (0.9.2)                 | 100 recursos de Android y 13 de iOS regenerados con el logo nuevo                                        |
| Capturas después (`docs/screenshots/after/`) | 238 capturas webp (móvil, tablet y escritorio, claro y oscuro), ninguna con scroll horizontal            |

## 10. Publicación

| Versión | Fecha      | Contenido                                                                                                                                               | PR                                    |
| ------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 0.9.0   | 04/12/2026 | Rediseño completo de la interfaz e iconos empaquetados en el cliente                                                                                    | #5 → develop, #6 → master, #7 sync    |
| 0.9.1   | 04/12/2026 | Sección «Capturas» del README con 42 capturas de producción en [`docs/screenshots/`](./screenshots/) (14 vistas × 3 viewports, webp a 2x, máx. 1600 px) | #8 → develop, #9 → master, #10 sync   |
| 0.9.2   | 04/12/2026 | Iconos y splash de Android e iOS con el logo del rediseño (`npm run cap:assets`) y arreglo de «Sin guardar» en la pizarra                               | #11 → develop, #12 → master, #13 sync |

### 0.9.2 en detalle

- **Iconos y splash de las apps.** Las fuentes de `resources/` eran provisionales: un balón sobre el verde anterior
  (`#15803d`). Ahora usan el logo de la app: el trofeo de Lucide en blanco sobre `pitch-700` y, en modo oscuro, en
  `pitch-400` sobre `turf-950` (`icon.png` / `icon-dark.png` de 1024 px y `splash.png` / `splash-dark.png` de 2732 px).
  Con `npm run cap:assets` se regeneraron 100 recursos de Android, entre ellos el icono adaptativo, y 13 de iOS.
- **Pizarra: «Sin guardar» al abrir una pizarra guardada.** El fallo venía de antes del rediseño. El aviso solo
  comprobaba «no está vacía y no se acaba de guardar», así que cualquier pizarra abierta salía como pendiente. Ahora se
  compara con una instantánea de lo último guardado (nombre y datos), y deshacer hasta ese estado también quita el
  aviso. Además, al guardar una pizarra nueva, el cambio de URL (`?id=`) ya no la recarga, lo que antes borraba el aviso
  «Pizarra guardada». El e2e de la pizarra lo cubre y falla con el código anterior.

### Estado del despliegue

Producción (<https://coachhub-tawny.vercel.app>) muestra la 0.9.1. El despliegue de la 0.9.2 falló el 04/12 a las
17:08 porque Vercel limitó los despliegues de la cuenta durante 24 h («Deployment rate limited»). No es un fallo de
build: la CI, que incluye `npm run generate`, pasó. Hay una tarea programada de Windows («CoachHub - redesplegar
v0.9.2») que el 05/12 a las 18:00 despliega la etiqueta `v0.9.2` con la CLI de Vercel. Si la máquina está apagada a
esa hora, se lanza en cuanto vuelva a estar disponible.
