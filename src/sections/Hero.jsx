import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { media } from '../data/media'
import { useMediaQuery, useReducedMotion } from '../hooks/useAccessibility'

gsap.registerPlugin(ScrollTrigger)

const HeroSilk = lazy(() => import('../three/HeroSilk'))

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

/**
 * Full-viewport asymmetric haute-couture hero with WebGL silk cloth distortion
 * and synchronized SVG ripple + elastic 3D pull applied directly to the couture typography.
 */
export default function Hero({ ready }) {
  const sectionRef = useRef(null)
  const textWarpRef = useRef(null)
  const dispMapRef = useRef(null)
  const turbRef = useRef(null)

  const [inView, setInView] = useState(true)
  const [silkReady, setSilkReady] = useState(false)
  const [dragging, setDragging] = useState(false)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduced = useReducedMotion()

  const interactionRef = useRef({
    target: { x: 0.5, y: 0.5 },
    prev: { x: 0.5, y: 0.5 },
    pull: { x: 0, y: 0 },
    textEnergy: 0,
    hasMoved: false,
    dragging: false,
    moving: false,
    spawnBurst: false,
  })

  const handleSilkReady = useCallback(() => {
    setSilkReady(true)
  }, [])

  useEffect(() => {
    if (ready && inView) {
      const raf = requestAnimationFrame(() => interactionRef.current.wakeWebGL?.())
      return () => cancelAnimationFrame(raf)
    }
  }, [ready, inView])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const wakeTextLoopRef = useRef(null)

  // Synchronize SVG ripple displacement & elastic 3D cloth pull directly onto the hero text,
  // sleeping automatically when settled so scroll performance stays effortless.
  useEffect(() => {
    let rafId = 0
    let running = false
    let smoothX = 0
    let smoothY = 0
    let smoothScale = 0
    let phase = 0
    let lastTime = performance.now()

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const input = interactionRef.current
      const targetX = input.pull.x * 165
      const targetY = -input.pull.y * 135
      const targetScale = input.dragging ? 34 : input.textEnergy * 18

      smoothX += (targetX - smoothX) * Math.min(1, dt * 14)
      smoothY += (targetY - smoothY) * Math.min(1, dt * 14)
      smoothScale += (targetScale - smoothScale) * Math.min(1, dt * 10)
      input.textEnergy *= Math.exp(-3.6 * dt)

      const wrap = textWarpRef.current
      const disp = dispMapRef.current
      const turb = turbRef.current

      const isActive =
        input.dragging ||
        input.textEnergy > 0.005 ||
        Math.abs(smoothX) > 0.15 ||
        Math.abs(smoothY) > 0.15 ||
        smoothScale > 0.35

      if (wrap) {
        if (isActive) {
          phase += dt * (input.dragging ? 2.8 : 1.4)
          const skewX = clamp(smoothX * 0.12, -8, 8)
          const rotY = clamp(smoothX * 0.11, -7, 7)
          const rotX = clamp(-smoothY * 0.09, -6, 6)

          wrap.style.transform = `perspective(1000px) translate3d(${smoothX.toFixed(2)}px, ${smoothY.toFixed(2)}px, 0) skewX(${skewX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`
          wrap.style.filter = 'url(#hero-silk-warp)'

          if (disp) disp.setAttribute('scale', smoothScale.toFixed(2))
          if (turb) {
            const fx = (0.011 + Math.sin(phase) * 0.0025).toFixed(4)
            const fy = (0.024 + Math.cos(phase * 0.85) * 0.003).toFixed(4)
            turb.setAttribute('baseFrequency', `${fx} ${fy}`)
          }
        } else {
          if (wrap.style.transform || wrap.style.filter) {
            wrap.style.transform = ''
            wrap.style.filter = ''
            if (disp) disp.setAttribute('scale', '0')
          }
          running = false
          rafId = 0
          return
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    wakeTextLoopRef.current = () => {
      if (running) return
      running = true
      lastTime = performance.now()
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      wakeTextLoopRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  const updatePointer = useCallback((clientX, clientY, isDragActive) => {
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect || !rect.width || !rect.height) return
    const nx = clamp((clientX - rect.left) / rect.width, 0, 1)
    const ny = clamp(1 - (clientY - rect.top) / rect.height, 0, 1)
    const input = interactionRef.current

    if (!input.hasMoved) {
      input.prev = { x: nx, y: ny }
      input.hasMoved = true
    } else {
      const dx = nx - input.prev.x
      const dy = ny - input.prev.y
      const gain = isDragActive ? 1.15 : 0.25
      const speed = Math.hypot(dx, dy)
      input.pull = {
        x: clamp(input.pull.x + dx * gain, -0.18, 0.18),
        y: clamp(input.pull.y + dy * gain, -0.18, 0.18),
      }
      input.textEnergy = clamp(input.textEnergy + speed * (isDragActive ? 9 : 2.5), 0, 1)
      input.prev = { x: nx, y: ny }
    }

    input.target = { x: nx, y: ny }
    input.moving = true
    input.wakeWebGL?.()
    wakeTextLoopRef.current?.()
  }, [])

  useEffect(() => {
    const onWindowMove = (e) => {
      if (!interactionRef.current.dragging) return
      updatePointer(e.clientX, e.clientY, true)
    }

    const stopDrag = () => {
      if (!interactionRef.current.dragging) return
      interactionRef.current.dragging = false
      setDragging(false)
    }

    window.addEventListener('pointermove', onWindowMove, { passive: true })
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    return () => {
      window.removeEventListener('pointermove', onWindowMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
    }
  }, [updatePointer])

  const handlePointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('a, button')) return
    const rect = sectionRef.current?.getBoundingClientRect()
    if (rect && rect.width && rect.height) {
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1)
      const ny = clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1)
      interactionRef.current.prev = { x: nx, y: ny }
      interactionRef.current.target = { x: nx, y: ny }
      interactionRef.current.hasMoved = true
    }
    interactionRef.current.dragging = true
    interactionRef.current.spawnBurst = true
    interactionRef.current.textEnergy = 1
    interactionRef.current.wakeWebGL?.()
    setDragging(true)
    wakeTextLoopRef.current?.()
  }

  const handlePointerMove = (e) => {
    if (interactionRef.current.dragging) return
    updatePointer(e.clientX, e.clientY, false)
  }

  useGSAP(
    () => {
      if (!ready || reduced) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.hero-camera-push',
          { scale: 1.05 },
          { scale: 1.0, duration: 2.6, ease: 'power3.out' }
        )

        gsap.from('.hero-word', {
          yPercent: 115,
          duration: 1.4,
          stagger: 0.14,
          delay: 0.15,
          ease: 'power4.out',
        })

        gsap.from('.hero-fade', {
          opacity: 0,
          y: 16,
          duration: 1.0,
          stagger: 0.1,
          delay: 0.45,
          ease: 'power3.out',
        })

        gsap.to('.hero-media-wrap', {
          scale: 1.14,
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })

        gsap.to('.hero-shift-left', {
          xPercent: -10,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })

        gsap.to('.hero-shift-right', {
          xPercent: 8,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [ready, reduced] }
  )

  return (
    <section
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onDragStart={(e) => e.preventDefault()}
      className={`relative h-svh min-h-[580px] w-full overflow-hidden bg-obsidian text-ivory flex flex-col justify-between pt-20 pb-8 md:pt-28 md:pb-14 px-5 md:px-10 touch-pan-y select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Inline SVG liquid silk ripple filter applied to hero typography during drag */}
      <svg aria-hidden="true" className="absolute w-0 h-0 overflow-hidden pointer-events-none">
        <defs>
          <filter id="hero-silk-warp" x="-18%" y="-22%" width="136%" height="144%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.011 0.024"
              numOctaves="2"
              seed="5"
              result="silkNoise"
            />
            <feDisplacementMap
              ref={dispMapRef}
              in="SourceGraphic"
              in2="silkNoise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Background film & interactive silk shader layer */}
      <div className="hero-media-wrap pointer-events-none absolute inset-0 will-change-transform">
        <div className="hero-camera-push size-full will-change-transform">
          {media.heroVideo ? (
            <video
              className="size-full object-cover"
              src={media.heroVideo}
              poster={media.heroPoster ?? undefined}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <>
              {media.heroPoster ? (
                <picture className="block size-full">
                  {media.heroPosterMobile && (
                    <source media="(max-width: 767px)" srcSet={media.heroPosterMobile} />
                  )}
                  <img
                    src={media.heroPoster}
                    srcSet={media.heroPosterSrcSet}
                    sizes="100vw"
                    alt="VÉLANE Autumn / Winter couture silhouette"
                    draggable={false}
                    decoding="sync"
                    fetchPriority="high"
                    className="size-full object-cover object-center md:translate-x-[11%] md:[mask-image:linear-gradient(to_right,transparent_0%,black_18%)]"
                  />
                </picture>
              ) : (
                <div
                  aria-hidden="true"
                  className="size-full bg-[radial-gradient(ellipse_40%_80%_at_72%_32%,#524941,#0c0b0d)]"
                />
              )}

              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
                  silkReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <Suspense fallback={null}>
                  <HeroSilk
                    active={inView}
                    isMobile={isMobile}
                    interactionRef={interactionRef}
                    onReady={handleSilkReady}
                  />
                </Suspense>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Atmospheric studio light grading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/55 via-obsidian/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/75 via-transparent to-obsidian/30"
      />
      <div aria-hidden="true" className="editorial-grain absolute inset-0" />

      {/* Top asymmetric couture stamp */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-6">
        <div className="hero-fade">
          <p className="eyebrow text-gold-soft">Act I · Couture Edition</p>
          <p className="text-[11px] uppercase tracking-[0.22em] text-ivory/50 mt-1">
            Paris · Autumn / Winter
          </p>
        </div>
      </div>

      {/* Visible couture typography wrapped in silk warp container */}
      <div className="pointer-events-none relative z-10 my-auto py-4 select-none">
        <div ref={textWarpRef} className="will-change-transform">
          <h1 className="font-serif font-normal uppercase leading-[0.86] tracking-[-0.025em] text-ivory">
            <span className="hero-shift-left block overflow-hidden">
              <span className="hero-word block text-[14.5vw] sm:text-[12vw] md:text-[9.5vw]">
                SCULPTED
              </span>
            </span>
            <span className="hero-shift-right block overflow-hidden md:pl-[14.5vw] mt-1 md:-mt-1">
              <span className="hero-word block text-[13vw] sm:text-[11vw] md:text-[8.8vw] italic text-gold-soft">
                IN SILK
              </span>
            </span>
            <span className="hero-shift-left block overflow-hidden md:pl-[2vw] mt-1 md:-mt-1">
              <span className="hero-word block text-[14.5vw] sm:text-[12vw] md:text-[9.5vw]">
                &amp; SHADOW.
              </span>
            </span>
          </h1>

          <p className="hero-fade mt-5 text-[11px] uppercase tracking-[0.2em] text-ivory/75">
            Hand-basted wool · Bias-cut charmeuse
          </p>
        </div>
      </div>

      {/* Bottom editorial navigation & silk drag prompt */}
      <div className="pointer-events-none relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end gap-8 md:gap-14">
          <p className="hero-fade max-w-[28ch] text-xs md:text-sm leading-relaxed text-ivory/75">
            Click and drag across the frame—both portrait and couture type move like liquid silk.
          </p>

          <div className="hero-fade pointer-events-auto flex items-center gap-7">
            <Link to="/shop" className="link text-ivory">
              Enter boutique <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>
            <Link to="/story" className="link text-ivory/80">
              Atelier film
            </Link>
          </div>
        </div>

        <div className="hero-fade flex items-center justify-between md:justify-end gap-3 text-[10px] uppercase tracking-[0.26em] text-ivory/60">
          <span className="md:hidden text-ivory/50">Swipe frame · Silk weave</span>
          <span className="hidden md:inline text-ivory/50">Click &amp; drag · Silk weave</span>
          <ArrowDown size={14} strokeWidth={1.25} className="text-gold animate-pulse" />
        </div>
      </div>
    </section>
  )
}
