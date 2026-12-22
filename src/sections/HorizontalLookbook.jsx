import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'
import { collections, products } from '../data/products'
import { useShop } from '../context/Shop'
import { useReducedMotion } from '../hooks/useAccessibility'
import Plate from '../components/Plate'

gsap.registerPlugin(ScrollTrigger)

/**
 * Controlled horizontal editorial sequence on desktop with scrubbed title & plate depth;
 * rich GPU-animated vertical spreads & parallax overlays on mobile.
 */
export default function HorizontalLookbook() {
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const { setPanel } = useShop()
  const reduced = useReducedMotion()

  const essentials = collections[0]
  const tailoring = collections[1]
  const signature = collections[2]

  const shirt = products.find((p) => p.id === 'shirt') || products[1]
  const knit = products.find((p) => p.id === 'knit') || products[4]
  const blazer = products.find((p) => p.id === 'blazer') || products[0]
  const trousers = products.find((p) => p.id === 'trousers') || products[3]
  const coat = products.find((p) => p.id === 'coat') || products[5] || products[0]

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current
        if (!track) return

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth)

        const horizTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: true,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        })

        gsap.to('.horiz-watermark', {
          xPercent: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })

        // Subtle horizontal parallax on chapter headings & floating plates along the rail
        gsap.utils.toArray('.lookbook-float').forEach((el) => {
          gsap.fromTo(
            el,
            { x: 48 },
            {
              x: -48,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                containerAnimation: horizTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          )
        })

        gsap.utils.toArray('.lookbook-zoom').forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 1.07 },
            {
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                containerAnimation: horizTween,
                start: 'left right',
                end: 'center center',
                scrub: true,
              },
            }
          )
        })
      })

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.mob-reveal').forEach((el) => {
          gsap.from(el, {
            opacity: 0,
            y: 32,
            scale: 0.95,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          })
        })

        gsap.utils.toArray('.mob-title').forEach((el) => {
          gsap.fromTo(
            el,
            { x: 24 },
            {
              x: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        })

        gsap.utils.toArray('.mob-parallax').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 22 },
            {
              y: -22,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        })
      })

      return () => mm.revert()
    },
    { scope: containerRef, dependencies: [reduced] }
  )

  return (
    <section
      ref={containerRef}
      className="relative bg-ink text-ivory overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="horiz-watermark hidden md:flex items-center pointer-events-none absolute inset-y-0 left-0 whitespace-nowrap font-serif text-[26vh] uppercase tracking-[-0.03em] text-ivory/[0.035] select-none z-0"
      >
        FORM · FABRIC · IDENTITY · SILHOUETTE · VÉLANE ·
      </div>

      <div
        ref={trackRef}
        className="relative z-10 flex flex-col md:flex-row md:h-svh md:w-max will-change-transform"
      >
        {/* SLIDE 1: THE ESSENTIALS */}
        <article className="relative w-full md:w-[92vw] md:h-full px-5 md:px-14 py-14 md:py-10 flex flex-col justify-between shrink-0">
          <div className="flex items-baseline justify-between gap-4">
            <span className="eyebrow text-gold">Act III · Archive · 01</span>
            <Link
              to={`/shop?c=${encodeURIComponent(essentials.name)}`}
              className="link text-ivory"
            >
              Enter Essentials <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="relative my-7 md:my-auto grid grid-cols-12 items-center">
            <div className="col-span-10 md:col-span-6 md:col-start-2 mob-reveal overflow-hidden">
              <div className="lookbook-zoom">
                <Plate
                  src={essentials.image}
                  srcSet={essentials.srcSet}
                  sizes="(min-width: 768px) 46vw, 85vw"
                  tone={essentials.tone}
                  alt={essentials.name}
                  priority
                  className="aspect-[3/4] max-h-[60svh]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPanel(shirt)}
              aria-label={`Inspect ${shirt.name}`}
              className="lookbook-float mob-parallax group col-span-7 col-start-6 md:col-span-3 md:col-start-7 -mt-16 md:mt-16 text-left relative z-20"
            >
              <Plate
                src={shirt.image}
                srcSet={shirt.srcSet}
                sizes="(min-width: 768px) 24vw, 56vw"
                tone={shirt.tone}
                alt={shirt.name}
                priority
                className="aspect-[3/4] max-h-[48svh] shadow-2xl"
              />
              <span className="block mt-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory/85 group-hover:text-gold transition-colors">
                {shirt.name} · €{shirt.price}
              </span>
            </button>

            <h2 className="mob-title lookbook-float pointer-events-none col-span-12 md:col-start-1 font-serif text-[12.5vw] md:text-[7vw] uppercase leading-[0.86] tracking-[-0.03em] text-ivory drop-shadow-[0_4px_18px_rgba(7,7,8,0.7)] mt-3 md:-mt-24 z-30">
              THE ESSENTIALS
            </h2>
          </div>

          <p className="max-w-sm text-xs md:text-sm text-ivory/65">
            {essentials.subtitle}
          </p>
        </article>

        {/* SLIDE 2: EDITORIAL INTERLUDE */}
        <article className="relative w-full md:w-[70vw] md:h-full px-5 md:px-10 py-14 md:py-10 flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-10 shrink-0">
          <button
            type="button"
            onClick={() => setPanel(knit)}
            aria-label={`Inspect ${knit.name}`}
            className="mob-reveal group w-full md:w-[32vw] text-left overflow-hidden"
          >
            <div className="lookbook-zoom">
              <Plate
                src={knit.image}
                srcSet={knit.srcSet}
                sizes="(min-width: 768px) 32vw, 100vw"
                tone={knit.tone}
                alt={knit.name}
                priority
                className="aspect-[3/4] max-h-[68svh]"
              />
            </div>
            <span className="inline-flex items-center gap-2 mt-3 text-[11px] uppercase tracking-[0.2em] text-ivory/80 group-hover:text-gold transition-colors">
              {knit.name} · €{knit.price} <ArrowUpRight size={13} />
            </span>
          </button>

          <div className="mob-reveal lookbook-float md:max-w-xs space-y-5">
            <p className="eyebrow text-gold-soft">02 / Tactile Restraint</p>
            <blockquote className="font-serif text-3xl md:text-4xl leading-[1.08] text-ivory">
              “Strip away noise until only posture, weight, and drape speak.”
            </blockquote>
            <p className="text-xs md:text-sm leading-relaxed text-ivory/65">
              Unbleached Mongolian cashmere knitted in dense 5-gauge fisherman rib to hold
              architectural volume in silence.
            </p>
          </div>
        </article>

        {/* SLIDE 3: MODERN TAILORING */}
        <article className="relative w-full md:w-[98vw] md:h-full bg-ivory text-ink px-5 md:px-14 py-14 md:py-10 flex flex-col justify-between shrink-0">
          <div className="flex items-baseline justify-between gap-4">
            <span className="eyebrow text-ink/55">Chapter 02 · Architectural Cut</span>
            <Link
              to={`/shop?c=${encodeURIComponent(tailoring.name)}`}
              className="link text-ink"
            >
              Enter Tailoring <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="relative my-7 md:my-auto grid grid-cols-12 gap-4 items-center">
            <div className="col-span-9 md:col-span-4 mob-reveal overflow-hidden">
              <div className="lookbook-zoom">
                <Plate
                  src={tailoring.image}
                  srcSet={tailoring.srcSet}
                  sizes="(min-width: 768px) 32vw, 75vw"
                  tone={tailoring.tone}
                  alt={tailoring.name}
                  priority
                  className="aspect-[3/4] max-h-[58svh]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPanel(blazer)}
              aria-label={`Inspect ${blazer.name}`}
              className="lookbook-float mob-parallax group col-span-6 col-start-7 md:col-span-3 md:col-start-6 -mt-14 md:mt-12 text-left relative z-20"
            >
              <Plate
                src={blazer.image}
                srcSet={blazer.srcSet}
                sizes="(min-width: 768px) 22vw, 50vw"
                tone={blazer.tone}
                alt={blazer.name}
                priority
                className="aspect-[3/4] max-h-[48svh]"
              />
              <span className="block mt-2 text-[11px] uppercase tracking-[0.2em] text-ink/85 group-hover:text-ink">
                {blazer.name} · €{blazer.price}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPanel(trousers)}
              aria-label={`Inspect ${trousers.name}`}
              className="group hidden md:block md:col-span-3 md:col-start-10 -mt-10 text-left"
            >
              <Plate
                src={trousers.image}
                srcSet={trousers.srcSet}
                sizes="22vw"
                tone={trousers.tone}
                alt={trousers.name}
                priority
                className="aspect-[3/4] max-h-[48svh]"
              />
              <span className="block mt-2 text-[11px] uppercase tracking-[0.2em] text-ink/80">
                {trousers.name} · €{trousers.price}
              </span>
            </button>

            <h2 className="mob-title lookbook-float pointer-events-none col-span-12 font-serif text-[12vw] md:text-[6.8vw] uppercase leading-[0.86] tracking-[-0.03em] text-ink mt-3 md:-mt-16 z-30">
              MODERN TAILORING
            </h2>
          </div>

          <p className="max-w-sm text-xs md:text-sm text-ink/70">
            {tailoring.subtitle}
          </p>
        </article>

        {/* SLIDE 4: SIGNATURE COLLECTION */}
        <article className="relative w-full md:w-[94vw] md:h-full bg-obsidian text-ivory px-5 md:px-14 py-14 md:py-10 flex flex-col justify-between shrink-0">
          <div className="flex items-baseline justify-between gap-4">
            <span className="eyebrow text-gold">Chapter 03 · Runway Archive</span>
            <Link
              to={`/shop?c=${encodeURIComponent(signature.name)}`}
              className="link text-ivory"
            >
              Enter Signature <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="relative my-7 md:my-auto grid grid-cols-12 items-end gap-4">
            <div className="col-span-12 md:col-span-8 mob-reveal overflow-hidden">
              <div className="lookbook-zoom">
                <Plate
                  src={signature.image}
                  srcSet={signature.srcSet}
                  sizes="(min-width: 768px) 62vw, 100vw"
                  tone={signature.tone}
                  alt={signature.name}
                  priority
                  className="aspect-[16/9] max-h-[60svh]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPanel(coat)}
              aria-label={`Inspect ${coat.name}`}
              className="lookbook-float mob-parallax group col-span-6 col-start-7 md:col-span-3 md:col-start-9 -mt-10 md:mt-0 text-left relative z-20"
            >
              <Plate
                src={coat.image}
                srcSet={coat.srcSet}
                sizes="(min-width: 768px) 22vw, 50vw"
                tone={coat.tone}
                alt={coat.name}
                priority
                className="aspect-[3/4] max-h-[54svh]"
              />
              <span className="block mt-2 text-[11px] uppercase tracking-[0.2em] text-ivory/85 group-hover:text-gold transition-colors">
                {coat.name} · €{coat.price}
              </span>
            </button>

            <h2 className="mob-title lookbook-float pointer-events-none col-span-12 font-serif text-[12.5vw] md:text-[7.2vw] uppercase leading-[0.86] tracking-[-0.03em] text-ivory mt-2 md:-mt-14 z-30">
              SIGNATURE
            </h2>
          </div>

          <p className="max-w-sm text-xs md:text-sm text-ivory/65">
            {signature.subtitle}
          </p>
        </article>
      </div>
    </section>
  )
}
