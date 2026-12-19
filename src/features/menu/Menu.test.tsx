import { test, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartProvider } from '../cart/CartContext'
import { storageKey } from '../cart/cart'
import { Menu } from './Menu'
import { categories, products } from '../../data/catalog'

function renderMenu() {
  const openCart = vi.fn()
  const view = render(
    <CartProvider>
      <Menu openCart={openCart} />
    </CartProvider>,
  )
  return { ...view, openCart, user: userEvent.setup() }
}

test('lists the 21 menu options once with their photos and portions', () => {
  renderMenu()
  expect(categories).toEqual(['Combos', 'Sushis', 'Calientes', 'Salsas'])
  expect(new Set(products.map(({ id }) => id)).size).toBe(21)
  expect(screen.getAllByRole('article')).toHaveLength(21)
  expect(screen.queryByRole('searchbox')).toBeNull()
  expect(new Set(products.map(({ image }) => image)).size).toBe(19)
  expect(screen.queryByRole('button', { name: /Quitar/ })).toBeNull()
  const rows = screen.getAllByRole('group')
  expect(rows.map((row) => row.getAttribute('aria-label'))).toEqual([
    'Combos',
    'Sushis',
    'Calientes',
    'Salsas',
  ])
  expect(rows.map((row) => within(row).getAllByRole('article').length)).toEqual([4, 6, 9, 2])
  expect(within(rows[0]).getByText('20 piezas de Top Hot')).toBeVisible()
  expect(within(rows[1]).getAllByText('8 unidades')).toHaveLength(4)
  expect(within(rows[2]).getAllByText('9 a 10 unidades')).toHaveLength(2)
  expect(within(rows[2]).getAllByText(/Cada porción incluye 1 salsa agridulce/)).toHaveLength(3)
  expect(within(rows[3]).getAllByText('G$ 8.000')).toHaveLength(2)
  expect(within(rows[1]).getByText('Nigiri sushi')).toBeVisible()
  expect(within(rows[1]).getByText('Temaki')).toBeVisible()
  expect(within(rows[2]).getByText('Mini Katsu Temaki')).toBeVisible()
})

test('toggles each row independently with a keyboard and keeps the same cards', async () => {
  const { user } = renderMenu()
  const buttons = screen.getAllByRole('button', { expanded: true })
  expect(buttons).toHaveLength(4)
  const rows = screen.getAllByRole('group')
  for (const [index, button] of buttons.entries()) {
    expect(button).toHaveAttribute('aria-controls', rows[index].id)
    button.focus()
    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(rows[index].parentElement).toHaveAttribute('inert')
    expect(rows[index + 1]?.parentElement?.hasAttribute('inert')).toBeFalsy()
  }
  for (const [index, button] of buttons.entries()) {
    button.focus()
    await user.keyboard(' ')
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(rows[index].parentElement).not.toHaveAttribute('inert')
    expect(rows[index]).toBeInTheDocument()
  }
})

test('keeps Harumaki portions independent and restores the floating order from storage', async () => {
  const { user, unmount } = renderMenu()
  const order = () => screen.queryByRole('button', { name: /Ver mi pedido/ })
  expect(order()).toBeNull()
  const cards = within(screen.getByRole('group', { name: 'Calientes' }))
    .getAllByRole('article')
    .slice(-3)
  expect(cards.map((card) => card.querySelector('h3')?.textContent)).toEqual([
    'Harumaki · 2 unidades',
    'Harumaki · 4 unidades',
    'Harumaki · 6 unidades',
  ])
  expect(new Set(cards.map((card) => card.querySelector('img')!.src)).size).toBe(1)
  expect(new Set(cards.map((card) => card.querySelector('p')!.textContent)).size).toBe(1)
  await user.click(cards[0].querySelector('img')!)
  await user.click(within(cards[0]).getByRole('heading'))
  expect(order()).toBeNull()
  for (const card of cards) {
    await user.click(within(card).getByRole('button', { name: /Agregar/ }))
    expect(within(card).getByRole('status')).toHaveTextContent('1')
  }
  expect(screen.queryByText(/agregado/i)).toBeNull()
  expect(order()).toHaveAccessibleName('3 Ver mi pedido G$ 83.000')
  await user.click(within(cards[1]).getByRole('button', { name: /Quitar/ }))
  expect(within(cards[1]).getByRole('button', { name: /Agregar/ })).toHaveFocus()
  expect(order()).toHaveAccessibleName('2 Ver mi pedido G$ 55.000')
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({
    'spring-rolls-2': 1,
    'spring-rolls-6': 1,
  })
  unmount()
  const { openCart } = renderMenu()
  expect(order()).toHaveAccessibleName('2 Ver mi pedido G$ 55.000')
  await user.click(order()!)
  expect(openCart).toHaveBeenCalledOnce()
  for (const remove of screen.getAllByRole('button', { name: /Quitar/ })) await user.click(remove)
  expect(order()).toBeNull()
})
