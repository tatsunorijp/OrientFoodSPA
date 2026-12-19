import { useRef } from 'react'
import type { Product } from '../data/catalog'
import { copy } from '../data/copy'
import { maxQuantity } from '../features/cart/cart'
import { useCart } from '../features/cart/CartContext'
import styles from './QuantitySelector.module.css'

export function QuantitySelector({
  product: { id, name },
  catalog = false,
}: {
  product: Product
  catalog?: boolean
}) {
  const addButton = useRef<HTMLButtonElement>(null)
  const { cart, change } = useCart()
  const quantity = cart[id] ?? 0
  return (
    <div className={styles.quantity} data-catalog={catalog || undefined}>
      <button
        type="button"
        aria-label={copy.remove + ' ' + name}
        hidden={catalog && !quantity}
        onClick={() => {
          if (catalog && quantity === 1) {
            addButton.current?.focus({ preventScroll: true })
          }
          change({ id, delta: -1 })
        }}
        disabled={!quantity}
      >
        −
      </button>
      <output aria-label={name} hidden={catalog && !quantity}>
        {quantity}
      </output>
      <button
        type="button"
        ref={addButton}
        aria-label={copy.add + ' ' + name}
        onClick={() => change({ id, delta: 1 })}
        disabled={quantity >= maxQuantity}
      >
        +
      </button>
    </div>
  )
}
