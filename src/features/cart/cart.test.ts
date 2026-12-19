import { test } from 'vitest'
import assert from 'node:assert/strict'
import { cartReducer, readCart, saveCart, storageKey, summarize } from './cart'
import { money } from '../../config/restaurant'

test('uses current catalog prices and sums units', () => {
  const { count, subtotal, lines } = summarize({ mixed: 2, gyoza: 1, missing: 10 })
  assert.equal(count, 3)
  assert.equal(subtotal, 250000)
  assert.equal(money(subtotal), 'G$ 250.000')
  assert.deepEqual(
    lines.map((line) => line.amount),
    [220000, 30000],
  )
})
test('removes zero quantities and protects both limits', () => {
  assert.deepEqual(cartReducer({ mixed: 1 }, { id: 'mixed', delta: -1 }), {})
  assert.deepEqual(cartReducer({}, { id: 'mixed', delta: -1 }), {})
  assert.deepEqual(cartReducer({ mixed: 99 }, { id: 'mixed', delta: 1 }), { mixed: 99 })
  assert.deepEqual(cartReducer({}, { id: 'unknown', delta: 1 }), {})
})
test('discards corrupt data and preserves only valid IDs and quantities', () => {
  localStorage.setItem(storageKey, '{')
  assert.deepEqual(readCart(), {})
  localStorage.setItem(
    storageKey,
    JSON.stringify({ mixed: 2, gyoza: 100, katsu: -1, temaki: 0, hot: 1.5, nigiri: '2', other: 1 }),
  )
  const cart = readCart()
  assert.deepEqual(cart, { mixed: 2 })
  saveCart(cart)
  assert.equal(localStorage.getItem(storageKey), '{"mixed":2}')
})

test('keeps compatible saved items at current prices without substituting retired dishes', () => {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      mixed: 1,
      nigiri: 2,
      hot: 1,
      california: 1,
      sunset: 1,
      katsu: 1,
      'salmon-sushi': 1,
    }),
  )
  const cart = readCart()
  assert.deepEqual(cart, { mixed: 1, nigiri: 2 })
  assert.equal(summarize(cart).subtotal, 140000)
})
