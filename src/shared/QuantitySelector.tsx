import type { Product } from '../data/catalog'
import { copy } from '../data/copy'
import { maxQuantity } from '../features/cart/cart'
import { useCart } from '../features/cart/CartContext'
import styles from './QuantitySelector.module.css'

export function QuantitySelector({
  product: { id, name },
  onAdd,
}: {
  product: Product
  onAdd?: () => void
}) {
  const { cart, change } = useCart()
  const quantity = cart[id] ?? 0
  return (
    <div className={styles.quantity}>
      <button
        type="button"
        aria-label={copy.remove + ' ' + name}
        onClick={() => change({ id, delta: -1 })}
        disabled={!quantity}
      >
        −
      </button>
      <output aria-label={name}>{quantity}</output>
      <button
        type="button"
        aria-label={copy.add + ' ' + name}
        onClick={() => {
          change({ id, delta: 1 })
          onAdd?.()
        }}
        disabled={quantity >= maxQuantity}
      >
        +
      </button>
    </div>
  )
}
