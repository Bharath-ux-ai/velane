import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Heart } from 'lucide-react'
import { products } from '../data/products'
import { useShop } from '../context/Shop'
import { useReducedMotion } from '../hooks/useAccessibility'
import Plate from '../components/Plate'

gsap.registerPlugin(ScrollTrigger)

/**
 * Experimental editorial lookbook index pairing oversized kinetic typography
 * with a scroll-animated interactive garment ledger and live hover visual crossfade.
 */
export default function ArchiveIndex() {
  const sectionRef = useRef(null)
  const [activeId, setActiveId] = useState(products[0]?.id)
  const { wish, toggle, setPanel } = useShop()
  const reduced = useReducedMotion()

  const activeItem = products.find((p) => p.id === activeId) || products[0]
  const featuredLead = products[0]

  useEffect(() => {
    products.forEach((p) => {
      if (!p.image) return
      const img = new Image()
      img.decoding = 'async'
      img.src = p.image
    })
  }, [])

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.archive-word', {
          yPercent: 105,
          opacity: 0,
          stagger: 0.1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        })

        gsap.fromTo(
          '.archive-lead',
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'center top',
              scrub: true,
            },
          }
        )

        gsap.fromTo(
          '.archive-drift-left',
          { xPercent: 3 },
          {
            xPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'center top',
              scrub: true,
            },
          }
        )

        gsap.fromTo(
          '.archive-drift-right',
          { xPercent: -3 },
          {
            xPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'center top',
              scrub: true,
            },
          }
        )

        gsap.from('.archive-row', {
          opacity: 0,
          y: 20,
          stagger: 0.08,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.archive-ledger',
            start: 'top 82%',
            once: true,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced] }
  )

  return (
    <section ref={sectionRef} className="bg-ivory text-ink px-5 md:px-10 py-20 md:py-40">
      {/* Upper Typographic Monolith + Overlapping Portrait */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-8">
          <p className="eyebrow text-ink/55 mb-5">Act V · Editorial Index</p>
          <h2 className="font-serif uppercase text-[14.5vw] sm:text-[12vw] md:text-[8.6vw] leading-[0.86] tracking-[-0.03em]">
            <span className="archive-drift-left block overflow-hidden">
              <span className="archive-word block">FORM.</span>
            </span>
            <span className="archive-drift-right block overflow-hidden">
              <span className="archive-word italic md:pl-[10vw] block">FABRIC.</span>
            </span>
            <span className="archive-drift-left block overflow-hidden">
              <span className="archive-word block">IDENTITY.</span>
            </span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPanel(featuredLead)}
          aria-label={`Quick view ${featuredLead.name}`}
          className="archive-lead group md:col-span-4 md:-mt-10 text-left w-full"
        >
          <Plate
            src={featuredLead.image}
            srcSet={featuredLead.srcSet}
            sizes="(min-width: 768px) 30vw, 100vw"
            tone={featuredLead.tone}
            alt={featuredLead.name}
            priority
            className="aspect-[3/4]"
          />
          <span className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink/70 group-hover:text-ink">
            <span>{featuredLead.name}</span>
            <span>€{featuredLead.price}</span>
          </span>
        </button>
      </div>

      {/* Lower Asymmetric Interactive Runway Ledger + Sticky Floating Plate */}
      <div className="mt-16 md:mt-32 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        <div className="archive-ledger md:col-span-7 border-t border-ink/20 divide-y divide-ink/15">
          {products.map((item, idx) => {
            const isSelected = item.id === activeItem.id
            const isWished = wish.includes(item.id)

            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onFocus={() => setActiveId(item.id)}
                className={`archive-row group py-5 md:py-7 flex items-center justify-between gap-3 sm:gap-4 transition-colors ${
                  isSelected ? 'text-ink' : 'text-ink/65 hover:text-ink'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPanel(item)}
                  className="flex items-center gap-4 md:gap-8 text-left flex-1 min-w-0 active:scale-[0.99] transition-transform"
                >
                  <span className="eyebrow text-ink/45 shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="md:hidden w-16 shrink-0">
                    <Plate
                      src={item.image}
                      srcSet={item.srcSet}
                      sizes="64px"
                      tone={item.tone}
                      alt={item.name}
                      className="aspect-[3/4]"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-serif text-xl sm:text-3xl md:text-4xl leading-tight truncate">
                      {item.name}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-ink/55 mt-1">
                      {item.category} · {item.gender}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 sm:gap-6 shrink-0">
                  <span className="text-sm md:text-base tabular-nums font-normal">
                    €{item.price}
                  </span>

                  <button
                    type="button"
                    aria-label={
                      isWished ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`
                    }
                    aria-pressed={isWished}
                    onClick={() => toggle(item.id)}
                    className="w-10 h-10 grid place-items-center text-ink/65 hover:text-ink transition-colors"
                  >
                    <Heart size={16} strokeWidth={1.5} fill={isWished ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    aria-label={`Inspect ${item.name}`}
                    onClick={() => setPanel(item)}
                    className="hidden sm:inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] border-b border-ink/35 pb-0.5 hover:border-gold transition-colors"
                  >
                    Inspect <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            )
          })}

          <div className="pt-8 md:pt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="text-xs md:text-sm text-ink/65 max-w-sm">
              Tap any garment above to inspect craft details, sizing, and bag actions—or enter the
              full seasonal boutique.
            </p>
            <Link to="/shop" className="link text-ink self-start sm:self-auto shrink-0">
              Enter the shop <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Sticky Floating Photographic Preview on Desktop */}
        <div className="hidden md:block md:col-span-4 md:col-start-9 sticky top-28">
          <Link
            to={`/product/${activeItem.id}`}
            aria-label={`Open ${activeItem.name} product experience`}
            className="block w-full text-left group"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-stone">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Plate
                    src={activeItem.image}
                    srcSet={activeItem.srcSet}
                    sizes="30vw"
                    tone={activeItem.tone}
                    alt={activeItem.name}
                    priority
                    className="size-full"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow text-ink/55">{activeItem.fabric}</p>
                <p className="font-serif text-2xl mt-1 group-hover:underline">{activeItem.name}</p>
              </div>
              <span className="text-sm tabular-nums">€{activeItem.price}</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
