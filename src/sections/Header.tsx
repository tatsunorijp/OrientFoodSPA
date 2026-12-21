import { useEffect, useRef, useState, type MouseEventHandler, type RefObject } from 'react'
import { Brand } from '../shared/Brand'
import { Icon } from '../shared/Icon'
import { useCart } from '../features/cart/CartContext'
import { schedule } from '../features/hours/hours'
import { copy } from '../data/copy'
import styles from './Header.module.css'

const destinations = ['home', 'menu', 'how-to-order', 'location', 'faq', 'contact'] as const

export function Header({
  openCart,
  cartRef,
}: {
  openCart: MouseEventHandler<HTMLButtonElement>
  cartRef: RefObject<HTMLButtonElement | null>
}) {
  const { count } = useCart()
  const [visible, setVisible] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!visible) return
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setVisible(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [visible])

  return (
    <>
      <a className={styles.banner} href="#location">
        {schedule.banner}
        <span aria-hidden="true">　↓</span>
      </a>
      <header
        className={styles.header}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && visible) {
            setVisible(false)
            trigger.current?.focus()
          }
        }}
        ref={header}
      >
        <div className={'wrap ' + styles.bar}>
          <div onClick={() => setVisible(false)}>
            <Brand />
          </div>
          <div className={styles.actions}>
            <button
              ref={cartRef}
              className={'iconButton ' + styles.cart}
              onClick={(event) => {
                setVisible(false)
                openCart(event)
              }}
              aria-label={copy.cart + ' (' + count + ')'}
              aria-haspopup="dialog"
            >
              <Icon name="bag" />
              {count > 0 && <span>{count}</span>}
            </button>
            <button
              className={'iconButton ' + styles.mobile}
              ref={trigger}
              aria-controls="navigation"
              aria-label={visible ? copy.closeNavigation : copy.openNavigation}
              aria-expanded={visible}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setVisible(!visible)
              }}
            >
              <Icon name={visible ? 'close' : 'menu'} />
            </button>
          </div>
          <nav
            id="navigation"
            className={styles.links}
            data-visible={visible}
            aria-label={copy.navigation}
          >
            {destinations.map((key) => (
              <a key={key} href={'#' + key} onClick={() => setVisible(false)}>
                {key === 'how-to-order' ? copy.stepsTitle : copy[key]}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  )
}
