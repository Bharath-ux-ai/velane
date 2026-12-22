import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const ShopContext = createContext(null)

const readStored = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const useShop = () => {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used within ShopProvider')
  return ctx
}

/**
 * Global storefront state: shopping bag (quantity-aware), wishlist, quick-view & search overlays.
 */
export function ShopProvider({ children }) {
  const [bag, setBag] = useState(() => readStored('velane_bag_v1', []))
  const [wish, setWish] = useState(() => readStored('velane_wish_v1', []))
  const [panel, setPanel] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem('velane_bag_v1', JSON.stringify(bag))
    } catch {
      /* ignore storage quota failures */
    }
  }, [bag])

  useEffect(() => {
    try {
      localStorage.setItem('velane_wish_v1', JSON.stringify(wish))
    } catch {
      /* ignore storage quota failures */
    }
  }, [wish])

  const add = useCallback((product, size) => {
    if (!product || !size) return
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.id === product.id && item.size === size)
      if (idx > -1) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: (item.qty || 1) + 1 } : item))
      }
      return [...prev, { ...product, size, qty: 1 }]
    })
    setPanel('bag')
  }, [])

  const updateQty = useCallback((index, delta) => {
    setBag((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, qty: (item.qty || 1) + delta } : item))
        .filter((item) => item.qty > 0)
    )
  }, [])

  const remove = useCallback((index) => {
    setBag((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const toggle = useCallback((id) => {
    setWish((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }, [])

  const bagCount = useMemo(() => bag.reduce((sum, item) => sum + (item.qty || 1), 0), [bag])
  const subtotal = useMemo(() => bag.reduce((sum, item) => sum + item.price * (item.qty || 1), 0), [bag])

  const value = useMemo(
    () => ({
      bag,
      wish,
      panel,
      setPanel,
      add,
      updateQty,
      remove,
      toggle,
      bagCount,
      subtotal,
    }),
    [bag, wish, panel, add, updateQty, remove, toggle, bagCount, subtotal]
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
