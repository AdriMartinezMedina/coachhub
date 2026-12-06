# Despliegue de CoachHub

## Web y PWA en Vercel

CoachHub es una SPA estática, así que Vercel solo sirve archivos (sin funciones). La configuración está en
[`vercel.json`](../vercel.json):

- Build: `npm run generate:web` (genera `.output/public`, el índice de contenido y `sitemap.xml`).
- `SITE_URL` (variable del proyecto en Vercel) se usa para generar el sitemap.
- Las rutas sin archivo propio caen en `index.html` (la SPA resuelve la ruta en el cliente).
- Cabeceras de seguridad y caché larga para los assets con hash.
- Cada push a `master` (al publicar una versión) despliega en producción. Las demás ramas no despliegan
  (`git.deploymentEnabled` en `vercel.json`): el plan Hobby permite 100 despliegues al día para toda la cuenta y el
  04/12/2026 las vistas previas lo agotaron. Para una vista previa puntual, `vercel` desde la CLI. Ver
  [CONTRIBUTING.md](../CONTRIBUTING.md).

Sin las variables de Supabase la web funciona en **modo local**: todo se guarda en el dispositivo y el inicio de
sesión aparece deshabilitado con un aviso.

### Variables de entorno

| Variable                        | Descripción                                             |
| ------------------------------- | ------------------------------------------------------- |
| `SITE_URL`                      | URL pública (sitemap)                                   |
| `NUXT_PUBLIC_SUPABASE_URL`      | URL del proyecto Supabase (opcional)                    |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública (anon/publishable) de Supabase (opcional) |

Para activar las cuentas: crea el proyecto en Supabase, aplica `supabase/migrations` (`supabase db push`), define las
dos variables y añade `<origen>/mi-zona` a las Redirect URLs de Auth.

## Apps nativas

El mismo build alimenta los proyectos de Capacitor (`npm run cap:sync`). La guía para compilar, firmar y publicar en
Google Play y App Store está en [PUBLICACION.md](./PUBLICACION.md).
