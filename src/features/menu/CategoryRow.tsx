import { useLayoutEffect, useRef, useState } from 'react'
import flower from '../../assets/brand/flower.png'
import { money } from '../../config/restaurant'
import type { Category, Product } from '../../data/catalog'
import { copy } from '../../data/copy'
import { Icon } from '../../shared/Icon'
import { QuantitySelector } from '../../shared/QuantitySelector'
import styles from './Menu.module.css'

function ProductCard({ product }: { product: Product }) {
  const { image, name, description, portion, price } = product
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <img src={image} loading="lazy" draggable={false} alt="" />
      </div>
      <div className={styles.details}>
        <h3>{name}</h3>
        {portion && <p className={styles.portion}>{portion}</p>}
        {description && <p>{description}</p>}
        <div className={styles.buy}>
          <strong>{money(price)}</strong>
          <QuantitySelector product={product} catalog />
        </div>
      </div>
    </article>
  )
}

// At the end of a partial card the last snap point is the scroll limit.
function move(row: HTMLDivElement, direction: -1 | 1) {
  const start = row.firstElementChild!.getBoundingClientRect().left
  const max = row.scrollWidth - row.clientWidth
  const stops = Array.from(row.children, (card) =>
    Math.min(max, card.getBoundingClientRect().left - start),
  )
  const target =
    direction > 0
      ? stops.find((left) => left > row.scrollLeft + 1)
      : stops.reverse().find((left) => left < row.scrollLeft - 1)
  if (target !== undefined) row.scrollTo({ left: target })
}

export function CategoryRow({ name, items }: { name: Category; items: Product[] }) {
  const [open, setOpen] = useState(true)
  const row = useRef<HTMLDivElement>(null)
  const [previous, setPrevious] = useState(false)
  const [next, setNext] = useState(false)
  const overflow = previous || next
  const id = 'row-' + name.toLowerCase()

  useLayoutEffect(() => {
    if (!open) return
    const element = row.current!
    function measure() {
      const max = element.scrollWidth - element.clientWidth
      setPrevious(max > 1 && element.scrollLeft > 1)
      setNext(max > 1 && element.scrollLeft < max - 1)
    }
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(element)
    element.addEventListener('scroll', measure)
    return () => {
      observer?.disconnect()
      element.removeEventListener('scroll', measure)
    }
  }, [open])

  return (
    <section className={styles.category} data-category={name}>
      <div className={styles.title}>
        <button
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <img src={flower} alt="" width="22" height="22" />
          {name}
          <span />
          <Icon name="chevron" />
        </button>
        {open && overflow && (
          <>
            <button
              className="iconButton"
              aria-label={copy.previous + ' ' + name}
              aria-controls={id}
              disabled={!previous}
              onClick={() => move(row.current!, -1)}
            >
              <Icon name="chevron" />
            </button>
            <button
              className="iconButton"
              aria-label={copy.next + ' ' + name}
              aria-controls={id}
              disabled={!next}
              onClick={() => move(row.current!, 1)}
            >
              <Icon name="chevron" />
            </button>
          </>
        )}
      </div>
      <div className={styles.fold} inert={!open}>
        <div
          id={id}
          ref={row}
          role="group"
          aria-label={name}
          className={styles.rail}
          tabIndex={overflow ? 0 : undefined}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              move(event.currentTarget, event.key === 'ArrowLeft' ? -1 : 1)
            }
          }}
        >
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
