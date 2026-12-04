import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

test.use({ locale: 'es-ES' })

async function addPlayer(page: Page, name: string, number: string) {
  await page.getByTestId('player-name').fill(name)
  await page.getByTestId('player-number').fill(number)
  await page.getByTestId('player-submit').click()
  await expect(page.getByTestId('player-list').getByText(name)).toBeVisible()
}

async function seedSquad(page: Page) {
  await page.goto('/herramientas/equipo')
  await addPlayer(page, 'Ana López', '1')
  await addPlayer(page, 'Biel Soler', '9')
}

test('plantilla y asistencia: añade jugadores, pasa lista y ve el porcentaje', async ({ page }) => {
  await seedSquad(page)

  await page.getByTestId('team-nav-trainings').click()
  await page.getByTestId('training-name').fill('Martes táctico')
  await page.getByRole('button', { name: 'Crear entrenamiento' }).click()

  await page.getByTestId('mark-all-present').click()
  await expect(page.getByTestId('attendance-summary')).toContainText('2 presentes')
  await page.getByTestId('attendance-toggle').first().click()
  await expect(page.getByTestId('attendance-summary')).toContainText(
    '1 presentes · 0 justificados · 1 ausentes',
  )

  await page.reload()
  await expect(page.getByTestId('attendance-summary')).toContainText('1 ausentes')

  // Los detalles no llevan la navegación de equipo: se vuelve por el enlace «Volver».
  await page.getByRole('link', { name: 'Volver a Entrenamientos' }).click()
  await page.getByTestId('team-nav-squad').click()
  await expect(page.getByTestId('player-list')).toContainText('Asistencia 0%')
  await expect(page.getByTestId('player-list')).toContainText('Asistencia 100%')
})

test('partido: convoca, registra eventos, sugiere guía y genera el informe', async ({ page }) => {
  await seedSquad(page)

  await page.getByTestId('team-nav-matches').click()
  await page.getByTestId('match-rival').fill('CD Rival')
  await page.getByRole('button', { name: 'Crear partido' }).click()

  await page.getByTestId('callup-toggle').nth(0).click()
  await page.getByTestId('callup-toggle').nth(1).click()
  await page.getByTestId('starter-toggle').nth(0).click()
  await page.getByTestId('starter-toggle').nth(1).click()
  await expect(page.getByTestId('callup-count')).toContainText('2 convocados · 2/11 titulares')

  await page.getByTestId('match-tab-live').click()
  await page.getByTestId('match-start').click()
  await expect(page.getByTestId('match-clock')).toBeVisible()

  // Registro en dos toques: tipo de evento → jugador (en la hoja inferior en móvil).
  await page.getByTestId('event-type-goal').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Biel Soler/ })
    .click()
  await expect(page.getByTestId('match-score')).toHaveText('1 - 0')
  await expect(page.getByRole('status').filter({ hasText: 'Deshacer' })).toBeVisible()

  await page.getByTestId('event-type-red').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ana López/ })
    .click()
  const suggestion = page.getByTestId('match-suggestion')
  await expect(suggestion).toBeVisible()
  await expect(
    suggestion.getByRole('link', { name: 'Expulsión de un jugador propio' }),
  ).toBeVisible()
  await expect(page.getByTestId('event-list').getByText('Roja')).toBeVisible()

  await page.getByTestId('match-finish').click()
  await expect(page.getByTestId('report-result')).toHaveText('Victoria')
  await expect(page.getByTestId('report-score')).toContainText('1-0')
  await page.getByTestId('report-notes').fill('Buen partido')
  await page.waitForTimeout(600)

  await page.reload()
  await expect(page.getByTestId('report-result')).toHaveText('Victoria')
  await expect(page.getByTestId('report-notes')).toHaveValue('Buen partido')
})
