import { expect, test } from '@playwright/test'

test.use({ locale: 'es-ES' })

test('el banner de consentimiento se puede rechazar y no reaparece', async ({ page }) => {
  await page.goto('/')
  const banner = page.getByTestId('analytics-consent')
  await expect(banner).toBeVisible()
  await page.getByTestId('analytics-decline').click()
  await expect(banner).toBeHidden()
  await page.reload()
  await expect(page.getByTestId('analytics-consent')).toBeHidden()
})
