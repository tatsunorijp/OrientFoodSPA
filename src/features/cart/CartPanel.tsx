import { useEffect, useRef, useState, type RefObject } from 'react'
import { money } from '../../config/restaurant'
import { copy } from '../../data/copy'
import { QuantitySelector } from '../../shared/QuantitySelector'
import { Icon } from '../../shared/Icon'
import { Checkout } from '../checkout/Checkout'
import { useCart } from './CartContext'
import styles from './CartPanel.module.css'

export function CartPanel({ panel }: { panel: RefObject<HTMLDialogElement | null> }) {
  const { lines } = useCart()
  const [expanded, setExpanded] = useState(false)
  const closeButton = useRef<HTMLButtonElement>(null)
  const close = () => panel.current?.close()

  // Mobile keyboards can shrink just the visual viewport, leaving dvh unchanged.
  useEffect(() => {
    const dialog = panel.current
    const viewport = window.visualViewport
    if (!dialog || !viewport) return
    const fitKeyboard = () => {
      if (!dialog.open || viewport.scale !== 1) return
      const bottom = window.innerHeight - viewport.height - viewport.offsetTop
      dialog.style.setProperty('--keyboard-inset', Math.max(0, bottom) + 'px')
      dialog.style.setProperty('--visible-height', viewport.height + 'px')
      const active = document.activeElement
      if (active && dialog.contains(active)) active.scrollIntoView({ block: 'nearest' })
    }
    viewport.addEventListener('resize', fitKeyboard)
    viewport.addEventListener('scroll', fitKeyboard)
    return () => {
      viewport.removeEventListener('resize', fitKeyboard)
      viewport.removeEventListener('scroll', fitKeyboard)
    }
  }, [panel])

  function focusAfterRemoval(index: number) {
    const buttons = panel.current?.querySelectorAll<HTMLButtonElement>(
      `.${styles.line} button:first-child`,
    )
    const target = buttons?.[index + 1] ?? buttons?.[index - 1] ?? closeButton.current
    target?.focus()
  }

  return (
    <dialog
      ref={panel}
      aria-labelledby="cart-title"
      className={styles.panel}
      data-expanded={expanded && lines.length > 0}
      onFocus={(event) => {
        // Keep the sheet steady when focus moves from a field to a radio or submit button.
        if (event.target.matches('.field')) {
          setExpanded(true)
          event.target.scrollIntoView({ block: 'nearest' })
        }
      }}
      onClose={(event) => {
        setExpanded(false)
        event.currentTarget.style.removeProperty('--keyboard-inset')
        event.currentTarget.style.removeProperty('--visible-height')
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
        const { clientX, clientY } = event
        if (clientX < left || clientX > right || clientY < top || clientY > bottom) close()
      }}
    >
      <div className={styles.heading}>
        <h2 id="cart-title">{copy.cartTitle}</h2>
        <button
          ref={closeButton}
          className={`iconButton ${styles.close}`}
          aria-label={copy.closeCart}
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className={styles.content}>
        {lines.length === 0 ? (
          <div className={styles.empty}>
            <p>{copy.empty}</p>
            <a href="#menu" className="button" onClick={close}>
              {copy.browse}
            </a>
          </div>
        ) : (
          <>
            {lines.map(({ product, amount }, index) => (
              <div key={product.id} className={styles.line}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{money(amount)}</p>
                </div>
                <QuantitySelector product={product} onRemoveLast={() => focusAfterRemoval(index)} />
              </div>
            ))}
            <Checkout />
          </>
        )}
      </div>
    </dialog>
  )
}
