import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { applyDemoData, DEMO_IDS } from '../scripts/demo-data.mjs'

test.use({ locale: 'es-ES', viewport: { width: 412, height: 915 } })

// Todas las páginas, con los datos de demo (listas llenas, partido en juego…).
const routes = [
  '/',
  '/buscar?q=pressing',
  '/metodologias',
  '/metodologias/juego-de-posicion',
  '/tacticas',
  '/tacticas/sistema-433',
  '/ensenar',
  '/ensenar/feedback-eficaz',
  '/glosario',
  '/glosario/pressing',
  '/glosario/no-existe',
  '/partido',
  '/partido/ir-perdiendo',
  '/analisis',
  '/fisico',
  '/planificacion',
  '/porteros',
  '/psicologia',
  '/reglamento',
  '/ejercicios',
  '/ejercicios/rondo-4-vs-1',
  '/herramientas',
  `/herramientas/pizarra?id=${DEMO_IDS.board}`,
  '/herramientas/cronometro',
  '/herramientas/sesiones',
  `/herramientas/sesiones/${DEMO_IDS.session}`,
  '/herramientas/equipo',
  '/herramientas/equipo/entrenamientos',
  `/herramientas/equipo/entrenamientos/${DEMO_IDS.training}`,
  '/herramientas/equipo/partidos',
  `/herramientas/equipo/partidos/${DEMO_IDS.match}`,
  '/mi-zona',
  '/mi-zona/favoritos',
  '/mi-zona/colecciones',
  `/mi-zona/colecciones/${DEMO_IDS.collection}`,
  '/mi-zona/ajustes',
]

const VARIANTS = [
  { name: 'móvil', viewport: { width: 412, height: 915 }, theme: 'light', mobile: true },
  { name: 'escritorio', viewport: { width: 1440, height: 900 }, theme: 'light', mobile: false },
  { name: 'móvil oscuro', viewport: { width: 412, height: 915 }, theme: 'dark', mobile: true },
] as const

for (const variant of VARIANTS) {
  test.describe(`accesibilidad (${variant.name})`, () => {
    test.use({
      viewport: variant.viewport,
      colorScheme: variant.theme,
      isMobile: variant.mobile,
      hasTouch: variant.mobile,
    })
    test.beforeEach(async ({ context }) => {
      await applyDemoData(context, { theme: variant.theme })
    })
    for (const route of routes) {
      test(`WCAG 2.1 AA: ${route}`, async ({ page }) => {
        await page.goto(route)
        await expect(page.locator('main')).toBeVisible()
        await page.waitForLoadState('networkidle')
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        expect(
          violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([])
      })
    }
  })
}

test('la pizarra se maneja con teclado: mover y borrar una pieza', async ({ page }) => {
  await page.goto('/herramientas/pizarra')
  await page.getByTestId('tool-player').click()
  await page.getByTestId('board-canvas').click({ position: { x: 150, y: 150 } })
  const items = page.getByTestId('board-item')
  const before = await items.count()
  expect(before).toBeGreaterThan(0)
  const first = items.first()
  await first.focus()
  const boxBefore = await first.boundingBox()
  await page.keyboard.press('Shift+ArrowRight')
  const boxAfter = await items.first().boundingBox()
  expect(boxAfter!.x).toBeGreaterThan(boxBefore!.x)
  await items.first().focus()
  await page.keyboard.press('Delete')
  await expect(items).toHaveCount(before - 1)
})

test('el enlace de salto lleva al contenido principal', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Saltar al contenido' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})
