import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight, Heart } from 'lucide-react'
import { useShop } from '../context/Shop'
import { useReducedMotion } from '../hooks/useAccessibility'
import Plate from '../components/Plate'
import { Buy } from '../components/Panel'

gsap.registerPlugin(ScrollTrigger)

/**
 * Editorial new arrivals product showcase rendered on warm ivory with staggered cadence.
 */
export default function Products({
  items,
  title = 'New arrivals',
  eyebrow = 'Seasonal Selection',
  showExploreLink = true,
}) {
  const { wish, toggle, setPanel } = useShop()
  const sectionRef = useRef(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !items.length) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.product-card', {
          y: 36,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced, items.length] }
  )

  return (
    <section
      ref={sectionRef}
      className="bg-ivory text-ink px-5 md:px-10 py-24 md:py-36"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-ink/15 pb-8 mb-14 md:mb-20">
        <div>
          <p className="eyebrow text-ink/55">{eyebrow}</p>
          <h2 className="display mt-3">{title}</h2>
        </div>

        {showExploreLink && (
          <Link to="/shop" className="link text-ink self-start md:self-auto">
            All pieces ({items.length}) <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
        )}
      </div>

      {!items.length ? (
        <div className="py-16 border border-ink/15 px-8 text-center">
          <p className="font-serif text-3xl">No pieces match this filter.</p>
          <p className="text-sm text-ink/65 mt-2">
            Try clearing your search or selecting another chapter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 lg:gap-y-24">
          {items.map((p, idx) => (
            <article
              key={p.id}
              className={`product-card group flex flex-col ${
                idx % 3 === 1 ? 'lg:mt-16' : idx % 3 === 2 ? 'lg:mt-6' : ''
              }`}
            >
              <div className="relative">
                <Link
                  to={`/product/${p.id}`}
                  aria-label={`View ${p.name}`}
                  className="block w-full text-left"
                >
                  <Plate
                    src={p.image}
                    srcSet={p.srcSet}
                    sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
                    tone={p.tone}
                    alt={p.name}
                    priority
                    className="aspect-[3/4]"
                  />
                </Link>

                <button
                  type="button"
                  aria-label={
                    wish.includes(p.id)
                      ? `Remove ${p.name} from wishlist`
                      : `Save ${p.name} to wishlist`
                  }
                  aria-pressed={wish.includes(p.id)}
                  onClick={() => toggle(p.id)}
                  className="absolute top-4 right-4 w-9 h-9 bg-ink/55 text-ivory grid place-items-center hover:bg-ink transition-colors"
                >
                  <Heart
                    size={15}
                    strokeWidth={1.6}
                    fill={wish.includes(p.id) ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="eyebrow text-ink/55">{p.category}</p>
                  <h3 className="font-serif text-2xl md:text-3xl mt-1.5 leading-snug">
                    <Link
                      to={`/product/${p.id}`}
                      className="hover:text-ink/70 transition-colors"
                    >
                      {p.name}
                    </Link>
                  </h3>
                </div>
                <span className="text-sm md:text-base font-normal tabular-nums shrink-0">
                  €{p.price}
                </span>
              </div>

              <p className="text-xs text-ink/60 mt-1.5">{p.fabric}</p>

              <div className="mt-2 flex items-center gap-6">
                <Link
                  to={`/product/${p.id}`}
                  className="text-[11px] uppercase tracking-[0.2em] border-b border-ink/30 pb-0.5 hover:border-gold transition-colors"
                >
                  View piece
                </Link>
                <button
                  type="button"
                  onClick={() => setPanel(p)}
                  className="text-[11px] uppercase tracking-[0.2em] text-ink/65 hover:text-ink transition-colors"
                >
                  Quick view
                </button>
              </div>

              <Buy p={p} compact />
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
