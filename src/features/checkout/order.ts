import { money, whatsappUrl } from '../../config/restaurant'
import { orderTemplate } from '../../config/whatsapp'
import { copy } from '../../data/copy'
import type { Summary } from '../cart/cart'

export interface Details {
  name: string
  method: 'delivery' | 'pickup' | ''
  payment: 'cash' | 'transfer' | ''
  changeAmount?: string
  notes: string
}

export function amountLabel(method: Details['method']) {
  return method === 'pickup' ? copy.total : copy.subtotal
}

export function parseChange(value: string) {
  const amount = value.trim().replace(/^G\$\s*/i, '')
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(amount)) return null
  const number = Number(amount.replaceAll('.', ''))
  return Number.isSafeInteger(number) && number > 0 ? number : null
}

export function validate(details: Details) {
  if (!details.name.trim()) return { field: 'name', message: copy.requiredName } as const
  if (
    details.payment === 'cash' &&
    details.changeAmount?.trim() &&
    !parseChange(details.changeAmount)
  )
    return { field: 'changeAmount', message: copy.invalidChange } as const
}

export function orderUrl({ lines, subtotal }: Summary, details: Details) {
  const { name, method, payment, notes } = details
  if (!lines.length || !method || !payment || validate(details)) return null
  const change = payment === 'cash' ? parseChange(details.changeAmount ?? '') : null
  const fields: Record<string, string> = {
    customerName: name.trim(),
    products: lines
      .map(({ product, quantity, amount }) => `• ${quantity} × ${product.name} — ${money(amount)}`)
      .join('\n'),
    amountLabel: amountLabel(method),
    subtotal: money(subtotal),
    deliveryMethod: copy[method],
    paymentMethod: copy[payment],
    changeAmount: change ? money(change) : '',
    notes: notes.trim(),
  }

  // Process optional sections before inserting customer text so it stays literal.
  const text = orderTemplate
    .trim()
    .split('\n')
    .filter((line, index, templateLines) => {
      if (!fields.changeAmount && line.includes('{changeAmount}')) return false
      if (
        !fields.notes &&
        (line.includes('{notes}') || templateLines[index + 1]?.trim() === '{notes}')
      )
        return false
      return true
    })
    .join('\n')
    .trim()
    .replace(/\{(\w+)\}/g, (token, key: string) =>
      Object.hasOwn(fields, key) ? fields[key] : token,
    )

  return whatsappUrl + '?text=' + encodeURIComponent(text)
}
