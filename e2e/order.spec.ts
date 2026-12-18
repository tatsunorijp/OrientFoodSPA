import { test, expect, type Page } from '@playwright/test'

async function startOrder(page: Page) {
  await page.getByRole('link', { name: 'Ver menú y hacer pedido' }).click()
  await page.locator('#catalog summary').filter({ hasText: 'Combos' }).click()
  const add = page.getByRole('button', { name: 'Agregar Combo Mixto' })
  await add.click()
  await add.click()
  await page.getByRole('button', { name: 'Entradas', exact: true }).click()
  await page.getByRole('button', { name: 'Agregar Gyoza' }).click()
  await expect(page.getByRole('button', { name: 'Ver mi pedido (3)' })).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.route('https://wa.me/**', (route) =>
    route.fulfill({ contentType: 'text/plain', body: 'Intercepted locally' }),
  )
  await page.goto('/')
})

test('loads local assets, navigates and restores keyboard focus', async ({ page }) => {
  await expect(page.locator('h1')).toContainText('Japón')
  await expect(page.locator('#how-to-order h2, #menu h2')).toHaveText(['¿Cómo pedir?', 'El menú.'])
  await expect(page.locator('#location')).toContainText('De G$ 5.000 a G$ 15.000')
  await expect(page.locator('#catalog')).toBeVisible()
  await expect(page.locator('#catalog details[open]')).toHaveCount(0)
  await expect(page.locator('#catalog summary')).toHaveCount(5)
  await expect(page.locator('header a[href="#menu"]')).toHaveCount(1)
  await expect(page.locator('header img')).toHaveJSProperty('naturalWidth', 650)
  await page.locator('footer').scrollIntoViewIfNeeded()
  for (const img of await page.locator('img').all()) {
    await img.scrollIntoViewIfNeeded()
    await expect
      .poll(() => img.evaluate((node) => (node as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const cart = page.getByRole('button', { name: 'Ver mi pedido (0)' })
  await cart.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pedir por WhatsApp' })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(cart).toBeFocused()
  await page.getByRole('link', { name: 'Descubrí nuestros sabores' }).click()
  const firstCategory = page.locator('#catalog summary').first()
  await expect(firstCategory).toHaveText('Combos')
  const arrow = firstCategory.locator('svg')
  await expect(arrow).toHaveCSS('transform', 'none')
  await firstCategory.click()
  await expect(arrow).not.toHaveCSS('transform', 'none')
  await firstCategory.click()
  await expect(arrow).toHaveCSS('transform', 'none')
  await page.getByRole('searchbox').fill('salmon')
  await expect(page.getByText('Sushi de salmón', { exact: true })).toBeVisible()
})
test('uses Asuncion hours on a device in Japan', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T22:00:00Z'))
  await page.reload()
  await expect(page.getByText(/Dentro del horario/)).toBeVisible()
  await page.clock.setFixedTime(new Date('2026-12-17T01:00:00Z'))
  await page.reload()
  await expect(page.getByText(/Fuera del horario/)).toBeVisible()
})
for (const method of ['pickup', 'delivery'] as const) {
  test('persists three items and prepares ' + method + ' without sending', async ({ page }) => {
    await startOrder(page)
    await page.reload()
    const cart = page.getByRole('button', { name: 'Ver mi pedido (3)' })
    await cart.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('G$ 230.000')).toBeVisible()
    const submit = dialog.getByRole('button', { name: 'Pedir por WhatsApp' })
    await submit.click()
    await expect(dialog.getByLabel(/Nombre/)).toBeFocused()
    await dialog.getByLabel(/Nombre/).fill('Ana & José')
    const payment = dialog.getByRole('combobox')
    const change = dialog.getByLabel(/Cuánto vuelto/)
    await expect(dialog.locator('input[name="method"]:checked')).toHaveCount(0)
    await expect(payment).toHaveValue('')
    await expect(change).toBeDisabled()
    await submit.click()
    await expect(dialog.getByLabel('Retiro', { exact: true })).toBeFocused()
    await dialog.getByLabel('Delivery', { exact: true }).check()
    const locationHint = dialog.getByText(/compartinos tu ubicación por WhatsApp/i)
    await expect(locationHint).toBeVisible()
    await expect(dialog.getByLabel(/Dirección/)).toHaveCount(0)
    if (method === 'pickup') {
      await dialog.getByLabel('Retiro', { exact: true }).check()
      await expect(locationHint).toHaveCount(0)
    }
    await submit.click()
    const amountLabel = method === 'pickup' ? 'Total' : 'Subtotal'
    await expect(dialog.getByText(amountLabel, { exact: true })).toBeVisible()
    await expect(payment).toBeFocused()
    await payment.selectOption('cash')
    await expect(change).toBeEnabled()
    await expect(change).toHaveAttribute('inputmode', 'numeric')
    await change.pressSequentially('5500')
    await expect(change).toHaveValue('G$5.500')
    if (method === 'delivery') {
      await payment.selectOption('transfer')
      await expect(change).toBeDisabled()
      await expect(change).toHaveValue('')
    }
    await dialog.getByLabel(/Observaciones/).fill('Sin salsa')
    const request = page.waitForRequest('https://wa.me/**')
    await submit.click()
    const url = new URL((await request).url())
    expect(url.pathname).toBe('/595972515496')
    const message = url.searchParams.get('text')!
    expect(message).toMatch(/^🌸¡Hola, Orient Food!🌸/)
    expect(message).toContain(`💰 *${amountLabel}:* G$ 230.000`)
    expect(message).toContain('👤 *Cliente:* Ana & José')
    expect(message).not.toContain('Dirección')
    if (method === 'pickup') {
      expect(message).toContain('🛵 *Modalidad:* Retiro')
      expect(message).toContain('💳 *Pago:* Efectivo')
      expect(message).toContain('💵 *Vuelto:* G$ 5.500')
    } else {
      expect(message).toContain('🛵 *Modalidad:* Delivery')
      expect(message).toContain('💳 *Pago:* Transferencia')
      expect(message).not.toContain('Vuelto')
    }
    expect(message).toContain('📝 *Observaciones:*\nSin salsa')
    await page.waitForURL('https://wa.me/**')
    await page.goBack()
    await expect(cart).toBeVisible()
  })
}

test('opens navigation, follows section links and returns to the menu', async ({ page }) => {
  const toggle = page.getByRole('button', { name: 'Abrir navegación' })
  if (await toggle.isVisible()) {
    await toggle.click()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await toggle.click()
  }
  const navigation = page.getByRole('navigation')
  await navigation.getByRole('link', { name: 'Ubicación' }).click()
  await expect(page).toHaveURL(/#location$/)
  await expect(page.getByRole('heading', { name: /Encontranos en/ })).toBeInViewport()
  if (await toggle.isVisible()) await toggle.click()
  await navigation.getByRole('link', { name: 'Menú' }).click()
  await expect(page.locator('#catalog')).toBeVisible()
  const origin = page.locator('#catalog').getByRole('button', { name: 'Ver mi pedido' })
  await origin.click()
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
})
