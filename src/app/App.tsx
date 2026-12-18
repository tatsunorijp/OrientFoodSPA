import { useRef, type MouseEvent } from 'react'
import { Header } from '../sections/Header'
import { Intro, Information, Footer } from '../sections/Sections'
import { Menu } from '../features/menu/Menu'
import { CartPanel } from '../features/cart/CartPanel'

export function App() {
  const panel = useRef<HTMLDialogElement>(null)
  function openCart(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true })
    panel.current?.showModal()
    panel.current?.scrollTo(0, 0)
  }
  return (
    <>
      <Header openCart={openCart} />
      <main>
        <Intro />
        <Menu openCart={openCart} />
        <Information />
      </main>
      <Footer />
      <CartPanel panel={panel} />
    </>
  )
}
