import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES', viewport: { width: 412, height: 915 } })

test('sin conexión: el contenido visitado y las herramientas siguen funcionando', async ({
  page,
  context,
}) => {
  await page.goto('/ejercicios')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  // Segunda carga ya controlada por el service worker: rellena la caché bajo demanda.
  await page.reload()
  await expect(page.locator('a[href*="/ejercicios/"]').first()).toBeVisible()
  await page.waitForLoadState('networkidle')

  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('a[href*="/ejercicios/"]').first()).toBeVisible()
  await expect(page.getByTestId('connection-status')).toContainText('Sin conexión')

  await page.goto('/herramientas/equipo')
  await page.getByTestId('player-name').fill('Ana Offline')
  await page.getByTestId('player-number').fill('7')
  await page.getByTestId('player-submit').click()
  await expect(page.getByTestId('player-list').getByText('Ana Offline')).toBeVisible()

  await context.setOffline(false)
  await expect(page.getByTestId('connection-status')).toHaveCount(0)
})
