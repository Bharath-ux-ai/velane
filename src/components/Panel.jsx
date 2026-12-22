import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, Heart, Minus, Plus, Search, Trash2, X } from 'lucide-react'
import { useShop } from '../context/Shop'
import { collections, products } from '../data/products'
import { useEscape } from '../hooks/useAccessibility'
import Plate from './Plate'

/**
 * Reusable size picker + Add to Bag interaction for product cards and Quick View.
 */
export function Buy({ p, compact = false }) {
  const [size, setSize] = useState(null)
  const [added, setAdded] = useState(false)
  const { add } = useShop()

  const handleAdd = () => {
    if (!size) return
    add(p, size)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <div className={compact ? 'mt-3' : 'mt-5'}>
      <div className="flex flex-wrap gap-2" role="group" aria-label={`Select size for ${p.name}`}>
        {p.sizes.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === size}
            onClick={() => setSize(s)}
            className={`w-9 h-9 border text-[11px] tracking-[0.14em] transition-colors ${
              s === size
                ? 'border-gold bg-ink text-ivory'
                : 'border-current/20 hover:border-current/60'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={!size}
        onClick={handleAdd}
        className="link mt-4 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {added ? (
          <>
            <Check size={14} /> Added to bag
          </>
        ) : size ? (
          `Add to bag — ${size}`
        ) : (
          'Select a size'
        )}
      </button>
    </div>
  )
}

function SearchOverlay({ onClose, onSelectProduct }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products.slice(0, 4)
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <motion.div
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="Search catalog"
      data-lenis-prevent
      onClick={(e) => e.stopPropagation()}
      className="w-full bg-ink text-ivory border-b border-ivory/15 px-6 md:px-12 py-8 max-h-[88svh] overflow-y-auto"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 border-b border-ivory/25 pb-4">
          <div className="flex items-center gap-3 flex-1">
            <Search size={18} className="text-gold shrink-0" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blazers, wool coats, tailoring..."
              aria-label="Search garments"
              className="w-full bg-transparent text-lg md:text-2xl font-serif placeholder:text-ivory/35 focus:outline-none"
            />
          </div>
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="p-2 text-ivory/70 hover:text-gold transition-colors"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-5 text-[11px] uppercase tracking-[0.2em]">
          <span className="text-ivory/45">Chapters:</span>
          {collections.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                onClose()
                navigate(`/shop?c=${encodeURIComponent(c.name)}`)
              }}
              className="border border-ivory/20 px-3 py-1.5 hover:border-gold hover:text-gold-soft transition-colors"
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {matches.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProduct(p)}
              className="group text-left"
            >
              <Plate src={p.image} srcSet={p.srcSet} sizes="260px" tone={p.tone} alt={p.name} priority className="aspect-[3/4]" />
              <p className="eyebrow text-gold mt-3">{p.category}</p>
              <p className="font-serif text-xl mt-1 group-hover:text-gold-soft transition-colors">
                {p.name}
              </p>
              <p className="text-xs text-ivory/65 mt-1">€{p.price}</p>
            </button>
          ))}
          {!matches.length && (
            <p className="text-sm text-ivory/65 col-span-full py-6">
              No pieces matched “{query}”. Try searching for wool, blazer, or tailoring.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  )
}

const INSPECT_TABS = [
  ['overview', 'Overview'],
  ['craft', 'Craft & Cloth'],
  ['fit', 'Fit & Care'],
]

function QuickInspectView({ view, wished, onToggleWish, onOpenProduct }) {
  const [tab, setTab] = useState('overview')
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  useEffect(() => {
    setTab('overview')
  }, [view.id])

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
      active: true,
    })
  }

  return (
    <div className="mt-6">
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
        className="relative overflow-hidden"
        style={{
          transform: tilt.active
            ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.015)`
            : 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)',
          transition: tilt.active ? 'transform 120ms ease-out' : 'transform 450ms ease-out',
        }}
      >
        <Plate src={view.image} srcSet={view.srcSet} sizes="400px" tone={view.tone} alt={view.name} priority className="aspect-[3/4]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 0.35 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,236,0.55), transparent 60%)`,
          }}
        />
        <button
          type="button"
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={() => onToggleWish(view.id)}
          className="absolute top-4 right-4 w-9 h-9 bg-ink/70 text-ivory grid place-items-center hover:bg-ink transition-colors"
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-3xl leading-tight">{view.name}</h2>
        <span className="text-base font-normal tabular-nums shrink-0">€{view.price}</span>
      </div>

      <div className="mt-5 flex items-center gap-6 border-b border-ink/15">
        {INSPECT_TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`pb-2.5 text-[10px] uppercase tracking-[0.22em] border-b transition-colors ${
              tab === key
                ? 'border-gold text-ink'
                : 'border-transparent text-ink/45 hover:text-ink/80'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 min-h-[5.5rem] text-sm leading-relaxed text-ink/80">
        {tab === 'overview' && <p>{view.description}</p>}
        {tab === 'craft' && (
          <div className="space-y-2">
            <p className="eyebrow text-ink/60">{view.fabric}</p>
            <p>
              Woven in small numbered batches across Biella and Kyoto mills, hand-pressed on raw
              canvas forms, and finished with horn hardware in our Paris atelier.
            </p>
          </div>
        )}
        {tab === 'fit' && (
          <div className="space-y-2">
            <p>
              Relaxed architectural silhouette. Select your usual size for intended drape; the
              studio model (178 cm) wears size S.
            </p>
            <p className="text-xs text-ink/60">
              Rest on a wide cedar hanger, brush lightly after wear, and dry-clean sparingly.
            </p>
          </div>
        )}
      </div>

      <Buy key={view.id} p={view} />

      <button
        type="button"
        onClick={() => onOpenProduct(view.id)}
        className="mt-6 w-full border border-ink/25 py-3 text-[11px] uppercase tracking-[0.22em] hover:border-ink hover:bg-ink hover:text-ivory transition-colors flex items-center justify-center gap-2"
      >
        <span>Open full showroom page</span>
        <ArrowRight size={13} />
      </button>
    </div>
  )
}

/**
 * Slide-over drawers for Shopping Bag, Wishlist, Quick View, and Catalog Search.
 */
export default function Panel() {
  const { panel, setPanel, bag, wish, updateQty, remove, toggle, add, subtotal } = useShop()
  const [checkoutNotice, setCheckoutNotice] = useState(false)
  const navigate = useNavigate()

  const close = useCallback(() => {
    setCheckoutNotice(false)
    setPanel(null)
  }, [setPanel])

  useEscape(Boolean(panel), close)

  useEffect(() => {
    setCheckoutNotice(false)
  }, [panel])

  const isSearch = panel === 'search'
  const view = typeof panel === 'object' && panel !== null ? panel : null
  const wishList = products.filter((p) => wish.includes(p.id))

  return (
    <AnimatePresence>
      {panel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className={`fixed inset-0 z-40 bg-obsidian/78 ${
            isSearch ? 'flex items-start' : 'flex justify-end'
          }`}
          onClick={close}
        >
          {isSearch ? (
            <SearchOverlay onClose={close} onSelectProduct={(p) => setPanel(p)} />
          ) : (
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={view ? view.name : panel === 'bag' ? 'Shopping bag' : 'Wishlist'}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-md overflow-y-auto bg-ivory text-ink px-7 py-8 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-ink/15 pb-4">
                  <span className="eyebrow text-ink/60">
                    {view ? view.category : panel === 'bag' ? 'Shopping Bag' : 'Saved Pieces'}
                  </span>
                  <button
                    type="button"
                    autoFocus
                    onClick={close}
                    aria-label="Close drawer"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-gold transition-colors"
                  >
                    Close <X size={16} strokeWidth={1.5} />
                  </button>
                </div>

                {view && (
                  <QuickInspectView
                    view={view}
                    wished={wish.includes(view.id)}
                    onToggleWish={toggle}
                    onOpenProduct={(productId) => {
                      close()
                      navigate(`/product/${productId}`)
                    }}
                  />
                )}

                {panel === 'bag' && (
                  <div className="mt-6">
                    <h2 className="font-serif text-3xl">Your bag</h2>
                    {!bag.length ? (
                      <div className="py-12">
                        <p className="text-sm text-ink/70">
                          Your shopping bag is currently empty.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            close()
                            navigate('/shop')
                          }}
                          className="link mt-6"
                        >
                          Explore collection <ArrowRight size={14} />
                        </button>
                      </div>
                    ) : (
                      <ul className="divide-y divide-ink/15 mt-4">
                        {bag.map((item, idx) => (
                          <li key={`${item.id}-${item.size}`} className="py-5 flex gap-4">
                            <Plate
                              src={item.image}
                              srcSet={item.srcSet}
                              sizes="80px"
                              tone={item.tone}
                              alt={item.name}
                              priority
                              className="w-20 aspect-[3/4] shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-serif text-lg leading-snug">{item.name}</p>
                                  <button
                                    type="button"
                                    aria-label={`Remove ${item.name}`}
                                    onClick={() => remove(idx)}
                                    className="text-ink/45 hover:text-ink transition-colors p-1"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                <p className="text-xs uppercase tracking-[0.18em] text-ink/60 mt-1">
                                  Size {item.size} · €{item.price}
                                </p>
                              </div>

                              <div className="flex items-center justify-between mt-3">
                                <div className="inline-flex items-center border border-ink/20">
                                  <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    onClick={() => updateQty(idx, -1)}
                                    className="w-7 h-7 grid place-items-center hover:bg-ink/5"
                                  >
                                    <Minus size={12} />
                                  </button>
                                  <span className="w-8 text-center text-xs tabular-nums">
                                    {item.qty || 1}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    onClick={() => updateQty(idx, 1)}
                                    className="w-7 h-7 grid place-items-center hover:bg-ink/5"
                                  >
                                    <Plus size={12} />
                                  </button>
                                </div>
                                <span className="text-sm font-medium tabular-nums">
                                  €{item.price * (item.qty || 1)}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {panel === 'wish' && (
                  <div className="mt-6">
                    <h2 className="font-serif text-3xl">Your wishlist</h2>
                    {!wishList.length ? (
                      <div className="py-12">
                        <p className="text-sm text-ink/70">
                          No pieces saved yet. Tap the heart icon on any garment to curate your selection.
                        </p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-ink/15 mt-4">
                        {wishList.map((item) => (
                          <li key={item.id} className="py-5 flex gap-4">
                            <button
                              type="button"
                              onClick={() => setPanel(item)}
                              className="w-20 aspect-[3/4] shrink-0 text-left"
                            >
                              <Plate src={item.image} srcSet={item.srcSet} sizes="80px" tone={item.tone} alt={item.name} priority className="size-full" />
                            </button>
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <p className="eyebrow text-ink/55">{item.category}</p>
                                <p className="font-serif text-lg mt-0.5">{item.name}</p>
                                <p className="text-xs text-ink/70 mt-1">€{item.price}</p>
                              </div>
                              <div className="flex items-center gap-4 mt-3">
                                <button
                                  type="button"
                                  onClick={() => add(item, item.sizes[1] || item.sizes[0])}
                                  className="text-[11px] uppercase tracking-[0.18em] border-b border-gold pb-0.5 hover:text-ink/70"
                                >
                                  Add size {item.sizes[1] || item.sizes[0]}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggle(item.id)}
                                  className="text-[11px] uppercase tracking-[0.18em] text-ink/50 hover:text-ink"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {panel === 'bag' && bag.length > 0 && (
                <div className="border-t border-ink/15 pt-6 mt-8">
                  <div className="flex items-baseline justify-between text-base">
                    <span className="eyebrow text-ink/60">Subtotal</span>
                    <span className="font-serif text-2xl tabular-nums">€{subtotal}</span>
                  </div>
                  <p className="text-xs text-ink/55 mt-1">
                    Complimentary express courier & garment bag included.
                  </p>
                  {checkoutNotice ? (
                    <p
                      role="status"
                      className="mt-4 p-3 border border-gold/60 bg-stone/40 text-xs leading-relaxed"
                    >
                      Atelier digital preview — your curated bag (€{subtotal}) is ready for private client ordering.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutNotice(true)}
                      className="mt-5 w-full bg-ink text-ivory py-3.5 text-xs uppercase tracking-[0.24em] hover:bg-charcoal transition-colors"
                    >
                      Proceed to checkout
                    </button>
                  )}
                </div>
              )}
            </motion.aside>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
