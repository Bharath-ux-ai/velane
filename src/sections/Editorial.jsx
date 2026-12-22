import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'
import { media } from '../data/media'
import { useReducedMotion } from '../hooks/useAccessibility'
import Plate from '../components/Plate'

gsap.registerPlugin(ScrollTrigger)

const PILLARS = [
  ['01 — Cloth & Weight', 'Milled exclusively in Biella and Kyoto from dense virgin wool and unbleached cotton.'],
  ['02 — Architectural Cut', 'Canvas interlinings and natural shoulder lines engineered to drape without stiffness.'],
  ['03 — Quiet Longevity', 'Numbered editions crafted to remain relevant long after a seasonal calendar passes.'],
]

/**
 * Overlapping editorial brand philosophy spread where giant typography interacts directly
 * with asymmetric atelier photography and differential scroll parallax.
 */
export function Story({ showLink = true }) {
  const sectionRef = useRef(null)
  const revealRef = useRef(null)
  const headlineRef = useRef(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (revealRef.current) {
          gsap.from(revealRef.current, {
            opacity: 0,
            y: 32,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: revealRef.current,
              start: 'top 84%',
              once: true,
            },
          })
        }

        if (headlineRef.current) {
          gsap.from(headlineRef.current, {
            opacity: 0,
            y: 28,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          })

          gsap.fromTo(
            headlineRef.current,
            { yPercent: -5 },
            {
              yPercent: 12,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        }

        gsap.from('.story-pillar', {
          opacity: 0,
          y: 18,
          stagger: 0.1,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.story-pillars',
            start: 'top 85%',
            once: true,
          },
        })

        gsap.fromTo(
          '.story-parallax',
          { yPercent: 6 },
          {
            yPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )

        gsap.fromTo(
          '.story-zoom-inner',
          { scale: 1.08 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'center center',
              scrub: true,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced] }
  )

  return (
    <section ref={sectionRef} className="relative bg-ink text-ivory px-5 md:px-10 py-20 md:py-44 overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        <p className="eyebrow text-gold mb-5">Act VI · Paris Atelier Philosophy</p>

        {/* Overlapping display typography on desktop, clean breathing stack on mobile */}
        <h2
          ref={headlineRef}
          className="relative z-20 font-serif uppercase text-[11.5vw] sm:text-[9.5vw] md:text-[7.4vw] leading-[0.86] tracking-[-0.03em] text-ivory drop-shadow-[0_6px_24px_rgba(7,7,8,0.7)] pointer-events-none select-none mb-8 md:mb-[-5.5vw]"
        >
          NOT MADE TO FOLLOW.
          <br />
          <span className="italic md:pl-[12vw] block">MADE TO DEFINE.</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-end">
          <div className="md:col-span-6 md:col-start-2 story-parallax relative z-10 overflow-hidden">
            <div ref={revealRef} className="story-zoom-inner will-change-transform">
              <Plate
                src={media.story}
                srcSet={media.storySrcSet}
                sizes="(min-width: 768px) 48vw, 100vw"
                tone="#3d3630"
                alt="Master tailor hand-basting wool lapel inside the VÉLANE atelier"
                priority
                className="aspect-[3/4]"
              />
            </div>
          </div>

          <div className="md:col-span-4 md:col-start-9 flex flex-col justify-between gap-12 pb-4">
            <div>
              <p className="font-serif text-2xl md:text-3xl leading-snug text-ivory/95">
                “We begin with cloth: its weight, its fall, the quiet way it remembers a shoulder.”
              </p>
              <p className="text-sm leading-relaxed text-ivory/70 mt-6">
                Every VÉLANE silhouette starts on an unbleached linen dress form rather than a
                trend board. Basted by hand and stripped of ornamental noise, each garment waits
                quietly to be finished by its wearer.
              </p>

              {showLink && (
                <Link to="/story" className="link text-ivory mt-8">
                  Read full story <ArrowUpRight size={14} strokeWidth={1.5} />
                </Link>
              )}
            </div>

            <div className="story-pillars border-t border-ivory/15 pt-7 space-y-5">
              {PILLARS.map(([heading, body]) => (
                <div key={heading} className="story-pillar">
                  <h3 className="eyebrow text-gold-soft">{heading}</h3>
                  <p className="text-xs md:text-sm text-ivory/65 mt-1 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Full-width cinematic campaign frame used on the dedicated /story narrative page.
 */
export function Campaign() {
  const sectionRef = useRef(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.campaign-frame',
          { scale: 1.1 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced] }
  )

  return (
    <section
      ref={sectionRef}
      className="relative h-[86svh] min-h-[560px] w-full overflow-hidden bg-obsidian text-ivory"
    >
      <div className="campaign-frame absolute inset-0 will-change-transform">
        <Plate
          src={media.campaign}
          srcSet={media.campaignSrcSet}
          sizes="100vw"
          tone="#4b3f37"
          alt="VÉLANE After Dark campaign film still"
          priority
          className="size-full"
        />
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-obsidian/55"
      />

      <div className="relative z-10 size-full flex flex-col items-center justify-center text-center px-6">
        <p className="eyebrow text-gold-soft mb-4">Autumn / Winter Campaign Study</p>
        <h2 className="display">AFTER DARK</h2>
        <p className="text-sm md:text-base text-ivory/75 max-w-md mt-4">
          Limestone, shadow, and long-line cashmere filmed in late Paris afternoon light.
        </p>
        <Link to="/shop" className="link text-ivory mt-8">
          View the pieces <ArrowUpRight size={14} strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  )
}
