import { test, expect, type Page } from '@playwright/test'

async function addProduct(page: Page, name: string) {
  const card = page
    .locator('#catalog article')
    .filter({ has: page.getByRole('heading', { name, exact: true }) })
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'start' }))
  await card.getByRole('button', { name: 'Agregar ' + name }).click()
}

async function startOrder(page: Page) {
  await page.getByRole('link', { name: 'Ver menú y hacer pedido' }).click()
  await addProduct(page, 'Combo mixto')
  await addProduct(page, 'Combo mixto')
  await addProduct(page, 'Gyoza')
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
  const ids = ['home', 'menu', 'how-to-order', 'location', 'faq', 'contact']
  expect(
    await page.locator('main > section').evaluateAll((nodes) => nodes.map((node) => node.id)),
  ).toEqual(ids)
  expect(
    await page
      .locator('header nav a')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
  ).toEqual(ids.map((id) => '#' + id))
  await expect(page.locator('#menu h2, #how-to-order h2')).toHaveText(['El menú.', '¿Cómo pedir?'])
  await expect(page.locator('#menu small')).toHaveText('Combos, sushi, platos calientes y más')
  await expect(page.locator('#location')).toContainText('De G$ 5.000 a G$ 15.000')
  await expect(page.locator('#catalog')).toBeVisible()
  await expect(page.locator('#catalog button[aria-expanded=true]')).toHaveText([
    'Combos',
    'Sushis',
    'Calientes',
    'Salsas',
  ])
  await expect(page.getByRole('searchbox')).toHaveCount(0)
  await expect(page.locator('#about, [href="#about"]')).toHaveCount(0)
  await expect(page.getByText(/Seleccioná las cantidades de cada plato/)).toHaveCount(0)
  await expect(page.locator('#catalog article img')).toHaveCount(21)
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
  await page.getByRole('link', { name: 'Ver menú y hacer pedido' }).click()
  await expect(page).toHaveURL(/#menu$/)
  await expect(page.locator('#menu h2')).toBeInViewport()
})
test('links the opening hours banner to the location section', async ({ page }) => {
  const banner = page.getByRole('link', { name: 'Curuguaty · Miércoles a Sábado de 19:00 a 22:00' })
  await expect(banner).toBeInViewport()
  await expect(banner).toContainText('↓')
  await banner.click()
  await expect(page).toHaveURL(/#location$/)
  await expect(page.getByRole('heading', { name: /Encontranos en/ })).toBeInViewport()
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
  test('keeps items until a valid ' + method + ' order opens WhatsApp', async ({ page }) => {
    await startOrder(page)
    await page.reload()
    const cart = page.getByRole('button', { name: 'Ver mi pedido (3)' })
    await cart.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('G$ 250.000')).toBeVisible()
    const submit = dialog.getByRole('button', { name: 'Pedir por WhatsApp' })
    await submit.click()
    await expect(dialog.getByLabel(/Nombre/)).toBeFocused()
    await dialog.getByLabel(/Nombre/).fill('Ana & José')
    const payment = dialog.getByRole('combobox')
    const change = dialog.getByLabel('¿Con cuánto vas a pagar? (opcional)', { exact: true })
    await expect(change).toHaveAttribute('placeholder', 'Ej.: G$ 150.000')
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
    expect(message).toContain('2 × Combo mixto')
    expect(message).toContain('1 × Gyoza')
    expect(message).toContain(`💰 *${amountLabel}:* G$ 250.000`)
    expect(message).toContain('👤 *Cliente:* Ana & José')
    expect(message).not.toContain('Dirección')
    if (method === 'pickup') {
      expect(message).toContain('🛵 *Modalidad:* Retiro')
      expect(message).toContain('💳 *Pago:* Efectivo')
      expect(message).toContain('💵 *Paga con:* G$ 5.500')
    } else {
      expect(message).toContain('🛵 *Modalidad:* Delivery')
      expect(message).toContain('💳 *Pago:* Transferencia')
      expect(message).not.toContain('Paga con')
    }
    expect(message).toContain('📝 *Observaciones:*\nSin salsa')
    await page.waitForURL('https://wa.me/**')
    await page.goBack()
    const emptyCart = page.getByRole('button', { name: 'Ver mi pedido (0)' })
    await expect(emptyCart).toBeVisible()
    await expect(dialog).not.toBeVisible()
    await expect(page.locator('#menu button[aria-haspopup]')).toHaveCount(0)
    await page.reload()
    await emptyCart.click()
    await expect(dialog.getByText('Todavía no agregaste productos.')).toBeVisible()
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
  await expect(page.getByRole('heading', { name: 'El menú.' })).toBeInViewport()
})

for (const width of [360, 390, 1280]) {
  test('scrolls a card at a time and keeps rows independent at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    const catalog = page.locator('#catalog')
    const combos = catalog.getByRole('button', { name: 'Combos', exact: true })
    const toggle = catalog.getByRole('button', { name: 'Sushis', exact: true })
    const sushi = catalog.getByRole('group', { name: 'Sushis' })
    const next = catalog.getByRole('button', { name: 'Siguiente en Sushis' })
    const previous = catalog.getByRole('button', { name: 'Anterior en Sushis' })
    const position = () => sushi.evaluate((el) => el.scrollLeft)
    await expect(catalog.getByRole('button', { name: 'Siguiente en Salsas' })).toHaveCount(
      width === 1280 ? 0 : 1,
    )
    await expect(catalog.getByRole('button', { name: 'Siguiente en Combos' })).toBeVisible()
    await expect(previous).toBeDisabled()
    const step = await sushi.evaluate(
      (row) =>
        row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left,
    )
    await next.click()
    await expect.poll(async () => Math.abs((await position()) - step)).toBeLessThanOrEqual(1)
    await expect(previous).toBeEnabled()
    await sushi.press('ArrowLeft')
    await expect(previous).toBeDisabled()
    await sushi.press('ArrowRight')
    await expect.poll(async () => Math.abs((await position()) - step)).toBeLessThanOrEqual(1)
    const saved = await position()
    await combos.press('Enter')
    await expect(combos).toHaveAttribute('aria-expanded', 'false')
    await expect(combos.locator('svg')).toHaveCSS('transform', 'none')
    await page.keyboard.press('Tab')
    await expect(toggle).toBeFocused()
    await toggle.press('Space')
    await expect(sushi).toHaveCount(0)
    await expect(next).toHaveCount(0)
    await toggle.press('Enter')
    await expect(toggle.locator('svg')).not.toHaveCSS('transform', 'none')
    await expect.poll(position).toBe(saved)
    await addProduct(page, 'Harumaki · 2 unidades')
    await expect.poll(position).toBe(saved)
    await sushi.evaluate((row) => (row.scrollLeft = row.scrollWidth))
    await expect(next).toBeDisabled()
    await expect(previous).toBeEnabled()
    await expect(page.locator('#menu button[aria-haspopup]')).toContainText('G$ 15.000')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await combos.click()
    await page.setViewportSize({ width: width === 1280 ? 390 : 1280, height: 844 })
    await expect(catalog.getByRole('button', { name: 'Siguiente en Salsas' })).toHaveCount(
      width === 1280 ? 1 : 0,
    )
  })
}

test('keeps photos static and uses one dialog through restoration and removal', async ({
  page,
}) => {
  const catalog = page.locator('#catalog')
  const order = page.locator('#menu button[aria-haspopup]')
  const header = page.locator('header button[aria-haspopup]')
  const dialog = page.locator('dialog')
  const footerPadding = () =>
    page.locator('footer').evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom))
  const emptyPadding = await footerPadding()
  await expect(order).toHaveCount(0)
  const first = catalog.getByRole('article').first()
  await first.locator('img').click()
  await first.getByRole('heading').click()
  await expect(dialog).not.toBeVisible()
  await expect(order).toHaveCount(0)
  for (const size of [2, 4, 6]) {
    await addProduct(page, 'Harumaki · ' + size + ' unidades')
    await expect(order).toBeInViewport()
    await expect(page.getByText(/agregado/i)).toHaveCount(0)
  }
  await expect(order).toHaveAccessibleName('3 Ver mi pedido G$ 83.000')
  await page.reload()
  await expect(order).toHaveAccessibleName('3 Ver mi pedido G$ 83.000')
  await expect(order).toHaveCSS('position', 'fixed')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(order).toBeInViewport()
  expect(await footerPadding()).toBeGreaterThan(emptyPadding)
  await order.click()
  await expect(dialog).toHaveCount(1)
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: /Quitar Harumaki/ })).toHaveCount(3)
  await dialog.getByRole('button', { name: 'Quitar Harumaki · 4 unidades' }).click()
  await page.keyboard.press('Escape')
  await expect(order).toBeFocused()
  await expect(order).toHaveAccessibleName('2 Ver mi pedido G$ 55.000')
  await header.click()
  await expect(dialog.getByText('G$ 55.000')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(header).toBeFocused()
  await order.click()
  for (const size of [2, 6])
    await dialog.getByRole('button', { name: 'Quitar Harumaki · ' + size + ' unidades' }).click()
  await expect(dialog.getByText('Todavía no agregaste productos.')).toBeVisible()
  await expect(order).toHaveCount(0)
  expect(await footerPadding()).toBe(emptyPadding)
  await page.keyboard.press('Escape')
  await expect(header).toBeFocused()
})
