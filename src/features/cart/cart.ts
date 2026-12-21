import { products } from '../../data/catalog'

export type Cart = Record<string, number>
export type Change = { id: string; delta: 1 | -1 }
export const storageKey = 'orient-food-cart'
export const maxQuantity = 99

export function cartReducer(cart: Cart, action: Change | 'clear'): Cart {
  if (action === 'clear') return {}
  const { id, delta } = action
  if (!products.some((product) => product.id === id)) return cart
  const current = cart[id] ?? 0
  const quantity = Math.max(0, Math.min(maxQuantity, current + delta))
  if (current === quantity) return cart
  const next = { ...cart }
  if (quantity) next[id] = quantity
  else delete next[id]
  return next
}

export function readCart(): Cart {
  const cart: Cart = {}
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return cart
    for (const { id } of products) {
      const value = saved[id]
      if (Number.isInteger(value) && value > 0 && value <= maxQuantity) cart[id] = value
    }
  } catch {
    /* Storage may be unavailable or contain malformed JSON. */
  }
  return cart
}

export function saveCart(cart: Cart) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart))
  } catch {
    /* The reducer keeps the in-memory cart usable. */
  }
}

export function summarize(cart: Cart) {
  const lines = products
    .filter((p) => cart[p.id] > 0)
    .map((product) => ({
      product,
      quantity: cart[product.id],
      amount: cart[product.id] * product.price,
    }))
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: lines.reduce((sum, line) => sum + line.amount, 0),
  }
}
export type Summary = ReturnType<typeof summarize>
