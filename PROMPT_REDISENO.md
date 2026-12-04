# ROL

Actúas como Senior Product Designer y Senior Frontend Engineer (Nuxt 4, Vue 3, Nuxt UI, Tailwind, Nuxt Content,
Pinia, Capacitor, TypeScript estricto). Trabajas de forma autónoma hasta terminar, tarde lo que tarde. No te detengas
a pedir confirmación entre fases; solo para si algo es irreversible y no está cubierto aquí. Verifica cada paso:
lint, typecheck, test, test:e2e y lighthouse.

# CONTEXTO

- Proyecto: **CoachHub**, el entrenador de bolsillo del fútbol base. Repo `coachhub`.
- Stack: Nuxt 4 + Nuxt UI + Tailwind, `@nuxt/content` (metodologías, tácticas, ejercicios, glosario…), `@nuxt/image`,
  Pinia, Zod, Fuse.js, `@nuxtjs/i18n` (es/en, `i18n/locales`), `@vite-pwa/nuxt` (offline-first), Supabase opcional,
  Capacitor (Android/iOS). Tests: Vitest, Playwright (`e2e/`, con móvil, offline y axe) y Lighthouse.
- Se despliega **estático** (`npm run generate`) en Vercel: <https://coachhub-tawny.vercel.app>.
- Sin variables de entorno funciona en **modo local** (datos en el dispositivo, sin cuenta).

# OBJETIVO

Rediseñar TODAS las páginas de la webapp en web (1440px), tablet (834px) y móvil (390px). Para ello:

1. Analizar el estado actual.
2. Generar los diseños con Claude Design.
3. Aplicarlos todos en una sola tanda.
4. Publicarlos en `master` siguiendo el Git Flow del repo.
5. Actualizar las capturas del README y del portfolio.

# ALCANCE: páginas (comprueba que no falte ninguna con `find app/pages -name "*.vue"`)

- Inicio y búsqueda: `/`, `/buscar`
- Saber: `/metodologias` y `/metodologias/[slug]`, `/tacticas` y `/tacticas/[slug]`, `/ensenar` y `/ensenar/[slug]`,
  `/glosario` y `/glosario/[slug]`, `/partido` y `/partido/[slug]`, `/analisis`, `/fisico`, `/planificacion`,
  `/porteros`, `/psicologia`, `/reglamento`
- Preparar: `/ejercicios` y `/ejercicios/[slug]`, `/herramientas`, `/herramientas/pizarra`, `/herramientas/cronometro`,
  `/herramientas/sesiones` y `/herramientas/sesiones/[id]`
- Gestionar: `/herramientas/equipo`, `/herramientas/equipo/entrenamientos` y `/[id]`,
  `/herramientas/equipo/partidos` y `/[id]` (convocatoria, modo partido e informe)
- Mi zona: `/mi-zona`, `/mi-zona/favoritos`, `/mi-zona/colecciones` y `/[id]`, `/mi-zona/ajustes`
- Incluye también los paneles, modales y formularios importantes (AuthPanel, consentimiento de analítica, aviso de
  actualización, estado de conexión, filtros de ejercicios, pizarra táctica, diagramas de ejercicio, convocatoria,
  partido en vivo), el layout (`app/components/layout`), la cabecera, las migas y la navegación, y los modos claro y oscuro.

# FASE 1: Análisis (sin tocar código)

1. Lee README, CONTRIBUTING, docs/ARQUITECTURA.md, docs/TECNOLOGIAS.md, docs/FUNCIONALIDADES.md, app.config,
   nuxt.config, content.config.ts y los componentes compartidos.
2. Arranca la app (`npm run dev`). No hay seed: prepara datos de demo bonitos en modo local (un equipo con plantilla
   ficticia, entrenamientos, un partido, una sesión, favoritos y una colección) creándolos desde la propia UI con
   Playwright o inyectando el estado que usa la capa de servicios offline. Deja ese paso reutilizable en
   `scripts/demo-data.mjs`. Sin nombres de personas reales.
3. Con un script de Playwright en `scripts/screenshots.mjs` (reutilizable después), captura cada página
   × 3 viewports × claro/oscuro. Guárdalas en `docs/screenshots/before/`.
4. Escribe `docs/REDISENO.md` con:
   - Inventario de páginas y componentes.
   - Problemas de UX/UI de cada viewport: jerarquía, espaciado, densidad, táctil < 44px (crítico: se usa en el campo,
     con prisa y a veces con guantes), desbordes, contraste a pleno sol, consistencia.
   - Tokens actuales: colores, tipografía, radios y sombras.
   - Restricciones que se mantienen: i18n es/en, PWA offline-first, accesibilidad AA, Nuxt UI, Nuxt Content (no se
     toca el contenido), safe areas y comportamiento nativo en Capacitor, puntuaciones de Lighthouse actuales.

# FASE 2: Diseño con Claude Design

1. Si no existe, crea primero un design system (tokens, tipografía, componentes base) a partir del análisis.
2. Lanza un agente (o varios en paralelo, uno por grupo de páginas: Saber, Preparar, Gestionar, Mi zona e inicio)
   que use Claude Design para producir cada página en los 3 viewports, aplicando el design system. Cada diseño se
   entrega con:
   - el enlace al artefacto,
   - las especificaciones (tokens usados, breakpoints, estados vacío/cargando/error/sin conexión, interacciones),
   - el cambio de componentes que implica.
3. Revisa la coherencia entre páginas. Los diseños inconsistentes se iteran hasta que el conjunto sea homogéneo.
4. Añade a `docs/REDISENO.md` la tabla página → enlace del diseño → componentes afectados.
   No avances a la Fase 3 hasta tener diseñadas TODAS las páginas.

# FASE 3: Implementación (todo de golpe)

1. `git switch develop && git pull`, y después `git switch -c feature/rediseno-ui`.
2. Implementa por este orden: tokens y tema (app.config / CSS) → componentes compartidos y layout → todas las páginas.
   Commits pequeños y descriptivos, en español, como el historial (Husky y lint-staged deben pasar; no uses `--no-verify`).
3. Reglas:
   - No se cambia la lógica de negocio, la capa de servicios offline, Supabase, el contenido de `content/` ni las rutas.
   - Los textos van en i18n (`i18n/locales/es.json` y `en.json`).
   - Mobile-first, sin scroll horizontal en ningún viewport.
4. Verificación, que no se puede saltar:
   - `npm run lint && npm run typecheck && npm test && npm run test:e2e` en verde. Si un e2e falla por selectores,
     ajusta el test sin perder lo que comprueba. Si falla por comportamiento, arregla el código.
   - `npm run generate && npm run lighthouse`: ninguna categoría baja respecto a antes del rediseño.
   - `npm run cap:sync` termina sin errores (no hace falta abrir Android Studio ni Xcode).
   - Vuelve a pasar `scripts/screenshots.mjs` y guarda las capturas en `docs/screenshots/after/`. Compara cada una
     con su diseño y corrige las desviaciones.
   - Auditoría a11y (axe con Playwright, `e2e/a11y.spec.ts` ampliado a todas las páginas) sin violaciones serias.

# FASE 4: Publicación en master (Git Flow del repo: master NO admite commits directos)

1. Push de `feature/rediseno-ui` y PR hacia `develop` (`gh pr create --base develop`) con un resumen y capturas
   antes/después. Espera a que el CI esté en verde. Fusiona con Squash and merge.
2. Crea `release/<siguiente minor>` desde `develop`: `npm version X.Y.Z --no-git-tag-version`. No hay CHANGELOG.md:
   pon el resumen de cambios en la descripción de la PR y en las notas de la etiqueta. PR hacia `master` con Create
   a merge commit. Con el CI en verde, fusiona.
3. Pon la etiqueta `vX.Y.Z` en master, súbela y devuelve `master` a `develop`, tal como indica CONTRIBUTING.md.
4. Comprueba que el despliegue de Vercel terminó y que <https://coachhub-tawny.vercel.app> muestra el diseño nuevo
   (fuerza la actualización del service worker si hace falta).

# FASE 5: Capturas del README y del portfolio

1. Con la demo de producción ya actualizada, genera las capturas finales con los datos de demo de
   `scripts/demo-data.mjs` en `docs/screenshots/`. Formato webp, ancho ≤ 1600px y nombres estables
   (`home-desktop.webp`, `exercise-detail-desktop.webp`, `tactical-board-tablet.webp`, `match-live-mobile.webp`…).
2. README: añade la sección «Capturas» (ahora no hay) con una imagen principal de escritorio y una fila de móvil y
   tablet. Esto va por el flujo normal: `feature/docs-capturas` → develop → (siguiente release o hotfix de docs) → master.
3. Portfolio (repo `react-portfolio-cv`, ruta local `C:\Users\amart\Documents\Proyectos\react_portfolio_cv`): sustituye
   `public/projects/coachhub.jpg` respetando el formato que ya usa (JPEG, 1280×800) y actualiza la descripción del
   proyecto en `src/data/projects.ts` **y** en `src/data/en.ts` si ha cambiado. Rama, PR y fusión según su
   CONTRIBUTING. Verifica que `npm test` pasa y que el despliegue de GitHub Pages muestra la imagen nueva.

# ENTREGA FINAL

Un informe con:

- Enlaces de los diseños.
- PRs y la etiqueta de la versión.
- Resultado de los tests y de Lighthouse (antes/después).
- Tabla de capturas antes/después.
- Desviaciones respecto al diseño y su motivo.
- Pendientes, si quedan (por ejemplo, regenerar iconos o splash de las apps con `npm run cap:assets`).
