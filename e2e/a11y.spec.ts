import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES', viewport: { width: 412, height: 915 } })

const routes = [
  '/',
  '/ejercicios',
  '/buscar?q=pressing',
  '/herramientas',
  '/herramientas/pizarra',
  '/herramientas/cronometro',
  '/herramientas/equipo',
  '/mi-zona/ajustes',
]

for (const route of routes) {
  test(`accesibilidad WCAG 2.1 AA: ${route}`, async ({ page }) => {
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
