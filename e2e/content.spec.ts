import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('listado, detalle y contenido relacionado de metodologías', async ({ page }) => {
  await page.goto('/metodologias')
  await expect(page.getByRole('heading', { name: 'Periodización táctica' })).toBeVisible()
  await page.getByPlaceholder('Filtrar por texto').fill('restricciones')
  await expect(page.getByRole('heading', { name: 'Periodización táctica' })).toHaveCount(0)
  await page.getByRole('link', { name: /Enfoque basado en restricciones/ }).click()
  await expect(page).toHaveURL(/\/metodologias\/enfoque-restricciones/)
  await expect(page.getByRole('heading', { name: 'Idea central' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Contenido relacionado' })).toBeVisible()
})

test('buscador global agrupa resultados por sección', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('searchbox')
    .or(page.getByRole('textbox', { name: 'Buscador global' }))
    .fill('presión')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/buscar\?q=/)
  await expect(page.getByRole('heading', { name: 'Tácticas' })).toBeVisible()
})

test('detalle inexistente muestra 404', async ({ page }) => {
  await page.goto('/glosario/no-existe')
  await expect(page.getByRole('heading', { name: 'Contenido no encontrado' })).toBeVisible()
})
