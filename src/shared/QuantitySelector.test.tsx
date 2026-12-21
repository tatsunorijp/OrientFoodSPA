import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import { CartProvider } from '../features/cart/CartContext'
import { storageKey } from '../features/cart/cart'
import { products } from '../data/catalog'
import { QuantitySelector } from './QuantitySelector'

function renderSelector() {
  render(
    <CartProvider>
      <QuantitySelector product={products.find(({ id }) => id === 'mixed')!} />
    </CartProvider>,
  )
}
test('disables the increment button at 99 and updates storage', async () => {
  localStorage.setItem(storageKey, '{"mixed":98}')
  const user = userEvent.setup()
  renderSelector()
  const add = screen.getByRole('button', { name: 'Agregar Combo mixto' })
  await user.click(add)
  expect(add).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Quitar Combo mixto' })).toHaveFocus()
  expect(localStorage.getItem(storageKey)).toBe('{"mixed":99}')
})
test('keeps working when reads and writes throw', async () => {
  const user = userEvent.setup()
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  try {
    renderSelector()
    const remove = screen.getByRole('button', { name: 'Quitar Combo mixto' })
    expect(remove).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Agregar Combo mixto' }))
    expect(screen.getByRole('status')).toHaveTextContent('1')
    await user.click(remove)
    expect(remove).toBeDisabled()
  } finally {
    vi.restoreAllMocks()
  }
})
