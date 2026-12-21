import { useRef, type MouseEvent } from 'react'
import { Header } from '../sections/Header'
import { Intro, HowToOrder, Information, Footer } from '../sections/Sections'
import { Menu } from '../features/menu/Menu'
import { CartPanel } from '../features/cart/CartPanel'

export function App() {
  const panel = useRef<HTMLDialogElement>(null)
  const headerCart = useRef<HTMLButtonElement>(null)
  function openCart(event: MouseEvent<HTMLButtonElement>) {
    const trigger = event.currentTarget
    trigger.focus({ preventScroll: true })
    // The floating trigger disappears if the last item is removed in the dialog.
    panel.current?.addEventListener(
      'close',
      () => {
        const active = document.activeElement
        if (!trigger.isConnected && (active === document.body || panel.current?.contains(active))) {
          headerCart.current?.focus({ preventScroll: true })
        }
      },
      { once: true },
    )
    panel.current?.showModal()
    panel.current?.scrollTo(0, 0)
  }
  return (
    <>
      <Header openCart={openCart} cartRef={headerCart} />
      <main>
        <Intro />
        <Menu openCart={openCart} />
        <HowToOrder />
        <Information />
      </main>
      <Footer />
      <CartPanel panel={panel} />
    </>
  )
}
