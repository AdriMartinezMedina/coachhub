# Roadmap · CoachHub → producto profesional

> Documento vivo. Parte del estado real del repositorio (Fases 0–8 de la especificación inicial, [FUNCIONALIDADES.md](./FUNCIONALIDADES.md), [FASE8.md](./FASE8.md) y [PUBLICACION.md](./PUBLICACION.md)) y de un análisis de apps similares. Última revisión: 2026-11-28.

---

## 1. Punto de partida

### Lo que ya está bien resuelto

| Área            | Estado                                                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arquitectura    | Nuxt 4 SPA estática + Supabase tras una capa de servicios intercambiable (local/Supabase), offline-first con cola de sincronización y backoff.                            |
| Contenido       | Nuxt Content con colecciones tipadas (Zod): metodologías, tácticas, enseñar, imprevistos, glosario y 22 ejercicios con diagramas SVG generados desde JSON.                |
| Herramientas    | Pizarra táctica propia (deshacer/rehacer, teclado, PNG), constructor de sesiones, cronómetro por intervalos, plantilla, asistencia, convocatoria, modo partido e informe. |
| Calidad         | ESLint, Prettier, Vitest (11 suites), Playwright (9 specs, incluye axe-core y offline), Lighthouse, CI en GitHub Actions.                                                 |
| Plataforma      | PWA instalable, Capacitor (Android/iOS) con adaptadores nativos, deep links, safe areas.                                                                                  |
| Extras (Fase 8) | Recomendaciones por edad, índice JSON de contenido, analítica opt-in, vídeo de ejercicios, valoraciones locales.                                                          |

### Huecos que separan el proyecto de una web profesional

1. **Sin repositorio git**: Husky no actúa, la CI no se ejecuta y no hay historial ni ramas.
2. **6 secciones vacías** (`SectionPlaceholder`): Planificación, Físico, Porteros, Psicología, Análisis y Reglamento. Se ven en la navegación y transmiten "producto a medias".
3. **Volumen de contenido bajo** (≈5 entradas por sección, 22 ejercicios) y **solo en español**, aunque la UI está en dos idiomas.
4. **Identidad provisional**: icono `i-lucide-trophy`, iconos PWA/splash provisionales, fuentes del sistema, portada que es una rejilla de enlaces.
5. **SEO limitado**: `ssr: false` sirve HTML vacío; el contenido editorial, que es el principal motor de captación, no se indexa bien.
6. **Falta lo legal y de cuenta**: política de privacidad, términos, cookies, borrado de cuenta (obligatorio en App Store) y exportación de datos (RGPD).
7. **Sin observabilidad**: no hay monitorización de errores ni páginas `error.vue` / 404 propias.
8. **Sin probar contra Supabase real** ni en emulador/simulador.
9. **Deuda puntual**: `vue` y `vue-router` en `latest`, README que aún dice "Estado: Fase 0", e2e fuera de la CI, flechas y zonas de la pizarra no editables, jugadores eliminados que quedan huérfanos en partidos.

---

## 2. Benchmark: qué ofrecen las apps de referencia

| Referencia                        | Qué hace bien                                                                                           | Qué aprovechamos                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **The Coaching Manual**           | Currículo de sesiones por edad, biblioteca gratuita, mucho contenido curado.                            | Itinerarios por categoría de edad y "sesión lista para usar".         |
| **Sportplan**                     | Biblioteca de ejercicios muy grande con planificador.                                                   | Volumen y filtros; plantillas de sesión.                              |
| **TacticalPad**                   | Pizarra profesional, animaciones, exportación de vídeo.                                                 | Pizarra animada por fotogramas y export a vídeo/GIF.                  |
| **Onside Training / Coach Blitz** | Freemium: biblioteca gratis y planificador/campos/vídeo en Pro; gestor de cambios.                      | Modelo freemium claro y gestor de cambios con tiempos de juego.       |
| **Touchline Studio**              | Constructor de sesiones asistido por IA.                                                                | Generador de sesiones a partir de objetivo, edad, jugadores y tiempo. |
| **Squadra / Sphaira / SportEasy** | Roles de club (coordinador, entrenador), vista para jugadores y familias, convocatorias y comunicación. | Plan "Club" con varios equipos y staff, y confirmación de asistencia. |
| **Assistant Coach / Teamtag**     | Estadísticas por jugador y temporada, export PDF.                                                       | Estadísticas de temporada y minutos jugados.                          |

**Posicionamiento propuesto**: ser _el entrenador de bolsillo del fútbol base en español_. CoachHub junta tres cosas que en el mercado van separadas: **saber** (contenido riguroso por edad), **preparar** (pizarra + sesiones + planificación) y **gestionar** (equipo y partido), y además funciona sin conexión.

---

## 3. Principios del roadmap

- **Primero cerrar lo que se ve**: nada en la navegación debe llevar a un placeholder.
- **El contenido es el producto y el SEO**: cada pieza de contenido debe poder indexarse y compartirse.
- **Offline-first y la capa de servicios no se negocian**: toda funcionalidad nueva pasa por `services/` y `composables/platform/`.
- **Cada épica termina "lista para producción"**: tests, i18n, accesibilidad AA, modo oscuro, móvil y escritorio.
- Prioridad: **P0** bloqueante · **P1** necesario para lanzar · **P2** diferenciador · **P3** futuro.
- Esfuerzo: **S** ≤ 2 días · **M** ≤ 1 semana · **L** 2–3 semanas · **XL** > 3 semanas.

---

## 4. Horizontes

```
H0 Cimientos ─▶ H1 Identidad y contenido ─▶ H2 Lanzamiento público ─▶ H3 Herramientas pro ─▶ H4 Club y comunidad ─▶ H5 Negocio y escala
   (1–2 sem)         (4–6 sem)                  (2–3 sem)                (6–8 sem)              (6–8 sem)            (continuo)
```

---

### H0 · Cimientos de ingeniería (P0)

Objetivo: que cada cambio quede versionado, revisado y desplegado de forma automática.

| ID   | Tarea                                                                                                                                                 | Esfuerzo | Criterio de aceptación                                                                            |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| H0-1 | `git init`, rama `main` protegida, remoto en GitHub, commitlint (commits convencionales)                                                              | S        | Husky bloquea commits mal formados; la CI se ejecuta en cada PR.                                  |
| H0-2 | Fijar versiones de `vue`/`vue-router` (quitar `latest`), Renovate o Dependabot                                                                        | S        | `npm ci` reproducible; PRs automáticas de dependencias.                                           |
| H0-3 | CI completa: añadir Playwright (e2e + a11y), Lighthouse CI con presupuestos y caché de Playwright                                                     | M        | La PR falla si baja de 90 en rendimiento o de 100 en accesibilidad en las rutas clave.            |
| H0-4 | Entornos: `dev` / `staging` / `prod` con proyectos Supabase separados y despliegue estático (Cloudflare Pages, Netlify o Vercel) con _preview_ por PR | M        | Cada PR tiene una URL de previsualización; `main` despliega a staging y un tag `v*` a producción. |
| H0-5 | Validar Supabase real: aplicar migraciones, tests de RLS (pgTAP o script con dos usuarios)                                                            | M        | Un usuario no puede leer ni escribir filas ajenas en ninguna tabla.                               |
| H0-6 | Observabilidad: Sentry (web + Capacitor) con _source maps_, `error.vue` y 404 propios                                                                 | S        | Los errores llegan con versión y ruta; la 404 ofrece buscador y enlaces útiles.                   |
| H0-7 | Versionado semántico, `CHANGELOG.md` generado (release-please o changesets) y README actualizado                                                      | S        | El README describe el estado real y cada release tiene sus notas.                                 |

---

### H1 · Identidad visual y contenido completo (P1)

Objetivo: que la app tenga personalidad propia y que ninguna sección esté vacía.

#### H1-A · Sistema de diseño

| ID    | Tarea                                                                                                                                                                                  | Esfuerzo | Detalle                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| H1-A1 | Marca: nombre definitivo (comprobar dominio y tiendas), logotipo, isotipo para icono de app y favicon                                                                                  | M        | Sustituir `i-lucide-trophy`, `public/pwa-*.png` y `resources/*.svg`; ejecutar `cap:assets`. |
| H1-A2 | Tokens de diseño en `main.css`: paleta césped más un acento (p. ej. amarillo tarjeta o azul pizarra), radios, sombras, espaciados y escala tipográfica                                 | S        | Documentados en una página interna `/_design` (solo en desarrollo).                         |
| H1-A3 | Tipografía propia autoalojada (variable, p. ej. Inter, Geist o Manrope) incluida en el precache                                                                                        | S        | Sin peticiones externas; mantiene el modo offline.                                          |
| H1-A4 | Lenguaje visual futbolero: texturas de césped sutiles, líneas de campo como recurso gráfico, ilustraciones para estados vacíos y portadas por sección                                  | M        | `EmptyState`, cabeceras de sección y `ContentCard` con portada o ilustración generada.      |
| H1-A5 | Rediseño de la portada: hero con buscador, "Ejercicio del día", "Continúa donde lo dejaste", próximos entrenamientos y partidos, recomendaciones por edad y accesos rápidos            | M        | En móvil se ve lo útil sin hacer scroll; en escritorio usa dos columnas.                    |
| H1-A6 | Layout de escritorio: anchura máxima mayor en listados, rejillas de 3–4 columnas, panel lateral de filtros fijo y paleta de comandos (`UCommandPalette`, `⌘K`) para la búsqueda global | M        | La web aprovecha pantallas ≥ 1280 px.                                                       |
| H1-A7 | Microinteracciones: transiciones de página, _skeletons_ coherentes, _toasts_ de guardado y feedback háptico en acciones clave, respetando `prefers-reduced-motion`                     | S        | —                                                                                           |
| H1-A8 | Detalle de contenido "editorial": índice lateral (TOC), tiempo de lectura, nivel y edades destacados, compartir, imprimir y "siguiente lectura"                                        | M        | Aplica a `ContentSectionDetail` y a la ficha de ejercicio.                                  |

#### H1-B · Completar secciones

Para cada una: colección en `content.config.ts`, mapeo en `contentSections.ts`, listado y detalle, entrada en el índice JSON, buscador, sitemap y tests.

| ID    | Sección                    | Contenido mínimo de lanzamiento                                                               | Funcionalidad específica                                                        |
| ----- | -------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| H1-B1 | **Planificación**          | Temporada, mesociclo, microciclo (semana tipo por categoría), sesión tipo                     | Plantillas descargables (PDF) y botón "usar en el constructor de sesiones".     |
| H1-B2 | **Físico y prevención**    | Calentamientos, programa tipo FIFA 11+ (redacción propia), carga y recuperación, readaptación | Enlace directo de los ejercicios a la categoría `physical`.                     |
| H1-B3 | **Porteros**               | Técnica por bloques, juego con pies, ejercicios específicos                                   | Filtro rápido de ejercicios `goalkeeper`.                                       |
| H1-B4 | **Psicología y liderazgo** | Cohesión, confianza, presión, rol del capitán, familias                                       | Enlaces cruzados con "Enseñar".                                                 |
| H1-B5 | **Análisis y scouting**    | Análisis del rival, análisis propio, KPIs básicos                                             | Plantilla de informe de rival como documento de herramienta (`kind: scouting`). |
| H1-B6 | **Reglamento**             | Reglas clave, diferencias F7/F8/F11 por categoría, cambios recientes                          | Tabla comparativa y "reglamento rápido" para consultar en partido.              |

#### H1-C · Volumen y calidad del contenido

| ID    | Tarea                                                                                                                       | Esfuerzo | Meta                                           |
| ----- | --------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------- |
| H1-C1 | Guía editorial (tono, estructura, revisión técnica, fuentes, licencia de imágenes) en `docs/CONTENIDO.md`                   | S        | Todas las piezas siguen la misma plantilla.    |
| H1-C2 | Biblioteca de ejercicios: llegar a **150+** ejercicios equilibrados por categoría, edad y fase del juego, con progresiones  | XL       | Al menos 15 por categoría; todos con diagrama. |
| H1-C3 | Ampliar el campo `diagram` del esquema: zonas, numeración de fases y varias "escenas" por ejercicio                         | M        | Compatible con la pizarra (mismo motor).       |
| H1-C4 | Glosario: 80+ términos, con enlace automático del término al aparecer en otros textos                                       | M        | —                                              |
| H1-C5 | Itinerarios por edad ("Empiezo con benjamines": 10 piezas ordenadas)                                                        | M        | Uno por categoría, de prebenjamín a senior.    |
| H1-C6 | Contenido en inglés (al menos los ejercicios y el glosario) o, si no se traduce, ocultar el contenido no traducido y avisar | L        | Ninguna página mezcla idiomas sin aviso.       |
| H1-C7 | Revisión técnica por un entrenador titulado (UEFA B/A o nivel nacional) y sello "revisado por"                              | —        | Credibilidad y E-E-A-T para SEO.               |

---

### H2 · Lanzamiento público (P1)

Objetivo: abrir la web y las apps a usuarios reales cumpliendo lo legal y con buena visibilidad.

| ID    | Tarea                                                                                                                                                                                           | Esfuerzo | Criterio de aceptación                                                          |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| H2-1  | **SEO real**: build web con prerender (`ssr: true` + `nitro.prerender` del contenido) y build `ssr: false` para Capacitor, según una variable `BUILD_TARGET`                                    | L        | Las páginas de contenido sirven HTML completo; la build de Capacitor no cambia. |
| H2-2  | Datos estructurados (JSON-LD: `Article`, `HowTo` para ejercicios, `BreadcrumbList`, `DefinedTerm` para el glosario), Open Graph con imagen generada por ejercicio (diagrama en PNG), `hreflang` | M        | Validación sin errores en Rich Results Test.                                    |
| H2-3  | Landing de producto (`/app` o la portada sin sesión): propuesta de valor, capturas, enlaces a tiendas, preguntas frecuentes                                                                     | M        | —                                                                               |
| H2-4  | Páginas legales: privacidad, términos, cookies y aviso legal; enlace en ajustes y en el pie de página                                                                                           | S        | Exigido por Play y App Store.                                                   |
| H2-5  | **Gestión de cuenta**: borrar cuenta (Edge Function que elimina datos y usuario), exportar mis datos (JSON) y cambio de email                                                                   | M        | Cumple la guideline 5.1.1(v) de App Store y el RGPD.                            |
| H2-6  | Onboarding de 3 pasos: rol, categoría de edad y nombre del equipo (opcional), que alimenta las recomendaciones                                                                                  | S        | Se puede saltar; se edita en ajustes.                                           |
| H2-7  | Auth completa: Google + Sign in with Apple, plantillas de email con la marca, SMTP propio                                                                                                       | M        | Probado en web, Android e iOS.                                                  |
| H2-8  | Seguridad: CSP, cabeceras (HSTS, `Referrer-Policy`, `Permissions-Policy`), límites de tasa en Edge Functions, revisión de RLS                                                                   | S        | Nota A en securityheaders.com.                                                  |
| H2-9  | Apps nativas: pruebas en emulador y simulador, firma de release, fichas de tienda con capturas, pruebas cerradas en Play y TestFlight (ver `docs/PUBLICACION.md`)                               | L        | Builds aprobadas en ambas tiendas.                                              |
| H2-10 | Universal / App Links (`assetlinks.json`, `apple-app-site-association`) para que los enlaces web abran la app                                                                                   | S        | —                                                                               |
| H2-11 | Canal de feedback dentro de la app (formulario a Supabase o email) y página de "Novedades"                                                                                                      | S        | —                                                                               |

---

### H3 · Herramientas de nivel profesional (P2)

Objetivo: que las herramientas igualen o superen a las apps de pago especializadas.

#### Pizarra táctica

| ID    | Tarea                                                                                                                     | Esfuerzo |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| H3-P1 | Editar flechas y zonas ya dibujadas (mover extremos, curvar, cambiar tipo y color)                                        | M        |
| H3-P2 | Flechas curvas, líneas de pase con doble trazo, texto libre, numeración automática y equipos con colores personalizables  | M        |
| H3-P3 | **Animación por fotogramas** (posición A → B → C) con reproducción y exportación a GIF/MP4 (`MediaRecorder` sobre canvas) | L        |
| H3-P4 | Biblioteca de formaciones (cargar 1-4-3-3, 1-4-4-2… en F7, F8 y F11) y "alineación sobre pizarra" desde la convocatoria   | M        |
| H3-P5 | Modo presentación en pantalla completa para la charla (tablet en horizontal)                                              | S        |
| H3-P6 | Guardar una pizarra como ejercicio propio, con ficha completa y entrada en "Mis ejercicios"                               | M        |

#### Planificación y sesiones

| ID    | Tarea                                                                                                                                                                                                                              | Esfuerzo |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| H3-S1 | **Calendario de temporada**: vista mes/semana con entrenamientos, partidos y sesiones vinculadas, y export a iCal                                                                                                                  | L        |
| H3-S2 | Planificador de microciclo con objetivos por día y carga estimada (baja/media/alta) que se ve en un gráfico semanal                                                                                                                | M        |
| H3-S3 | Plantillas de sesión por edad y objetivo ("Alevín · Pase y desmarque · 75 min")                                                                                                                                                    | M        |
| H3-S4 | **Generador de sesiones asistido**: el entrenador indica objetivo, edad, jugadores, material y tiempo, y recibe una propuesta con ejercicios de la biblioteca. Empezar con reglas deterministas y valorar un LLM vía Edge Function | L        |
| H3-S5 | PDF de sesión real (no `window.print`): maquetación con diagramas, portada del club y QR a la sesión                                                                                                                               | M        |
| H3-S6 | Evaluación post-sesión (cumplimiento, RPE del grupo, notas) que alimenta las estadísticas                                                                                                                                          | S        |

#### Equipo y partido

| ID    | Tarea                                                                                                                     | Esfuerzo |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| H3-E1 | **Varios equipos por usuario** (selector de equipo activo)                                                                | M        |
| H3-E2 | Gestor de cambios con minutos jugados por jugador y avisos de reparto equitativo (clave en fútbol base)                   | M        |
| H3-E3 | Estadísticas de temporada: asistencia, minutos, goles, tarjetas y lesiones, con gráficos y export CSV/PDF                 | L        |
| H3-E4 | Ficha de jugador: datos, posiciones, evolución (valoraciones por área técnica, táctica, física y actitud), notas privadas | M        |
| H3-E5 | Arreglar la integridad referencial: archivar jugadores en lugar de borrarlos                                              | S        |
| H3-E6 | Compartir convocatoria (texto + imagen) por WhatsApp/Share con hora, lugar y lista                                        | S        |
| H3-E7 | Informe de partido en PDF con diagrama de alineación y cronología                                                         | M        |

---

### H4 · Club y comunidad (P2–P3)

Objetivo: pasar del entrenador individual al cuerpo técnico, al club y a la comunidad.

| ID   | Tarea                                                                                                                                                                | Esfuerzo | Notas                                                                      |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| H4-1 | **Equipos compartidos**: invitar a segundo entrenador o preparador (roles `owner`, `coach`, `viewer`); RLS por pertenencia al equipo                                 | L        | Requiere migrar `tool_documents` de "por usuario" a "por equipo".          |
| H4-2 | **Organización / club**: coordinador con varios equipos, metodología del club (currículo propio por categoría) y panel de seguimiento                                | XL       | Base del plan "Club".                                                      |
| H4-3 | Portal de familias y jugadores (solo lectura): calendario, convocatorias y confirmación de asistencia (RSVP)                                                         | L        | Cuidado con los datos de menores: consentimiento parental y datos mínimos. |
| H4-4 | Notificaciones push (FCM/APNs) para convocatorias, cambios de horario y recordatorios                                                                                | M        | Diseñado en `docs/FASE8.md`.                                               |
| H4-5 | **Comunidad**: publicar ejercicios propios, valoraciones agregadas, comentarios y moderación (tablas ya migradas en `20260401000000_phase8_analytics_community.sql`) | L        | Política de moderación, reportes y panel de moderador.                     |
| H4-6 | Perfiles públicos de entrenador (opcional) y colecciones públicas compartibles por enlace                                                                            | M        | —                                                                          |
| H4-7 | CMS editorial (Nuxt Studio o Decap sobre el repo) con flujo de revisión                                                                                              | M        | Para que redactores sin perfil técnico publiquen.                          |

---

### H5 · Negocio, crecimiento y escala (P3, continuo)

| ID   | Tarea                                                                                                                                                                                                                                                               | Notas                                                |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| H5-1 | **Modelo freemium**: gratis = todo el contenido, herramientas básicas y 1 equipo. **Pro** = varios equipos, animaciones y vídeo, PDF con marca, estadísticas, generador de sesiones y sincronización ilimitada. **Club** = organización, roles y portal de familias | En línea con lo que hacen Onside y Coach Blitz.      |
| H5-2 | Pagos: RevenueCat (iOS/Android) + Stripe (web) unificados en `app_metadata.premium` vía webhook                                                                                                                                                                     | Diseñado en `docs/FASE8.md`.                         |
| H5-3 | Paywall amable: prueba de 14 días y límites visibles sin bloquear el contenido                                                                                                                                                                                      | —                                                    |
| H5-4 | Analítica de producto: embudo (instalación → onboarding → primera sesión creada → 2.ª semana activo), retención D7/D30 y funcionalidades más usadas                                                                                                                 | Ampliar la lista blanca de eventos actual.           |
| H5-5 | Marketing de contenidos: blog o "ejercicio de la semana", newsletter, kit de prensa y vídeos cortos con la pizarra animada                                                                                                                                          | La pizarra animada (H3-P3) genera piezas para redes. |
| H5-6 | Localización a más idiomas (inglés completo, portugués, catalán…)                                                                                                                                                                                                   | Tras validar el mercado hispanohablante.             |
| H5-7 | Rendimiento a escala: paginación e índices en Supabase, imágenes optimizadas con `@nuxt/image` y CDN, presupuesto de bundle por ruta                                                                                                                                | —                                                    |

---

## 5. Métricas de éxito

| Tipo      | Métrica                                                                                    | Objetivo                   |
| --------- | ------------------------------------------------------------------------------------------ | -------------------------- |
| Calidad   | Lighthouse móvil (rendimiento / accesibilidad / buenas prácticas / SEO) en todas las rutas | ≥ 90 / 100 / 100 / 100     |
| Calidad   | Core Web Vitals (LCP / INP / CLS)                                                          | < 2,5 s / < 200 ms / < 0,1 |
| Calidad   | Sesiones sin errores (Sentry)                                                              | ≥ 99,5 %                   |
| Contenido | Ejercicios publicados / secciones con contenido                                            | 150+ / 13 de 13            |
| Producto  | Activación: usuarios que crean una sesión o pizarra en su primera semana                   | ≥ 40 %                     |
| Producto  | Retención semanal de entrenadores activos (W4)                                             | ≥ 25 %                     |
| Captación | Tráfico orgánico a páginas de contenido                                                    | Crecimiento mensual ≥ 15 % |
| Negocio   | Conversión a Pro (cuando aplique)                                                          | 3–5 % de usuarios activos  |
| Tiendas   | Valoración media                                                                           | ≥ 4,5                      |

---

## 6. Resumen priorizado (siguientes pasos)

1. **H0-1 → H0-7**: git, CI completa, entornos, Sentry y Supabase real. _Sin esto, el resto no es mantenible._
2. **H1-B**: rellenar las 6 secciones vacías (aunque sea con 3–5 piezas cada una).
3. **H1-A1, A3, A5**: marca, tipografía y nueva portada; es el mayor salto de percepción por esfuerzo.
4. **H2-1, H2-2, H2-4, H2-5**: SEO con prerender, legal y gestión de cuenta. Con esto ya se puede lanzar la web.
5. **H1-C2** en paralelo y de forma continua: volumen de ejercicios.
6. **H2-9**: publicación en tiendas.
7. **H3-P1, H3-E1, H3-E2, H3-S1**: las mejoras de herramientas con más demanda en fútbol base.
8. Decidir el modelo de negocio (H5-1) **antes** de H4, porque condiciona el modelo de datos por equipo y club.

---

## Fuentes del benchmark

- [The Coaching Manual · Best soccer coaching apps](https://content.thecoachingmanual.com/blog/best-soccer-coaching-apps)
- [LoveAdmin · Six of the best football coaching and tactics software 2026](https://loveadmin.com/coaching-and-development/six-of-the-best-football-coaching-and-tactics-software/)
- [Onside Training (App Store)](https://apps.apple.com/app/id6769756210) · [Coach Blitz](https://apps.apple.com/app/id6446609726) · [Touchline Studio](https://apps.apple.com/us/app/touchline-studio/id6757970508) · [Tactical board – Coach Board](https://apps.apple.com/app/id1555645807)
- [Squadra Base](https://apps.apple.com/us/app/squadra-base/id6746484887) · [Sphaira Tech](https://apps.apple.com/mx/app/sphaira-tech/id6745791142) · [SportEasy](https://apps.apple.com/es/app/sporteasy/id599931266) · [Assistant Coach Soccer](https://apps.apple.com/es/app/id478911833) · [Teamtag](https://apps.apple.com/dk/app/teamtag/id1555070784) · [Futapp Pro](https://apps.apple.com/bb/app/futapp-pro/id1659298966)
- [TFG UAB · App de gestión de equipos de fútbol base](https://ddd.uab.cat/pub/tfg/2021/tfg_131140/Informe_Final.pdf) · [TFG UPM · Prototipo para entrenadores](https://oa.upm.es/90254/1/TFG_IGNACIO_MARTIN_GONZALEZ.pdf)
