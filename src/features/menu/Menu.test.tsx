import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartProvider } from '../cart/CartContext'
import { Menu } from './Menu'
import { categories } from '../../data/catalog'

function renderMenu() {
  return render(
    <CartProvider>
      <Menu openCart={() => {}} />
    </CartProvider>,
  )
}

test('always displays the menu with independently collapsible categories', async () => {
  const user = userEvent.setup()
  const { container } = renderMenu()
  expect(screen.getByRole('searchbox')).toBeVisible()
  expect(screen.queryByRole('button', { name: /Explorá nuestro menú/ })).toBeNull()
  const summaries = Array.from(container.querySelectorAll('summary'))
  expect(summaries.map((summary) => summary.textContent)).toEqual(categories)
  for (const summary of summaries) {
    expect(summary).toBeVisible()
    expect(summary.querySelector('svg')).toBeInTheDocument()
    expect(summary.parentElement).not.toHaveAttribute('open')
  }
  await user.click(summaries[0])
  await user.click(summaries[1])
  await user.click(summaries[0])
  expect(summaries[0].parentElement).not.toHaveAttribute('open')
  expect(summaries[1].parentElement).toHaveAttribute('open')
})

test('keeps selected products when filtering and clearing a search', async () => {
  const user = userEvent.setup()
  const { container } = renderMenu()
  await user.click(container.querySelector('summary')!)
  await user.click(screen.getByRole('button', { name: 'Agregar Combo Mixto' }))
  const search = screen.getByRole('searchbox')
  await user.type(search, 'salmon')
  expect(screen.getByText('Sushi de salmón')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Entradas' }))
  expect(screen.getByText(/No encontramos/)).toBeVisible()
  await user.clear(search)
  await user.click(screen.getByRole('button', { name: 'Agregar Gyoza' }))
  expect(screen.getByRole('button', { name: /Ver mi pedido/ })).toHaveTextContent('G$ 130.000')
})
