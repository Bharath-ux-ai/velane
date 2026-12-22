import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'
import { media } from '../data/media'
import { useReducedMotion } from '../hooks/useAccessibility'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-choreographed typographic monolith with opposing scrubbed text motion
 * and GPU-composited campaign frame expansion on both desktop and mobile.
 */
export default function ManifestoExpand() {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '+=110%',
            pin: true,
            scrub: true,
            fastScrollEnd: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        tl.fromTo(frameRef.current, { scale: 0.42 }, { scale: 1.0, ease: 'none', duration: 1 }, 0)
          .fromTo('.manifesto-top', { xPercent: 4 }, { xPercent: -16, opacity: 0.08, duration: 0.8 }, 0)
          .fromTo('.manifesto-mid', { scale: 0.94, opacity: 1 }, { scale: 1.08, opacity: 0, duration: 0.55 }, 0.05)
          .fromTo('.manifesto-bot', { xPercent: -4 }, { xPercent: 16, opacity: 0.08, duration: 0.8 }, 0)
          .fromTo(
            '.manifesto-caption',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.42 },
            0.55
          )
      })

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          frameRef.current,
          { scale: 0.56, opacity: 0.45 },
          {
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'bottom 45%',
              scrub: true,
            },
          }
        )

        gsap.fromTo(
          '.manifesto-top',
          { xPercent: 12 },
          {
            xPercent: -12,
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
          '.manifesto-mid',
          { scale: 0.9, opacity: 0.7 },
          {
            scale: 1.06,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'center center',
              scrub: true,
            },
          }
        )

        gsap.fromTo(
          '.manifesto-bot',
          { xPercent: -12 },
          {
            xPercent: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )

        gsap.from('.manifesto-caption', {
          opacity: 0,
          y: 22,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 45%', once: true },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [reduced] }
  )

  return (
    <section
      ref={sectionRef}
      className="relative h-[88svh] md:h-svh min-h-[560px] w-full overflow-hidden bg-obsidian text-ivory flex items-center justify-center"
    >
      <div
        ref={frameRef}
        className="absolute inset-0 origin-center will-change-transform"
      >
        <img
          src={media.campaign}
          srcSet={media.campaignSrcSet}
          sizes="100vw"
          loading="eager"
          decoding="async"
          alt="VÉLANE After Dark architectural limestone campaign"
          className="size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-obsidian/55"
        />
      </div>

      <div className="pointer-events-none relative z-10 w-full px-5 md:px-10 select-none">
        <div className="font-serif uppercase leading-[0.86] tracking-[-0.03em] text-center md:text-left">
          <div className="manifesto-top text-[14vw] md:text-[9.8vw] text-ivory">
            THE ART
          </div>
          <div className="manifesto-mid text-[11.5vw] md:text-[8.5vw] italic text-gold-soft md:text-center my-2">
            OF HAUTE
          </div>
          <div className="manifesto-bot text-[14vw] md:text-[9.8vw] md:text-right text-ivory">
            SILHOUETTE.
          </div>
        </div>
      </div>

      <div
        className={`manifesto-caption absolute bottom-8 md:bottom-10 inset-x-5 md:inset-x-10 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-5 ${
          reduced ? 'opacity-100' : 'md:opacity-0'
        }`}
      >
        <div>
          <p className="eyebrow text-gold-soft">Act II · After Dark</p>
          <p className="font-serif text-2xl sm:text-3xl md:text-5xl mt-1.5">
            Limestone, silence &amp; long-line cashmere.
          </p>
        </div>

        <Link to="/shop" className="link text-ivory self-start sm:self-auto shrink-0">
          View the campaign pieces <ArrowUpRight size={14} strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  )
}
