import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../hooks/useAccessibility'

gsap.registerPlugin(ScrollTrigger)

/**
 * Minimal GPU-composited champagne hairline progress bar tracking page scroll across routes.
 */
export default function ScrollProgress() {
  const barRef = useRef(null)
  const { pathname } = useLocation()
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !barRef.current) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { dependencies: [reduced, pathname] }
  )

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  if (reduced) return null

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-40 h-[2px] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="size-full bg-gold origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
