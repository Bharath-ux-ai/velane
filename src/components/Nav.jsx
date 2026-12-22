import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useShop } from '../context/Shop'
import { useEscape } from '../hooks/useAccessibility'

const NAV_LINKS = [
  ['Collections', '/shop'],
  ['Men', '/shop/men'],
  ['Women', '/shop/women'],
  ['Our story', '/story'],
]

/**
 * Floating editorial navigation bar with scroll transition, live counts, and fullscreen mobile menu.
 */
export default function Nav({ onMenuChange }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { bagCount, wish, setPanel } = useShop()
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    onMenuChange?.(menuOpen)
  }, [menuOpen, onMenuChange])

  useEscape(menuOpen, () => setMenuOpen(false))

  const isActive = (to) => {
    if (to === '/shop') return pathname === '/shop'
    return pathname.startsWith(to)
  }

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-30 transition-colors duration-300 ${
          scrolled || menuOpen
            ? 'bg-ink/95 border-b border-ivory/10 py-4'
            : 'bg-gradient-to-b from-obsidian/70 via-obsidian/25 to-transparent py-6'
        }`}
      >
        <div className="px-5 md:px-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="font-serif text-xl sm:text-2xl tracking-[0.28em] text-ivory hover:text-gold-soft transition-colors"
          >
            VÉLANE
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-9">
            {NAV_LINKS.map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className={`relative text-[11px] uppercase tracking-[0.22em] transition-colors py-1 ${
                  isActive(to) ? 'text-gold-soft' : 'text-ivory/85 hover:text-ivory'
                }`}
              >
                {label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-px bg-gold transition-transform duration-300 origin-left ${
                    isActive(to) ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-4 text-ivory">
            <button
              type="button"
              aria-label="Search collection"
              onClick={() => setPanel('search')}
              className="min-w-[40px] min-h-[40px] md:min-w-0 md:min-h-0 grid place-items-center p-1 text-ivory/85 hover:text-gold-soft transition-colors"
            >
              <Search size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              aria-label={`Wishlist (${wish.length} items)`}
              onClick={() => setPanel('wish')}
              className="relative min-w-[40px] min-h-[40px] md:min-w-0 md:min-h-0 flex items-center justify-center gap-1.5 p-1 text-ivory/85 hover:text-gold-soft transition-colors"
            >
              <Heart size={18} strokeWidth={1.5} />
              {wish.length > 0 && (
                <span className="text-[10px] tabular-nums tracking-wider text-gold-soft">
                  {wish.length}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label={`Shopping bag (${bagCount} items)`}
              onClick={() => setPanel('bag')}
              className="relative min-w-[40px] min-h-[40px] md:min-w-0 md:min-h-0 flex items-center justify-center gap-1.5 p-1 text-ivory/85 hover:text-gold-soft transition-colors"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {bagCount > 0 && (
                <span className="text-[10px] tabular-nums tracking-wider text-gold-soft">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="md:hidden min-w-[40px] min-h-[40px] grid place-items-center p-1 text-ivory"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-20 bg-obsidian/98 backdrop-blur-md md:hidden flex flex-col justify-between px-6 pt-28 pb-10"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-6">
              {NAV_LINKS.map(([label, to], idx) => (
                <motion.div
                  key={to}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + idx * 0.05, duration: 0.4 }}
                >
                  <Link
                    to={to}
                    onClick={() => setMenuOpen(false)}
                    className="block font-serif text-4xl tracking-tight text-ivory hover:text-gold transition-colors"
                  >
                    {label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="border-t border-ivory/15 pt-6 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-ivory/65">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setPanel('search')
                }}
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setPanel('wish')
                }}
              >
                Wishlist ({wish.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setPanel('bag')
                }}
              >
                Bag ({bagCount})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
