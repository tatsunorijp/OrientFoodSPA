import type { RefObject } from 'react'
import { money } from '../../config/restaurant'
import { copy } from '../../data/copy'
import { QuantitySelector } from '../../shared/QuantitySelector'
import { Icon } from '../../shared/Icon'
import { Checkout } from '../checkout/Checkout'
import { useCart } from './CartContext'
import styles from './CartPanel.module.css'

export function CartPanel({ panel }: { panel: RefObject<HTMLDialogElement | null> }) {
  const { lines } = useCart()
  const close = () => panel.current?.close()
  return (
    <dialog
      ref={panel}
      aria-labelledby="cart-title"
      className={styles.panel}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className={styles.content}>
        <div className={styles.heading}>
          <h2 id="cart-title">{copy.cartTitle}</h2>
          <button className="iconButton" aria-label={copy.closeCart} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className={styles.empty}>
            <p>{copy.empty}</p>
            <a href="#menu" className="button" onClick={close}>
              {copy.browse}
            </a>
          </div>
        ) : (
          <>
            {lines.map(({ product, amount }) => (
              <div key={product.id} className={styles.line}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{money(amount)}</p>
                </div>
                <QuantitySelector product={product} />
              </div>
            ))}
            <Checkout />
          </>
        )}
      </div>
    </dialog>
  )
}
