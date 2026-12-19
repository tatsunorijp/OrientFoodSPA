import { useState, type FormEventHandler } from 'react'
import { money, restaurant } from '../../config/restaurant'
import { copy } from '../../data/copy'
import { useCart } from '../cart/CartContext'
import { Status } from '../hours/Status'
import { amountLabel, orderUrl, parseChange, validate, type Details } from './order'
import { Icon } from '../../shared/Icon'
import styles from './Checkout.module.css'

const changeFormat = new Intl.NumberFormat(restaurant.locale, { useGrouping: true })

function formatChangeInput(input: HTMLInputElement, inputType: string) {
  input.setCustomValidity('')
  const { value, selectionStart } = input
  const digits = value.replace(/\D/g, '')
  if (!digits) {
    input.value = ''
    return
  }

  // Keep the same digits to the right of the caret when the separators move.
  let remaining = value.slice(selectionStart ?? value.length).replace(/\D/g, '').length
  input.value = restaurant.currencyLabel + changeFormat.format(BigInt(digits))
  let caret = input.value.length
  while (remaining && caret > restaurant.currencyLabel.length) {
    caret--
    if (/\d/.test(input.value[caret])) remaining--
  }
  if (inputType === 'deleteContentBackward' && input.value[caret - 1] === '.') caret--
  input.setSelectionRange(caret, caret)
}

export function Checkout() {
  const cart = useCart()
  const [method, setMethod] = useState<Details['method']>('')
  const [payment, setPayment] = useState<Details['payment']>('')
  const delivery = method === 'delivery'
  const submit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const details: Details = {
      name: String(data.get('name') ?? ''),
      method,
      payment,
      changeAmount: String(data.get('changeAmount') ?? ''),
      notes: String(data.get('notes') ?? ''),
    }
    const error = validate(details)
    if (error) {
      const input = form.elements.namedItem(error.field)
      if (input instanceof HTMLInputElement) {
        input.setCustomValidity(error.message)
        input.reportValidity()
      }
      return
    }
    const url = orderUrl(cart, details)
    if (!url) return
    cart.clear()
    form.closest('dialog')?.close()
    window.location.assign(url)
  }
  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.total} aria-live="polite" aria-atomic="true">
        <span>{amountLabel(method)}</span>
        <span>{money(cart.subtotal)}</span>
      </div>
      {method && (
        <p>{delivery ? copy.deliveryTitle + ' · ' + copy.deliveryNote : copy.pickupNote}</p>
      )}
      <Status warningOnly />
      <h3>{copy.checkout}</h3>
      <label>
        {copy.name} *
        <input
          className="field"
          name="name"
          autoComplete="name"
          maxLength={80}
          required
          placeholder={copy.nameHint}
          onInput={(event) => event.currentTarget.setCustomValidity('')}
        />
      </label>
      <fieldset>
        <legend>{copy.method} *</legend>
        <div className={styles.methods}>
          {(['pickup', 'delivery'] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="method"
                required
                value={value}
                checked={method === value}
                onChange={() => setMethod(value)}
              />
              {copy[value]}
            </label>
          ))}
        </div>
      </fieldset>
      {delivery && <p role="status">{copy.deliveryLocation}</p>}
      <label>
        {copy.payment} *
        <span className={styles.select}>
          <select
            className="field"
            name="payment"
            required
            value={payment}
            onChange={(event) => {
              const value = event.currentTarget.value
              setPayment(value === 'cash' || value === 'transfer' ? value : '')
            }}
          >
            <option value="" disabled>
              {copy.paymentHint}
            </option>
            <option value="cash">{copy.cash}</option>
            <option value="transfer">{copy.transfer}</option>
          </select>
          <Icon name="chevron" size={19} />
        </span>
      </label>
      <label>
        {copy.change} {copy.optional}
        <input
          key={payment}
          className="field"
          name="changeAmount"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={copy.changeHint}
          disabled={payment !== 'cash'}
          onPaste={(event) => {
            if (!parseChange(event.clipboardData.getData('text'))) event.preventDefault()
          }}
          onInput={(event) =>
            formatChangeInput(event.currentTarget, (event.nativeEvent as InputEvent).inputType)
          }
        />
      </label>
      <label>
        {copy.notes} {copy.optional}
        <textarea
          className="field"
          name="notes"
          maxLength={400}
          rows={2}
          placeholder={copy.notesHint}
        />
      </label>
      <button className="button" disabled={!cart.count} type="submit">
        {copy.submit}
      </button>
      <p>{copy.confirmation}</p>
    </form>
  )
}
