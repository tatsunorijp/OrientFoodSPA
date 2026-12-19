import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import {
  cartReducer,
  readCart,
  saveCart,
  summarize,
  type Cart,
  type Change,
  type Summary,
} from './cart'

type CartValue = Summary & { cart: Cart; change: Dispatch<Change>; clear: () => void }
const CartContext = createContext<CartValue | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, change] = useReducer(cartReducer, undefined, readCart)
  useEffect(() => saveCart(cart), [cart])
  function clear() {
    // Navigation to WhatsApp can leave the page before the effect runs.
    saveCart({})
    change('clear')
  }
  return (
    <CartContext.Provider value={{ cart, change, clear, ...summarize(cart) }}>
      {children}
    </CartContext.Provider>
  )
}
export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart requires CartProvider')
  return value
}
