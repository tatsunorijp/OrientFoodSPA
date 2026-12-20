import { useRef } from 'react'
import type { Product } from '../data/catalog'
import { copy } from '../data/copy'
import { maxQuantity } from '../features/cart/cart'
import { useCart } from '../features/cart/CartContext'
import { Icon } from './Icon'
import styles from './QuantitySelector.module.css'

export function QuantitySelector({
  product: { id, name },
  catalog = false,
  onRemoveLast,
}: {
  product: Product
  catalog?: boolean
  onRemoveLast?: () => void
}) {
  const addButton = useRef<HTMLButtonElement>(null)
  const removeButton = useRef<HTMLButtonElement>(null)
  const { cart, change } = useCart()
  const quantity = cart[id] ?? 0
  return (
    <div className={styles.quantity} data-catalog={catalog || undefined}>
      <button
        type="button"
        ref={removeButton}
        aria-label={copy.remove + ' ' + name}
        hidden={catalog && !quantity}
        onClick={() => {
          if (quantity === 1) {
            if (catalog) addButton.current?.focus({ preventScroll: true })
            else onRemoveLast?.()
          }
          change({ id, delta: -1 })
        }}
        disabled={!quantity}
      >
        <Icon name="minus" />
      </button>
      <output aria-label={name} hidden={catalog && !quantity}>
        {quantity}
      </output>
      <button
        type="button"
        ref={addButton}
        aria-label={copy.add + ' ' + name}
        onClick={() => {
          if (quantity === maxQuantity - 1) removeButton.current?.focus({ preventScroll: true })
          change({ id, delta: 1 })
        }}
        disabled={quantity >= maxQuantity}
      >
        <Icon name="plus" />
      </button>
    </div>
  )
}
