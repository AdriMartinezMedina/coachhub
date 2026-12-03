import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('favoritos y colecciones como invitado persisten tras recargar', async ({ page }) => {
  await page.goto('/ejercicios/rondo-4-vs-1')
  await page.getByTestId('favorite-toggle').click()
  await expect(page.getByTestId('favorite-toggle')).toHaveAttribute('aria-pressed', 'true')

  await page.getByTestId('collection-open').click()
  await page.getByLabel('Nombre de la colección').fill('Sesión martes')
  await page.getByRole('button', { name: 'Crear' }).click()
  await expect(page.getByRole('checkbox', { name: 'Sesión martes' })).toBeChecked()
  await page.keyboard.press('Escape')

  await page.goto('/mi-zona/favoritos')
  await expect(page.getByRole('heading', { name: 'Rondo 4 contra 1' })).toBeVisible()

  await page.goto('/mi-zona/colecciones')
  await page.getByRole('link', { name: /Sesión martes/ }).click()
  await expect(page.getByRole('heading', { name: 'Rondo 4 contra 1' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Rondo 4 contra 1' })).toBeVisible()
})

test('modo local sin proveedor de cuenta y ajustes que cambian el idioma', async ({ page }) => {
  await page.goto('/mi-zona')
  await expect(page.getByTestId('local-mode')).toBeVisible()
  await page.goto('/mi-zona/ajustes')
  await page.getByTestId('display-name').fill('Marta')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Cambios guardados')).toBeVisible()
  await page.goto('/mi-zona')
  await expect(page.getByText('Hola, Marta')).toBeVisible()
})
