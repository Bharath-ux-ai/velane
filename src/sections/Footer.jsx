import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight, Check } from 'lucide-react'
import { useReducedMotion } from '../hooks/useAccessibility'

gsap.registerPlugin(ScrollTrigger)

const FOOTER_LINKS = [
  ['Collections', '/shop'],
  ['Customer care', '/info/care'],
  ['Contact', '/info/contact'],
  ['Privacy', '/info/privacy'],
  ['Terms', '/info/terms'],
]

/**
 * Editorial newsletter invitation and monumental house footer with scroll reveal.
 */
export default function Footer() {
  const footerRef = useRef(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const reduced = useReducedMotion()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
    setEmail('')
  }

  useGSAP(
    () => {
      if (reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.footer-reveal', {
          opacity: 0,
          y: 26,
          stagger: 0.1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 84%',
            once: true,
          },
        })

        gsap.fromTo(
          '.footer-wordmark',
          { yPercent: 32, scale: 0.94, opacity: 0.2 },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 85%',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { scope: footerRef, dependencies: [reduced] }
  )

  return (
    <footer
      ref={footerRef}
      className="bg-obsidian text-ivory px-5 md:px-10 pt-20 md:pt-36 pb-8 border-t border-ivory/10 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 pb-16 md:pb-20 border-b border-ivory/10">
        <div className="footer-reveal lg:col-span-7">
          <p className="eyebrow text-gold mb-4">Private Dispatches</p>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-7xl leading-[0.95] tracking-tight max-w-2xl">
            ENTER THE WORLD OF VÉLANE.
          </h2>
          <p className="text-sm text-ivory/65 mt-5 max-w-md leading-relaxed">
            Receive invitations to seasonal trunk shows, early archive releases, and quiet dispatches
            from our Paris studio.
          </p>

          {submitted ? (
            <div
              role="status"
              className="mt-8 inline-flex items-center gap-3 border border-gold/40 bg-charcoal/60 px-5 py-3.5 text-sm text-gold-soft"
            >
              <Check size={16} />
              <span>Preview only — your address is valid and noted for this session.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-8 md:mt-10 flex items-center gap-4 max-w-lg border-b border-ivory/30 focus-within:border-gold transition-colors pb-3"
            >
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                placeholder="Email address"
                className="flex-1 min-w-0 bg-transparent text-sm md:text-base placeholder:text-ivory/35 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-ivory hover:text-gold-soft transition-colors shrink-0 min-h-[40px]"
              >
                Subscribe <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </form>
          )}
        </div>

        <div className="footer-reveal lg:col-span-5 flex flex-col justify-between gap-10 lg:items-end">
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-x-10 gap-y-4 text-xs uppercase tracking-[0.2em]"
          >
            {FOOTER_LINKS.map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className="py-1 text-ivory/75 hover:text-gold-soft transition-colors"
              >
                {label}
              </Link>
            ))}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="py-1 text-ivory/75 hover:text-gold-soft transition-colors"
            >
              Instagram
            </a>
          </nav>

          <div className="text-xs text-ivory/45 lg:text-right space-y-1">
            <p>14 Rue de Castiglione · 75001 Paris</p>
            <p>© {new Date().getFullYear()} VÉLANE Maison. All rights reserved.</p>
          </div>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="footer-wordmark font-serif text-[18.5vw] leading-[0.82] tracking-[0.04em] text-center mt-10 md:mt-14 text-ivory/95 select-none"
      >
        VÉLANE
      </p>
    </footer>
  )
}
