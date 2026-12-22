import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight } from 'lucide-react'
import { collections } from '../data/products'
import { useReducedMotion } from '../hooks/useAccessibility'
import Plate from '../components/Plate'

gsap.registerPlugin(ScrollTrigger)

/**
 * Editorial asymmetric collection showcase across three curated house chapters.
 */
export default function Collections() {
  const sectionRef = useRef(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.col-reveal').forEach((el) => {
          gsap.from(el, {
            clipPath: 'inset(14% 0% 0% 0%)',
            opacity: 0.2,
            duration: 1.35,
            ease: 'power3.inOut',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          })
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced] }
  )

  return (
    <section ref={sectionRef} className="bg-ink text-ivory px-5 md:px-10 py-24 md:py-36">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-ivory/10 pb-10 mb-16 md:mb-24">
        <div>
          <p className="eyebrow text-gold">Curated Chapters</p>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl mt-3 tracking-tight">
            THE ARCHIVE
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ivory/70">
          Three silhouettes of restraint—shaped in double-faced virgin wool, raw long-staple
          poplin, and brushed Mongolian cashmere.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-20 md:gap-y-24">
        {collections.map((c) => (
          <Link
            key={c.name}
            to={`/shop?c=${encodeURIComponent(c.name)}`}
            className={`group flex flex-col ${c.span}`}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-ivory/55 mb-3">
              <span>Chapter {c.index}</span>
              <span className="group-hover:text-gold transition-colors">View pieces</span>
            </div>

            <div className="col-reveal">
              <Plate
                src={c.image}
                srcSet={c.srcSet}
                sizes={c.sizesAttr}
                tone={c.tone}
                alt={c.name}
                priority
                className={c.aspect}
              />
            </div>

            <div className="mt-5 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-3xl md:text-5xl group-hover:text-gold-soft transition-colors">
                  {c.name}
                </h3>
                <p className="text-sm text-ivory/65 mt-2 max-w-md">{c.subtitle}</p>
              </div>
              <ArrowRight
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-ivory/40 group-hover:text-gold group-hover:translate-x-1 transition-all"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
