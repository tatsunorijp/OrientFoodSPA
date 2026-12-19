import { test } from 'vitest'
import assert from 'node:assert/strict'
import { orderUrl, type Details } from './order'
import { summarize } from '../cart/cart'

const summary = summarize({ mixed: 2, gyoza: 1 })
const details: Details = {
  name: ' José & Ana ',
  method: 'delivery',
  payment: 'transfer',
  notes: 'Salsa + limón 🌸',
}

test('encodes the full delivery message with cash amount and notes', () => {
  const url = new URL(orderUrl(summary, { ...details, payment: 'cash', changeAmount: 'G$5.500' })!)
  assert.equal(url.origin + url.pathname, 'https://wa.me/595972515496')
  assert.equal(
    url.searchParams.get('text'),
    `🌸¡Hola, Orient Food!🌸

👤 *Cliente:* José & Ana

📋 *Pedido:*
• 2 × Combo mixto — G$ 220.000
• 1 × Gyoza — G$ 30.000

💰 *Subtotal:* G$ 250.000
🛵 *Modalidad:* Delivery
💳 *Pago:* Efectivo
💵 *Paga con:* G$ 5.500
📝 *Observaciones:*
Salsa + limón 🌸`,
  )
})

test('omits empty notes and inapplicable cash amount without leaving labels or blank lines', () => {
  const url = new URL(
    orderUrl(summary, { ...details, method: 'pickup', notes: ' ', changeAmount: '5500' })!,
  )
  const message = url.searchParams.get('text')!
  assert.ok(
    message.endsWith('💰 *Total:* G$ 250.000\n🛵 *Modalidad:* Retiro\n💳 *Pago:* Transferencia'),
  )
  assert.doesNotMatch(message, /Subtotal|Paga con|Observaciones|Dirección|Delivery|\{\w+\}/)
})

test('leaves placeholder-like customer input and line breaks intact', () => {
  const notes = 'Sin salsa & limón\n{changeAmount} + {products} $&'
  const url = new URL(orderUrl(summary, { ...details, notes })!)
  assert.ok(url.searchParams.get('text')!.endsWith('📝 *Observaciones:*\n' + notes))
})

test('blocks empty orders and whitespace-only names', () => {
  assert.equal(orderUrl(summarize({}), details), null)
  assert.equal(orderUrl(summary, { ...details, name: ' ' }), null)
})

test('requires explicit fulfillment and payment choices', () => {
  assert.equal(orderUrl(summary, { ...details, method: '' }), null)
  assert.equal(orderUrl(summary, { ...details, payment: '' }), null)
})

test('includes the amount tendered only for cash and keeps the subtotal intact', () => {
  for (const changeAmount of ['10000', '10.000', 'G$ 10.000']) {
    const link = orderUrl(summary, { ...details, payment: 'cash', changeAmount })
    const text = new URL(link!).searchParams.get('text')!
    assert.ok(text.includes('💵 *Paga con:* G$ 10.000'))
    assert.ok(text.includes('💰 *Subtotal:* G$ 250.000'))
  }
  for (const order of [
    { ...details, changeAmount: '10000' },
    { ...details, payment: 'cash' as const, changeAmount: '' },
  ]) {
    const text = new URL(orderUrl(summary, order)!).searchParams.get('text')!
    assert.doesNotMatch(text, /Paga con/)
  }
})

test('rejects malformed change amounts instead of silently changing the value', () => {
  for (const changeAmount of ['-5', '1.5', '1,000', 'abc', '9'.repeat(20)]) {
    assert.equal(orderUrl(summary, { ...details, payment: 'cash', changeAmount }), null)
  }
})

test('lists each Harumaki portion on its own WhatsApp line', () => {
  const cart = { 'spring-rolls-2': 1, 'spring-rolls-4': 1, 'spring-rolls-6': 1 }
  const message = new URL(orderUrl(summarize(cart), details)!).searchParams.get('text')!
  assert.ok(
    message.includes(`• 1 × Harumaki · 2 unidades — G$ 15.000
• 1 × Harumaki · 4 unidades — G$ 28.000
• 1 × Harumaki · 6 unidades — G$ 40.000`),
  )
  assert.ok(message.includes('Subtotal:* G$ 83.000'))
  const remaining = new URL(
    orderUrl(summarize({ ...cart, 'spring-rolls-4': 0 }), details)!,
  ).searchParams.get('text')!
  assert.doesNotMatch(remaining, /Harumaki · 4 unidades/)
  assert.ok(remaining.includes('Subtotal:* G$ 55.000'))
})

test('keeps the two extra sauces and the two Hot products separate in the order', () => {
  const cart = { 'combo-hot': 1, 'hot-philadelphia': 1, roja: 2, tare: 1 }
  const message = new URL(orderUrl(summarize(cart), details)!).searchParams.get('text')!
  assert.ok(message.includes('• 1 × Combo Hot — G$ 100.000'))
  assert.ok(message.includes('• 1 × Hot Philadelphia — G$ 45.000'))
  assert.ok(message.includes('• 2 × Agridulce roja — G$ 16.000'))
  assert.ok(message.includes('• 1 × Agridulce Tare — G$ 8.000'))
  assert.ok(message.includes('Subtotal:* G$ 169.000'))
})
