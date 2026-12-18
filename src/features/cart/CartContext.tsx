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

const CartContext = createContext<(Summary & { cart: Cart; change: Dispatch<Change> }) | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, change] = useReducer(cartReducer, undefined, readCart)
  useEffect(() => saveCart(cart), [cart])
  return (
    <CartContext.Provider value={{ cart, change, ...summarize(cart) }}>
      {children}
    </CartContext.Provider>
  )
}
export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart requires CartProvider')
  return value
}
