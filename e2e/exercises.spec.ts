import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('filtros combinables que persisten en la URL', async ({ page }) => {
  await page.goto('/ejercicios')
  await expect(page.getByText(/\d+ ejercicios/)).toBeVisible()
  // En móvil los filtros viven en una hoja inferior.
  await page.getByTestId('filters-open').click()
  await page.getByLabel('Jugadores', { exact: true }).fill('5')
  await page.getByRole('button', { name: 'Hasta 15 min' }).click()
  await expect(page).toHaveURL(/pl=5/)
  await expect(page).toHaveURL(/dur=15/)
  await page.getByRole('button', { name: /^Ver \d+ resultados?$/ }).click()
  await expect(page.getByRole('heading', { name: 'Rondo 4 contra 1' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Rueda de remates con diferentes pasadores' }),
  ).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Rondo 4 contra 1' })).toBeVisible()
  await page.getByTestId('filters-open').click()
  await expect(page.getByLabel('Jugadores', { exact: true })).toHaveValue('5')
  await page.getByRole('button', { name: /^Ver \d+ resultados?$/ }).click()

  await page.getByRole('button', { name: /Limpiar filtros/ }).click()
  await expect(page).not.toHaveURL(/pl=/)
})

test('detalle de ejercicio con ficha completa y diagrama SVG', async ({ page }) => {
  await page.goto('/ejercicios/rondo-4-vs-1')
  await expect(page.getByRole('heading', { level: 1, name: 'Rondo 4 contra 1' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Objetivo' })).toBeVisible()
  await expect(page.getByTestId('exercise-diagram')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Variantes' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Puntos de coaching' })).toBeVisible()
})

test('los ejercicios aparecen en el buscador global y 404 si no existe', async ({ page }) => {
  await page.goto('/buscar?q=rondo')
  await expect(page.getByRole('heading', { name: 'Ejercicios' })).toBeVisible()
  await page.goto('/ejercicios/no-existe')
  await expect(page.getByRole('heading', { name: 'Contenido no encontrado' })).toBeVisible()
})
