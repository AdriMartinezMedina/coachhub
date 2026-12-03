# CoachHub

[![CI](https://github.com/AdriMartinezMedina/coachhub/actions/workflows/ci.yml/badge.svg)](https://github.com/AdriMartinezMedina/coachhub/actions/workflows/ci.yml)
![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)
![PWA](https://img.shields.io/badge/PWA-offline--first-5A0FC8)
![Capacitor](https://img.shields.io/badge/Capacitor-Android%20%7C%20iOS-119EFF)

**El entrenador de bolsillo del fútbol base.** Webapp para entrenadores de fútbol que junta **saber** (metodologías,
tácticas, pedagogía por edad, imprevistos de partido y glosario), **preparar** (22 ejercicios con diagramas, pizarra
táctica, constructor de sesiones y cronómetro) y **gestionar** (plantilla, asistencia, convocatoria, modo partido e
informe). Funciona sin conexión, como PWA instalable y como app Android/iOS con Capacitor.

🌐 **Demo:** [coachhub-tawny.vercel.app](https://coachhub-tawny.vercel.app) (modo local: no hace falta cuenta, los datos se
guardan en tu dispositivo).

## Documentación

| Documento                                            | Contenido                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| [docs/FUNCIONALIDADES.md](./docs/FUNCIONALIDADES.md) | Todas las funcionalidades, por fases (0–8)                   |
| [docs/TECNOLOGIAS.md](./docs/TECNOLOGIAS.md)         | Lenguajes, stack y herramientas                              |
| [docs/ARQUITECTURA.md](./docs/ARQUITECTURA.md)       | Carpetas, capa de servicios offline-first y decisiones (ADR) |
| [docs/DESPLIEGUE.md](./docs/DESPLIEGUE.md)           | Vercel, Supabase y variables de entorno                      |
| [docs/PUBLICACION.md](./docs/PUBLICACION.md)         | Compilar y publicar las apps en Google Play y App Store      |
| [docs/FASE8.md](./docs/FASE8.md)                     | Backlog: comunidad, CMS, push y premium                      |
| [docs/ROADMAP.md](./docs/ROADMAP.md)                 | Plan para pasar a producto                                   |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                 | Ramas (`master`, `develop`, `feature/*`) y cómo publicar     |

## Puesta en marcha

Requisitos: **Node ≥ 22.5** (Nuxt Content usa `node:sqlite`).

```bash
npm install
npm run dev              # http://localhost:3000
```

Sin variables de entorno funciona en modo local. Para cuentas y sincronización, copia `.env.example` a `.env` y
rellena las credenciales de Supabase (ver [DESPLIEGUE](./docs/DESPLIEGUE.md)).

## Scripts

| Script                                                        | Acción                                                                                    |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`                                                 | Servidor de desarrollo                                                                    |
| `npm run generate` / `generate:web`                           | Build estático en `.output/public` (con `SITE_URL`, también sitemap)                      |
| `npm run lint` / `lint:fix` / `format`                        | ESLint y Prettier                                                                         |
| `npm run typecheck`                                           | `nuxt typecheck` (vue-tsc)                                                                |
| `npm test`                                                    | Vitest (unitarios)                                                                        |
| `npm run test:e2e`                                            | Playwright en móvil, offline y accesibilidad (requiere `npx playwright install chromium`) |
| `npm run lighthouse`                                          | Auditoría Lighthouse (tras `generate`)                                                    |
| `npm run cap:sync` / `cap:android` / `cap:ios` / `cap:assets` | Apps nativas con Capacitor                                                                |

## Autor

**Adrián Martínez Medina** · [Portfolio](https://adrimartinezmedina.github.io/react-portfolio-cv/) ·
[GitHub](https://github.com/AdriMartinezMedina) · Licencia [MIT](./LICENSE)
