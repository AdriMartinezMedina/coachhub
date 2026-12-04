// Capturas de todas las páginas × 3 viewports × claro/oscuro con datos de demo.
//
// Uso:
//   npm run generate
//   node scripts/screenshots.mjs --out docs/screenshots/after
// Opciones:
//   --out <dir>          carpeta de salida (por defecto docs/screenshots/after)
//   --base <url>         URL ya servida (p. ej. la de producción); si falta, sirve .output/public
//   --only <texto>       solo las capturas cuyo nombre contiene el texto (admite varios separados por coma)
//   --viewports a,b      desktop,tablet,mobile
//   --themes a,b         light,dark
//   --scale <n>          deviceScaleFactor (por defecto 1)
//   --format png|webp    formato de salida (por defecto webp, calidad 80)
//   --max-width <n>      reescala las capturas más anchas (por defecto sin límite)
//   --viewport-only      captura solo la pantalla visible, no la página entera
//   --resume             no repite las capturas que ya existen
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { applyDemoData, DEMO_IDS } from './demo-data.mjs'
import { serve } from './serve-static.mjs'

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .join(' ')
    .split('--')
    .filter(Boolean)
    .map((a) => {
      const [k, ...v] = a.trim().split(' ')
      return [k, v.join(' ') || 'true']
    }),
)

const PORT = Number(process.env.SCREENSHOTS_PORT ?? 3251)

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1194 },
  mobile: { width: 390, height: 844 },
}

const click = (testId) => async (page) => {
  await page.getByTestId(testId).first().click()
  await page.waitForTimeout(400)
}

/** name → ruta (+ acción opcional antes de capturar; `only` limita viewports). */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'search', path: '/buscar?q=presión' },
  { name: 'methodologies', path: '/metodologias' },
  { name: 'methodology-detail', path: '/metodologias/juego-de-posicion' },
  { name: 'tactics', path: '/tacticas' },
  { name: 'tactic-detail', path: '/tacticas/sistema-433' },
  { name: 'teaching', path: '/ensenar' },
  { name: 'teaching-detail', path: '/ensenar/feedback-eficaz' },
  { name: 'glossary', path: '/glosario' },
  { name: 'glossary-detail', path: '/glosario/pressing' },
  { name: 'match-situations', path: '/partido' },
  { name: 'match-situation-detail', path: '/partido/ir-perdiendo' },
  { name: 'analysis', path: '/analisis' },
  { name: 'fitness', path: '/fisico' },
  { name: 'planning', path: '/planificacion' },
  { name: 'goalkeepers', path: '/porteros' },
  { name: 'psychology', path: '/psicologia' },
  { name: 'rules', path: '/reglamento' },
  { name: 'exercises', path: '/ejercicios' },
  { name: 'exercises-filtered', path: '/ejercicios?cat=warmup&lvl=basic' },
  { name: 'exercise-detail', path: '/ejercicios/rondo-4-vs-1' },
  {
    name: 'exercise-collection-modal',
    path: '/ejercicios/rondo-4-vs-1',
    action: click('collection-open'),
    fullPage: false,
  },
  { name: 'tools', path: '/herramientas' },
  { name: 'tactical-board', path: `/herramientas/pizarra?id=${DEMO_IDS.board}` },
  { name: 'timer', path: '/herramientas/cronometro' },
  { name: 'sessions', path: '/herramientas/sesiones' },
  { name: 'session-detail', path: `/herramientas/sesiones/${DEMO_IDS.session}` },
  { name: 'team', path: '/herramientas/equipo' },
  { name: 'trainings', path: '/herramientas/equipo/entrenamientos' },
  { name: 'training-detail', path: `/herramientas/equipo/entrenamientos/${DEMO_IDS.training}` },
  { name: 'matches', path: '/herramientas/equipo/partidos' },
  {
    name: 'match-callup',
    path: `/herramientas/equipo/partidos/${DEMO_IDS.match}`,
    action: click('match-tab-callup'),
  },
  { name: 'match-live', path: `/herramientas/equipo/partidos/${DEMO_IDS.match}` },
  {
    name: 'match-report',
    path: `/herramientas/equipo/partidos/${DEMO_IDS.match}`,
    action: click('match-tab-report'),
  },
  { name: 'my-zone', path: '/mi-zona' },
  { name: 'favorites', path: '/mi-zona/favoritos' },
  { name: 'collections', path: '/mi-zona/colecciones' },
  { name: 'collection-detail', path: `/mi-zona/colecciones/${DEMO_IDS.collection}` },
  { name: 'settings', path: '/mi-zona/ajustes' },
  {
    name: 'nav-more',
    path: '/',
    only: ['mobile', 'tablet'],
    fullPage: false,
    action: async (page) => {
      await page.getByRole('button', { name: /^(Más|More)$/ }).click()
      await page.waitForTimeout(500)
    },
  },
]

export async function capture({
  out = 'docs/screenshots/after',
  base,
  only,
  viewports = Object.keys(VIEWPORTS),
  themes = ['light', 'dark'],
  scale = 1,
  type = 'webp',
  maxWidth,
  viewportOnly = false,
  resume = false,
} = {}) {
  mkdirSync(out, { recursive: true })
  const stop = base ? null : await serve(PORT)
  const baseURL = base ?? `http://localhost:${PORT}`
  const filters = only ? only.split(',') : null
  const browser = await chromium.launch()
  const files = []
  try {
    for (const vp of viewports) {
      for (const theme of themes) {
        const context = await browser.newContext({
          baseURL,
          viewport: VIEWPORTS[vp],
          deviceScaleFactor: scale,
          locale: 'es-ES',
          colorScheme: theme,
          hasTouch: vp !== 'desktop',
          isMobile: vp === 'mobile',
          serviceWorkers: 'block',
        })
        await applyDemoData(context, { theme })
        for (const p of PAGES) {
          const name = `${p.name}-${vp}${themes.length > 1 || theme === 'dark' ? `-${theme}` : ''}`
          if (filters && !filters.some((f) => name.includes(f))) continue
          if (p.only && !p.only.includes(vp)) continue
          if (resume && existsSync(join(out, `${name}.${type}`))) continue
          const page = await context.newPage()
          try {
            await page.goto(p.path, { waitUntil: 'networkidle' })
            await page.locator('main').waitFor()
            await page.waitForTimeout(700)
            if (p.action) await p.action(page)
            // Las animaciones de entrada no deben quedar a medias en la captura.
            await page.addStyleTag({
              content: '*,*::before,*::after{transition:none!important;animation:none!important}',
            })
            const overflow = await page.evaluate(
              () => document.documentElement.scrollWidth - window.innerWidth,
            )
            if (overflow > 0) console.warn('⚠ scroll horizontal', name, `${overflow}px`)
            const file = join(out, `${name}.${type}`)
            const png = await page.screenshot({
              fullPage: !viewportOnly && (p.fullPage ?? true),
              type: 'png',
            })
            let img = sharp(png)
            if (maxWidth) img = img.resize({ width: maxWidth, withoutEnlargement: true })
            writeFileSync(
              file,
              await (type === 'webp' ? img.webp({ quality: 80 }) : img.png()).toBuffer(),
            )
            files.push(file)
            console.log('✓', file)
          } catch (e) {
            console.error('✗', name, e.message.split('\n')[0])
          } finally {
            await page.close()
          }
        }
        await context.close()
      }
    }
  } finally {
    await browser.close()
    stop?.()
  }
  return files
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await capture({
    out: args.out,
    base: args.base,
    only: args.only,
    viewports: args.viewports?.split(','),
    themes: args.themes?.split(','),
    scale: args.scale ? Number(args.scale) : 1,
    type: args.format,
    maxWidth: args['max-width'] ? Number(args['max-width']) : undefined,
    viewportOnly: args['viewport-only'] === 'true',
    resume: args.resume === 'true',
  })
  process.exit(0)
}
