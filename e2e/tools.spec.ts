import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('pizarra: dibuja, deshace, guarda y recupera tras recargar', async ({ page }) => {
  await page.goto('/herramientas/pizarra')
  const canvas = page.getByTestId('board-canvas')
  await expect(canvas).toBeVisible()

  await page.getByTestId('tool-player').click()
  await canvas.click({ position: { x: 100, y: 80 } })
  await canvas.click({ position: { x: 200, y: 120 } })
  await expect(page.getByTestId('board-item')).toHaveCount(2)

  await page.getByTestId('board-undo').click()
  await expect(page.getByTestId('board-item')).toHaveCount(1)
  await page.getByTestId('board-redo').click()
  await expect(page.getByTestId('board-item')).toHaveCount(2)

  await page.getByTestId('board-field').click()
  await page.getByRole('option', { name: 'Fútbol 7' }).click()

  await page.getByTestId('board-name').fill('Salida de balón')
  await page.getByTestId('board-save').click()
  await expect(page.getByText('Pizarra guardada')).toBeVisible()
  const unsaved = page.getByText('Sin guardar')
  await expect(unsaved).toHaveCount(0)

  await page.reload()
  await expect(page.getByTestId('board-name')).toHaveValue('Salida de balón')
  // Recién abierta, una pizarra guardada no tiene cambios pendientes.
  await expect(unsaved).toHaveCount(0)
  await page.getByTestId('board-name').fill('Salida de balón 2')
  await expect(unsaved).toHaveCount(1)
  await page.getByTestId('board-name').fill('Salida de balón')
  await expect(unsaved).toHaveCount(0)
  await expect(page.getByTestId('board-item')).toHaveCount(2)
})

test('pizarra: arrastra un jugador y dibuja flechas y zonas', async ({ page }) => {
  await page.goto('/herramientas/pizarra')
  const canvas = page.getByTestId('board-canvas')
  await canvas.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  let box = (await canvas.boundingBox())!
  const at = (fx: number, fy: number) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy })

  await page.getByTestId('tool-player').click()
  await canvas.click({ position: { x: box.width * 0.3, y: box.height * 0.5 } })
  // El clic puede desplazar la página (banner y barra de herramientas fijos abajo): se vuelve a medir.
  box = (await canvas.boundingBox())!
  const item = page.getByTestId('board-item')
  const before = (await item.boundingBox())!

  await page.getByTestId('tool-select').click()
  const from = at(0.3, 0.5)
  const to = at(0.6, 0.3)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
  const after = (await item.boundingBox())!
  expect(after.x).toBeGreaterThan(before.x + 20)

  await page.getByTestId('tool-pass').click()
  const a = at(0.2, 0.8)
  const b = at(0.7, 0.8)
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(b.x, b.y, { steps: 5 })
  await page.mouse.up()
  await expect(canvas.locator('line[marker-end]')).toHaveCount(1)

  await page.getByTestId('tool-zone').click()
  await page.mouse.move(a.x, a.y - 40)
  await page.mouse.down()
  await page.mouse.move(b.x, b.y - 90, { steps: 5 })
  await page.mouse.up()
  await expect(canvas.locator('rect[fill-opacity="0.3"]')).toHaveCount(1)
})

test('pizarra: exporta PNG', async ({ page }) => {
  await page.goto('/herramientas/pizarra')
  await page.getByTestId('tool-player').click()
  await page.getByTestId('board-canvas').click({ position: { x: 100, y: 80 } })
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('board-export').click(),
  ])
  expect(download.suggestedFilename()).toMatch(/\.png$/)
})

test('sesiones: añade ejercicios, calcula la duración y oculta la navegación al imprimir', async ({
  page,
}) => {
  await page.goto('/herramientas/sesiones')
  await page.getByTestId('session-new-name').fill('Martes sub-12')
  await page.getByRole('button', { name: 'Crear sesión' }).click()
  await expect(page.getByTestId('session-name')).toHaveValue('Martes sub-12')

  await page.getByTestId('library-toggle').click()
  await page.getByTestId('add-rondo-4-vs-1').click()
  await page.getByTestId('custom-title').fill('Charla final')
  await page.getByRole('button', { name: 'Añadir bloque propio' }).click()
  await expect(page.getByTestId('session-blocks').getByRole('listitem')).toHaveCount(2)

  await page.getByTestId('block-minutes-1').fill('20')
  await expect(page.getByTestId('session-total')).toContainText(/Duración total: \d+ min/)
  const total = await page.getByTestId('session-total').innerText()
  expect(total).toContain('min')

  await page.waitForTimeout(800)
  await page.reload()
  await expect(page.getByTestId('session-blocks').getByRole('listitem')).toHaveCount(2)

  await page.emulateMedia({ media: 'print' })
  await expect(page.getByTestId('session-print-view')).toBeVisible()
  await expect(page.getByRole('banner')).toBeHidden()
})

test('cronómetro: cuenta atrás por intervalos y reinicia', async ({ page }) => {
  await page.goto('/herramientas/cronometro')
  await page.getByTestId('timer-work').fill('30')
  await page.getByTestId('timer-rest').fill('10')
  await page.getByTestId('timer-rounds').fill('2')
  await expect(page.getByTestId('timer-clock')).toHaveText('00:30')

  await page.getByTestId('timer-toggle').click()
  await expect(page.getByTestId('timer-clock')).not.toHaveText('00:30')
  await page.getByTestId('timer-toggle').click()
  await page.getByTestId('timer-reset').click()
  await expect(page.getByTestId('timer-clock')).toHaveText('00:30')
})
