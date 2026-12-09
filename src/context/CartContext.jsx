import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { KEYS, read, write } from '../services/storage.js'

const CartContext = createContext(null)

const FREE_SHIPPING_AT = 150

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => read(KEYS.cart, []))
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    write(KEYS.cart, items)
  }, [items])

  const add = useCallback((product, qty = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, qty: Math.min(item.qty + qty, 99) } : item,
        )
      }
      return [
        ...current,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          qty,
        },
      ]
    })
    setIsOpen(true)
  }, [])

  const setQty = useCallback((productId, qty) => {
    setItems((current) =>
      qty <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) => (item.productId === productId ? { ...item, qty: Math.min(qty, 99) } : item)),
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((current) => current.filter((item) => item.productId !== productId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    const count = items.reduce((sum, item) => sum + item.qty, 0)
    return {
      items,
      count,
      subtotal,
      shipping: subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : 12,
      freeShippingRemaining: Math.max(0, FREE_SHIPPING_AT - subtotal),
      freeShippingAt: FREE_SHIPPING_AT,
      add,
      setQty,
      removeItem,
      clear,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }
  }, [items, add, setQty, removeItem, clear, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
