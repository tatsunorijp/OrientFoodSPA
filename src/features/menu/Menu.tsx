import type { MouseEventHandler } from 'react'
import { categories, products } from '../../data/catalog'
import { copy } from '../../data/copy'
import { money } from '../../config/restaurant'
import { useCart } from '../cart/CartContext'
import { Icon } from '../../shared/Icon'
import { CategoryRow } from './CategoryRow'
import styles from './Menu.module.css'

const groups = categories
  .map((name) => ({
    name,
    items: products.filter((product) => product.category === name),
  }))
  .filter(({ items }) => items.length > 0)

interface MenuProps {
  openCart: MouseEventHandler<HTMLButtonElement>
}
export function Menu({ openCart }: MenuProps) {
  const { subtotal, count } = useCart()
  return (
    <section id="menu" tabIndex={-1} className={'section wrap ' + styles.menu}>
      <div className={styles.heading}>
        <div className="eyebrow">{copy.menuLabel}</div>
        <h2>{copy.menuTitle}</h2>
      </div>
      <div className={styles.shell}>
        <div className={styles.banner}>
          <Icon name="bag" size={31} />
          <span>
            {copy.explore}
            <small>{copy.menuHint}</small>
          </span>
        </div>
      </div>
      <div id="catalog" className={styles.inner}>
        {groups.map(({ name, items }) => (
          <CategoryRow key={name} name={name} items={items} />
        ))}
        <p className={styles.note}>{copy.menuNote}</p>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {count > 0 && (
          <button className={'button ' + styles.order} onClick={openCart} aria-haspopup="dialog">
            <Icon name="bag" size={20} />
            <span>{count}</span> {copy.cart} <strong>{money(subtotal)}</strong>
          </button>
        )}
      </div>
    </section>
  )
}
