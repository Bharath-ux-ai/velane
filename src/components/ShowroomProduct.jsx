import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Heart } from 'lucide-react'
import { products } from '../data/products'
import { useShop } from '../context/Shop'
import { useReducedMotion } from '../hooks/useAccessibility'
import NeonMarquee from './NeonMarquee'

function ClothingRailBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-0 size-full text-[#111012]"
      fill="none"
    >
      <line x1="120" y1="0" x2="120" y2="96" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
      <line x1="680" y1="0" x2="680" y2="96" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
      <line x1="60" y1="96" x2="740" y2="96" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.5" />
      <path
        d="M400 96 C400 78 414 78 414 91 C414 99 400 105 400 116 L312 156 L488 156 L400 116"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="140" y1="848" x2="660" y2="848" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
    </svg>
  )
}

/**
 * Shared OVERT-inspired Swiss editorial showroom component:
 * 55% multi-image gallery with clothing rail backdrop & circular arrows,
 * 45% bold product details, S/M/L/XL sizing, ADD TO BAG, and bottom neon-lime marquee.
 */
export default function ShowroomProduct({
  product,
  onSelectProduct,
  showTopNav = false,
  showFullPageLink = false,
  enableKeyboardArrows = false,
}) {
  const { bagCount, wish, toggle, add, setPanel } = useShop()
  const reduced = useReducedMotion()

  const productIndex = useMemo(
    () => Math.max(0, products.findIndex((p) => p.id === product.id)),
    [product.id]
  )

  const gallery = useMemo(() => {
    return product.gallery?.length
      ? product.gallery.slice(0, 6)
      : [{ src: product.image, srcSet: product.srcSet, caption: 'Studio View' }]
  }, [product])

  const [imageIndex, setImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState('M')
  const [addedFlash, setAddedFlash] = useState(false)

  const imgWrapRef = useRef(null)
  const infoRef = useRef(null)
  const dirRef = useRef(1)
  const swipeStartRef = useRef({ active: false, x: 0, y: 0 })

  useEffect(() => {
    setImageIndex(0)
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0])
    setAddedFlash(false)
  }, [product.id, product.sizes])

  // Preload adjacent photographs silently for zero-latency switching
  useEffect(() => {
    if (gallery.length <= 1) return
    const urls = [
      gallery[(imageIndex + 1) % gallery.length]?.src,
      gallery[(imageIndex - 1 + gallery.length) % gallery.length]?.src,
    ].filter(Boolean)

    urls.forEach((src) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
    })
  }, [gallery, imageIndex])

  const stepImage = useCallback(
    (delta) => {
      if (gallery.length <= 1) return
      dirRef.current = delta >= 0 ? 1 : -1
      setImageIndex((prev) => (prev + delta + gallery.length) % gallery.length)
    },
    [gallery.length]
  )

  useEffect(() => {
    if (reduced || !imgWrapRef.current) return
    const tween = gsap.fromTo(
      imgWrapRef.current,
      { opacity: 0.4, x: dirRef.current * 24, scale: 1.02 },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      }
    )
    return () => tween.kill()
  }, [imageIndex, product.id, reduced])

  useEffect(() => {
    if (reduced || !infoRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.pd-reveal', {
        y: 16,
        opacity: 0,
        stagger: 0.06,
        duration: 0.6,
        ease: 'power3.out',
      })
    }, infoRef)
    return () => ctx.revert()
  }, [product.id, reduced])

  useEffect(() => {
    if (!enableKeyboardArrows) return
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') stepImage(1)
      else if (e.key === 'ArrowLeft') stepImage(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enableKeyboardArrows, stepImage])

  const handlePointerDown = (e) => {
    if (e.target.closest('button, a')) return
    swipeStartRef.current = { active: true, x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e) => {
    const st = swipeStartRef.current
    if (!st.active) return
    st.active = false
    const dx = e.clientX - st.x
    const dy = e.clientY - st.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepImage(dx < 0 ? 1 : -1)
    }
  }

  const handleAddToBag = () => {
    if (!selectedSize) return
    add(product, selectedSize)
    setAddedFlash(true)
    setTimeout(() => setAddedFlash(false), 1400)
  }

  const currentPhoto = gallery[imageIndex] || gallery[0]
  const isWished = wish.includes(product.id)
  const prevProduct = products[(productIndex - 1 + products.length) % products.length]
  const nextProduct = products[(productIndex + 1) % products.length]
  const TitleTag = showTopNav ? 'h1' : 'h2'

  return (
    <div className="min-h-svh lg:h-svh lg:overflow-hidden bg-[#f2f0eb] text-[#111012] flex flex-col justify-between">
      {/* Top Swiss Navigation (full page header on /product/:id, or showroom strip on homepage) */}
      {showTopNav ? (
        <header className="h-14 md:h-16 px-5 md:px-10 border-b border-[#111012]/12 flex items-center justify-between gap-4 shrink-0 bg-[#f2f0eb]">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#111012]/80 hover:text-[#111012] transition-colors"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span className="hidden sm:inline">Back to collection</span>
            <span className="sm:hidden">Collection</span>
          </Link>

          <Link
            to="/"
            className="font-serif text-xl md:text-2xl tracking-[0.28em] text-[#111012] hover:opacity-70 transition-opacity"
          >
            VÉLANE
          </Link>

          <button
            type="button"
            onClick={() => setPanel('bag')}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#111012] hover:opacity-70 transition-opacity tabular-nums"
          >
            {bagCount > 0 && <span className="w-2 h-2 rounded-full bg-[#9ce600]" />}
            <span>BAG {String(bagCount).padStart(2, '0')}</span>
          </button>
        </header>
      ) : (
        <div className="h-14 px-5 md:px-10 border-b border-[#111012]/12 flex items-center justify-between gap-4 shrink-0 bg-[#f2f0eb]">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#111012]/75 hover:text-[#111012] transition-colors"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Back to collection</span>
          </Link>

          <span className="hidden md:inline text-[10px] uppercase tracking-[0.26em] text-[#111012]/55">
            Act IV · Showroom Edition
          </span>

          <button
            type="button"
            onClick={() => setPanel('bag')}
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#111012] hover:opacity-70 transition-opacity tabular-nums"
          >
            {bagCount > 0 && <span className="w-2 h-2 rounded-full bg-[#9ce600]" />}
            <span>BAG {String(bagCount).padStart(2, '0')}</span>
          </button>
        </div>
      )}

      {/* Main Split Editorial Layout: Left 55% Gallery / Right 45% Details */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[55fr_45fr]">
        {/* Left 55%: Large Garment Photography + Subtle Clothing Rail Silhouette */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStartRef.current.active = false
          }}
          className="relative bg-[#e9e6de] border-b lg:border-b-0 lg:border-r border-[#111012]/12 flex items-center justify-center px-6 py-10 md:py-12 lg:py-8 min-h-[58svh] lg:min-h-0 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        >
          <ClothingRailBackdrop />

          <div className="relative z-10 w-full max-w-[350px] sm:max-w-[390px] lg:max-w-none lg:w-auto lg:h-[64svh] aspect-[3/4] overflow-hidden bg-[#ddd9cf] shadow-[0_24px_60px_rgba(17,16,18,0.12)]">
            <div ref={imgWrapRef} className="size-full will-change-transform">
              <img
                src={currentPhoto.src}
                srcSet={currentPhoto.srcSet}
                sizes="(min-width: 1024px) 440px, 88vw"
                alt={`${product.name} — ${currentPhoto.caption || `View ${imageIndex + 1}`}`}
                loading="eager"
                decoding="async"
                draggable={false}
                className="size-full object-cover"
              />
            </div>
          </div>

          {/* Image Counter & Caption */}
          <div className="pointer-events-none absolute top-4 inset-x-5 md:inset-x-8 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#111012]/65">
            <span className="tabular-nums font-medium text-[#111012]">
              {String(imageIndex + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
            </span>
            <span>{currentPhoto.caption}</span>
          </div>

          {/* Circular Previous / Next Image Controls */}
          <div className="absolute bottom-4 inset-x-5 md:inset-x-8 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Previous product photograph"
                className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-[#111012]/25 bg-[#f2f0eb]/95 text-[#111012] grid place-items-center hover:bg-[#111012] hover:text-[#f2f0eb] hover:border-[#111012] transition-colors"
              >
                <ArrowLeft size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Next product photograph"
                className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-[#111012]/25 bg-[#f2f0eb]/95 text-[#111012] grid place-items-center hover:bg-[#111012] hover:text-[#f2f0eb] hover:border-[#111012] transition-colors"
              >
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex items-center gap-1.5" aria-label="Gallery frame indicators">
              {gallery.map((frame, i) => (
                <button
                  key={frame.src + i}
                  type="button"
                  onClick={() => {
                    dirRef.current = i >= imageIndex ? 1 : -1
                    setImageIndex(i)
                  }}
                  aria-label={`View image ${i + 1}`}
                  aria-current={i === imageIndex ? 'true' : undefined}
                  className={`h-1.5 transition-all ${
                    i === imageIndex ? 'w-6 bg-[#111012]' : 'w-2 bg-[#111012]/25 hover:bg-[#111012]/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right 45%: Product Info & Shopping Controls */}
        <div
          ref={infoRef}
          className="px-6 sm:px-10 lg:px-12 xl:px-14 py-7 lg:py-9 flex flex-col justify-between gap-6 overflow-y-auto"
        >
          <div className="space-y-5">
            <div className="pd-reveal flex items-center justify-between gap-4 border-b border-[#111012]/12 pb-3.5">
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#111012]/55">
                {product.category} · {product.gender}
              </span>

              <div className="flex items-center gap-3.5">
                <span className="text-lg font-medium tabular-nums">€{product.price}</span>
                <button
                  type="button"
                  onClick={() => toggle(product.id)}
                  aria-pressed={isWished}
                  aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="w-8 h-8 grid place-items-center text-[#111012]/70 hover:text-[#111012] transition-colors"
                >
                  <Heart size={16} strokeWidth={1.5} fill={isWished ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            <div className="pd-reveal">
              <TitleTag className="font-serif uppercase text-4xl sm:text-5xl xl:text-[3.25rem] leading-[0.88] tracking-[-0.025em]">
                {product.name}
              </TitleTag>

              <div className="mt-3.5 flex items-center gap-2.5 text-xs uppercase tracking-[0.2em] text-[#111012]/75">
                <span
                  aria-hidden="true"
                  className="w-3 h-3 border border-[#111012]/25 inline-block"
                  style={{ backgroundColor: product.tone }}
                />
                <span>{product.color}</span>
              </div>
            </div>

            <p className="pd-reveal text-sm leading-relaxed text-[#111012]/75 max-w-md">
              {product.description}
            </p>

            <p className="pd-reveal text-[11px] uppercase tracking-[0.18em] text-[#111012]/55">
              {product.fabric}
            </p>

            {/* Size Selector: S / M / L / XL */}
            <div className="pd-reveal pt-1">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#111012]/60 mb-2.5">
                <span>Select Size</span>
                <span>Relaxed Tailoring</span>
              </div>

              <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="Select size">
                {product.sizes.map((size) => {
                  const active = size === selectedSize
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 border text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-[#111012] text-[#f2f0eb] border-[#111012]'
                          : 'bg-transparent text-[#111012] border-[#111012]/22 hover:border-[#111012]'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 bg-[#ccff2e]" />}
                      <span>{size}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Dark Rectangular ADD TO BAG Button */}
            <div className="pd-reveal pt-1 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleAddToBag}
                className="w-full h-12 bg-[#111012] text-[#f2f0eb] text-[11px] uppercase tracking-[0.24em] hover:bg-[#232125] transition-colors flex items-center justify-center gap-2.5"
              >
                {addedFlash ? (
                  <>
                    <Check size={14} className="text-[#ccff2e]" />
                    <span>Added to bag — Size {selectedSize}</span>
                  </>
                ) : (
                  <span>Add to bag — €{product.price}</span>
                )}
              </button>

              {showFullPageLink && (
                <Link
                  to={`/product/${product.id}`}
                  className="inline-flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#111012]/65 hover:text-[#111012] py-1 transition-colors"
                >
                  <span>Open standalone product page</span>
                  <ArrowUpRight size={12} />
                </Link>
              )}
            </div>
          </div>

          {/* Bottom Garment Switcher */}
          <div className="pd-reveal pt-3.5 border-t border-[#111012]/12 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.2em]">
            <button
              type="button"
              onClick={() => onSelectProduct(prevProduct)}
              className="inline-flex items-center gap-1.5 text-[#111012]/65 hover:text-[#111012] transition-colors truncate"
            >
              <ArrowLeft size={12} /> {prevProduct.name}
            </button>
            <button
              type="button"
              onClick={() => onSelectProduct(nextProduct)}
              className="inline-flex items-center gap-1.5 text-[#111012]/65 hover:text-[#111012] transition-colors truncate"
            >
              {nextProduct.name} <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Bottom Neon-Lime Ticker */}
      <NeonMarquee />
    </div>
  )
}
