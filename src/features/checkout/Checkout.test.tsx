import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { copy } from '../../data/copy'
import { CartProvider } from '../cart/CartContext'
import { readCart, storageKey } from '../cart/cart'
import { Checkout } from './Checkout'

function renderCheckout() {
  localStorage.setItem(storageKey, '{"mixed":1}')
  const { container } = render(
    <CartProvider>
      <Checkout />
    </CartProvider>,
  )
  return {
    user: userEvent.setup(),
    form: container.querySelector('form')!,
    pickup: screen.getByRole('radio', { name: copy.pickup }),
    delivery: screen.getByRole('radio', { name: copy.delivery }),
    payment: screen.getByRole('combobox'),
    change: () => screen.getByPlaceholderText(copy.changeHint),
  }
}

test('starts with no fulfillment or payment choice and requires both', async () => {
  const { user, form, pickup, delivery, payment, change } = renderCheckout()
  expect(pickup).not.toBeChecked()
  expect(delivery).not.toBeChecked()
  expect(screen.queryByText(copy.pickupNote)).not.toBeInTheDocument()
  expect(payment).toHaveValue('')
  expect(change()).toBeDisabled()
  await user.type(screen.getByPlaceholderText(copy.nameHint), 'Ana')
  expect(pickup).toBeInvalid()
  expect(payment).toBeInvalid()
  await user.click(pickup)
  expect(form).toBeInvalid()
  await user.selectOptions(payment, 'transfer')
  expect(form).toBeValid()
  await user.click(delivery)
  expect(form).toBeValid()
  expect(form.elements.namedItem('address')).toBeNull()
  expect(screen.getByText(copy.deliveryLocation)).toBeVisible()
  await user.click(pickup)
  expect(screen.queryByText(copy.deliveryLocation)).not.toBeInTheDocument()
})

test('associates the first validation error with its control and clears it on correction', async () => {
  const { user, pickup, delivery, payment, change } = renderCheckout()
  const submit = screen.getByRole('button', { name: copy.submit })
  const name = screen.getByPlaceholderText(copy.nameHint)
  expect(screen.queryByRole('alert')).toBeNull()
  await user.click(submit)
  expect(name).toHaveFocus()
  expect(name).toHaveAttribute('aria-invalid', 'true')
  expect(name).toHaveAccessibleDescription(copy.requiredName)
  await user.type(name, 'Ana')
  expect(name).not.toHaveAttribute('aria-describedby')
  await user.click(submit)
  expect(pickup).toHaveFocus()
  expect(pickup).toHaveAccessibleDescription(copy.requiredMethod)
  expect(delivery).toHaveAccessibleDescription(copy.requiredMethod)
  await user.keyboard('{ArrowRight}')
  expect(delivery).toBeChecked()
  await user.click(submit)
  expect(payment).toHaveFocus()
  expect(payment).toHaveAccessibleDescription(copy.requiredPayment)
  await user.selectOptions(payment, 'cash')
  await user.type(change(), '0')
  await user.click(submit)
  expect(change()).toHaveFocus()
  expect(change()).toHaveAccessibleDescription(copy.invalidChange)
  await user.selectOptions(payment, 'transfer')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(change()).not.toHaveAttribute('aria-invalid')
  expect(readCart()).toEqual({ mixed: 1 })
})

test('clears the saved cart before leaving for WhatsApp only after validation', async () => {
  const { user, pickup, payment } = renderCheckout()
  const submit = screen.getByRole('button', { name: copy.submit })
  const name = screen.getByPlaceholderText(copy.nameHint)
  await user.click(pickup)
  await user.selectOptions(payment, 'transfer')
  await user.type(name, '   ')
  await user.click(submit)
  expect(name).toBeInvalid()
  expect(readCart()).toEqual({ mixed: 1 })

  await user.type(name, 'Ana')
  const assign = vi.fn((url: string) => ({ url: new URL(url), cart: readCart() }))
  const mockWindow = Object.create(window, { location: { value: { assign } } })
  const browser = vi.spyOn(globalThis, 'window', 'get').mockReturnValue(mockWindow)
  try {
    await user.click(submit)
    expect(assign).toHaveBeenCalledOnce()
    const { cart, url } = assign.mock.results[0].value
    expect(cart).toEqual({})
    expect(url.searchParams.get('text')).toContain('1 × Combo mixto')
    expect(submit).toBeDisabled()
  } finally {
    browser.mockRestore()
  }
})

test('shows the same amount as a total only for pickup', async () => {
  const { user, pickup, delivery } = renderCheckout()
  expect(screen.getByText('Subtotal')).toBeVisible()
  await user.click(pickup)
  expect(screen.getByText('Total')).toBeVisible()
  expect(screen.queryByText('Subtotal')).not.toBeInTheDocument()
  expect(screen.getByText('G$ 110.000')).toBeVisible()
  await user.click(delivery)
  expect(screen.getByText('Subtotal')).toBeVisible()
  expect(screen.queryByText('Total')).not.toBeInTheDocument()
  expect(screen.getByText('G$ 110.000')).toBeVisible()
})

test('enables the optional amount tendered for cash and clears it on transfer', async () => {
  const { user, pickup, payment, change } = renderCheckout()
  await user.click(pickup)
  await user.selectOptions(payment, 'cash')
  expect(change()).toHaveAccessibleName('¿Con cuánto vas a pagar? (opcional)')
  expect(change()).toHaveAttribute('placeholder', 'Ej.: G$ 150.000')
  expect(change()).toBeEnabled()
  expect(change()).not.toBeRequired()
  await user.type(change(), '10.000')
  await user.selectOptions(payment, 'transfer')
  expect(change()).toBeDisabled()
  expect(change()).toHaveValue('')
  await user.selectOptions(payment, 'cash')
  expect(change()).toHaveValue('')
})

test('requests a numeric keyboard and formats whole guaranis while editing', async () => {
  const { user, payment, change, form } = renderCheckout()
  await user.selectOptions(payment, 'cash')
  const input = change() as HTMLInputElement
  expect(input).toHaveAttribute('inputmode', 'numeric')
  await user.type(input, '550')
  expect(input).toHaveValue('G$550')
  await user.keyboard('0')
  expect(input).toHaveValue('G$5.500')
  expect(new FormData(form).get('changeAmount')).toBe('G$5.500')
  await user.keyboard('{Backspace}')
  expect(input).toHaveValue('G$550')
  await user.clear(input)
  expect(input).toHaveValue('')
  await user.paste('G$ 1.250.000')
  expect(input).toHaveValue('G$1.250.000')
  input.setSelectionRange(4, 7)
  await user.keyboard('350')
  expect(input).toHaveValue('G$1.350.000')
  await user.clear(input)
  await user.paste('-2.500')
  expect(input).toHaveValue('')
})
