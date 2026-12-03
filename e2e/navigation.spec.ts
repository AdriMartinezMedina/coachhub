import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('navega por la bottom nav en móvil', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Bienvenido, entrenador' })).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Navegación principal' })
    .getByText('Ejercicios')
    .click()
  await expect(page).toHaveURL(/\/ejercicios/)
  await expect(page.getByRole('heading', { name: 'Ejercicios' })).toBeVisible()
})
