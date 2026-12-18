import { useEffect, useState, type MouseEventHandler } from 'react'
import { categories } from '../../data/catalog'
import { copy } from '../../data/copy'
import { money } from '../../config/restaurant'
import { useCart } from '../cart/CartContext'
import { filterProducts } from './filter'
import { QuantitySelector } from '../../shared/QuantitySelector'
import { Icon } from '../../shared/Icon'
import styles from './Menu.module.css'

interface MenuProps {
  openCart: MouseEventHandler<HTMLButtonElement>
}
export function Menu({ openCart }: MenuProps) {
  const { subtotal } = useCart()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<number | null>(null)
  const [open, setOpen] = useState<number[]>([])
  const [notice, setNotice] = useState<{ text: string } | null>(null)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 1800)
    return () => clearTimeout(timer)
  }, [notice])
  const filtered = filterProducts(category, query)
  const searching = !!query.trim() || category !== null
  return (
    <section id="menu" tabIndex={-1} className={'section wrap ' + styles.menu}>
      <div className={styles.heading}>
        <div>
          <div className="eyebrow">{copy.menuLabel}</div>
          <h2>{copy.menuTitle}</h2>
        </div>
        <p>{copy.menuBody}</p>
      </div>
      <div className={styles.shell}>
        <div className={styles.banner}>
          <Icon name="bag" size={31} />
          <span>
            {copy.explore}
            <small>{copy.menuHint}</small>
          </span>
        </div>
        <div id="catalog" className={styles.inner}>
          <div className={styles.filters} role="group" aria-label={copy.categories}>
            {[copy.all, ...categories].map((label, index) => {
              const value = index === 0 ? null : index - 1
              return (
                <button
                  key={label}
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <label className={styles.search}>
            <Icon name="search" size={20} />
            <input
              className="field"
              type="search"
              aria-label={copy.search}
              placeholder={copy.search + '…'}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {categories.map((name, index) => {
            const rows = filtered.filter((p) => p.category === index)
            if (!rows.length) return null
            return (
              <details
                key={searching ? `${index}:${category}:${query}` : name}
                open={searching || open.includes(index)}
                onToggle={(event) => {
                  if (searching) return
                  const visible = event.currentTarget.open
                  setOpen((previous) =>
                    visible
                      ? [...new Set([...previous, index])]
                      : previous.filter((id) => id !== index),
                  )
                }}
              >
                <summary>
                  {name}
                  <Icon name="chevron" />
                </summary>
                {rows.map((product) => (
                  <article key={product.id} className={styles.row}>
                    <div
                      className={styles.tile}
                      style={{
                        backgroundPosition: `${((product.tile % 4) * 100) / 3}% ${
                          (Math.floor(product.tile / 4) * 100) / 3
                        }%`,
                      }}
                    />
                    <div>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <strong>{money(product.price)}</strong>
                    </div>
                    <QuantitySelector
                      product={product}
                      onAdd={() => setNotice({ text: product.name + ' ' + copy.added })}
                    />
                  </article>
                ))}
              </details>
            )
          })}
          {!filtered.length && <p role="status">{copy.noResults}</p>}
          <p className={styles.note}>{copy.menuNote}</p>
          <button className="button" onClick={openCart} aria-haspopup="dialog">
            {copy.cart}
            {subtotal > 0 && ' · ' + money(subtotal)}
          </button>
        </div>
      </div>
      <div role="status" className={styles.toast}>
        {notice?.text}
      </div>
    </section>
  )
}
