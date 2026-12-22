import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { media } from '../data/media'
import { useMediaQuery, useReducedMotion } from '../hooks/useAccessibility'
import HeroSilk from '../three/HeroSilk'

gsap.registerPlugin(ScrollTrigger)

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

/**
 * Full-viewport asymmetric haute-couture hero with synchronous WebGL silk cloth
 * distortion, unified mouse/touch drag physics, and synchronized couture typography warp.
 */
export default function Hero({ ready }) {
  const sectionRef = useRef(null)
  const heroImgRef = useRef(null)
  const fallbackMediaRef = useRef(null)
  const textWarpRef = useRef(null)
  const dispMapRef = useRef(null)
  const turbRef = useRef(null)

  const [inView, setInView] = useState(true)
  const [silkReady, setSilkReady] = useState(false)
  const [webglAvailable, setWebglAvailable] = useState(true)
  const [dragging, setDragging] = useState(false)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const isMobileRef = useRef(isMobile)
  isMobileRef.current = isMobile
  const webglAvailRef = useRef(webglAvailable)
  webglAvailRef.current = webglAvailable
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
    wakeWebGL: null,
  })

  const handleSilkReady = useCallback(() => {
    setSilkReady(true)
  }, [])

  const handleAvailabilityChange = useCallback((ok) => {
    setWebglAvailable(ok)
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

  // Authoritative silk pull damping + synchronized typography (and non-WebGL media) warp.
  // Sleeps cleanly when waves settle so page scrolling stays at 0% extra load.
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
      const decayRate = input.dragging ? 1.9 : 4.2
      const damp = Math.exp(-decayRate * dt)
      input.pull.x *= damp
      input.pull.y *= damp
      input.textEnergy *= Math.exp(-3.4 * dt)

      const targetX = input.pull.x * 88
      const targetY = -input.pull.y * 72
      const targetScale = input.dragging ? 16 : input.textEnergy * 11

      smoothX += (targetX - smoothX) * Math.min(1, dt * 15)
      smoothY += (targetY - smoothY) * Math.min(1, dt * 15)
      smoothScale += (targetScale - smoothScale) * Math.min(1, dt * 11)

      const wrap = textWarpRef.current
      const mediaFallback = fallbackMediaRef.current
      const disp = dispMapRef.current
      const turb = turbRef.current

      const isActive =
        input.dragging ||
        input.textEnergy > 0.004 ||
        Math.abs(input.pull.x) > 0.0005 ||
        Math.abs(input.pull.y) > 0.0005 ||
        Math.abs(smoothX) > 0.15 ||
        Math.abs(smoothY) > 0.15 ||
        smoothScale > 0.35

      if (wrap) {
        if (isActive) {
          phase += dt * (input.dragging ? 2.4 : 1.3)
          const skewX = clamp(smoothX * 0.09, -4.5, 4.5)
          const skewY = clamp(smoothY * 0.03, -1.8, 1.8)
          const rotY = clamp(smoothX * 0.08, -4.0, 4.0)
          const rotX = clamp(-smoothY * 0.07, -3.5, 3.5)

          wrap.style.transform = `perspective(1000px) translate3d(${smoothX.toFixed(2)}px, ${smoothY.toFixed(2)}px, 0) skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`

          if (!isMobileRef.current) {
            wrap.style.filter = 'url(#hero-silk-warp)'
            if (disp) disp.setAttribute('scale', smoothScale.toFixed(2))
            if (turb) {
              const fx = (0.01 + Math.sin(phase) * 0.0022).toFixed(4)
              const fy = (0.022 + Math.cos(phase * 0.85) * 0.0025).toFixed(4)
              turb.setAttribute('baseFrequency', `${fx} ${fy}`)
            }
          } else if (wrap.style.filter) {
            wrap.style.filter = ''
          }

          if (mediaFallback) {
            if (!webglAvailRef.current) {
              const mScale = 1.02 + Math.min(0.02, (Math.abs(smoothX) + Math.abs(smoothY)) * 0.0004)
              mediaFallback.style.transform = `perspective(1200px) translate3d(${(smoothX * 0.35).toFixed(2)}px, ${(smoothY * 0.35).toFixed(2)}px, 0) rotateY(${(rotY * 0.6).toFixed(2)}deg) rotateX(${(rotX * 0.6).toFixed(2)}deg) scale(${mScale.toFixed(4)})`
            } else if (mediaFallback.style.transform) {
              mediaFallback.style.transform = ''
            }
          }
        } else {
          if (wrap.style.transform || wrap.style.filter) {
            wrap.style.transform = ''
            wrap.style.filter = ''
            if (disp) disp.setAttribute('scale', '0')
          }
          if (mediaFallback && mediaFallback.style.transform) {
            mediaFallback.style.transform = ''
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

  // Subtle opening silk breath once the preloader lifts so both desktop & mobile show active weave
  useEffect(() => {
    if (!ready || reduced) return
    const timer = setTimeout(() => {
      const input = interactionRef.current
      input.target = { x: 0.62, y: 0.56 }
      input.prev = { x: 0.62, y: 0.56 }
      input.pull = { x: 0.02, y: 0.01 }
      input.textEnergy = 0.16
      input.hasMoved = true
      input.moving = true
      input.spawnBurst = true
      input.wakeWebGL?.()
      wakeTextLoopRef.current?.()
    }, 180)
    return () => clearTimeout(timer)
  }, [ready, reduced])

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
      const gain = isDragActive ? 0.92 : 0.26
      const speed = Math.hypot(dx, dy)
      input.pull = {
        x: clamp(input.pull.x + dx * gain, -0.14, 0.14),
        y: clamp(input.pull.y + dy * gain, -0.14, 0.14),
      }
      input.textEnergy = clamp(input.textEnergy + speed * (isDragActive ? 6 : 2.2), 0, 0.85)
      input.prev = { x: nx, y: ny }
    }

    input.target = { x: nx, y: ny }
    input.moving = true
    input.wakeWebGL?.()
    wakeTextLoopRef.current?.()
  }, [])

  // Desktop mouse/pen listeners (touch is handled separately via smart gesture lock below)
  useEffect(() => {
    const onWindowMove = (e) => {
      if (e.pointerType === 'touch' || !interactionRef.current.dragging) return
      updatePointer(e.clientX, e.clientY, true)
    }

    const stopDrag = (e) => {
      if (e.pointerType === 'touch' || !interactionRef.current.dragging) return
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

  // Dedicated mobile touch interaction: instant ripple on touch, locks horizontal/diagonal drags
  // for full cloth manipulation while still yielding clean vertical page scroll.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    let startX = 0
    let startY = 0
    let intent = 'none'

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return
      if (e.target instanceof Element && e.target.closest('a, button')) return
      const touch = e.touches[0]
      startX = touch.clientX
      startY = touch.clientY
      intent = 'undecided'

      const rect = el.getBoundingClientRect()
      if (rect.width && rect.height) {
        const nx = clamp((touch.clientX - rect.left) / rect.width, 0, 1)
        const ny = clamp(1 - (touch.clientY - rect.top) / rect.height, 0, 1)
        interactionRef.current.prev = { x: nx, y: ny }
        interactionRef.current.target = { x: nx, y: ny }
        interactionRef.current.hasMoved = true
      }

      interactionRef.current.dragging = true
      interactionRef.current.spawnBurst = true
      interactionRef.current.moving = true
      interactionRef.current.textEnergy = 0.42
      interactionRef.current.wakeWebGL?.()
      setDragging(true)
      wakeTextLoopRef.current?.()
    }

    const onTouchMove = (e) => {
      if (e.touches.length !== 1 || intent === 'none') return
      const touch = e.touches[0]
      const dxStart = touch.clientX - startX
      const dyStart = touch.clientY - startY

      if (intent === 'undecided' && (Math.abs(dxStart) > 6 || Math.abs(dyStart) > 6)) {
        intent = Math.abs(dxStart) >= Math.abs(dyStart) * 0.65 ? 'silk' : 'scroll'
      }

      if (intent === 'silk') {
        e.preventDefault()
      }

      updatePointer(touch.clientX, touch.clientY, true)
    }

    const onTouchEnd = () => {
      intent = 'none'
      if (interactionRef.current.dragging) {
        interactionRef.current.dragging = false
        setDragging(false)
      }
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchEnd, { passive: true })

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [updatePointer])

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (e.target.closest('a, button')) return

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
    interactionRef.current.moving = true
    interactionRef.current.textEnergy = 0.5
    interactionRef.current.wakeWebGL?.()
    setDragging(true)
    wakeTextLoopRef.current?.()
  }

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch' || interactionRef.current.dragging) return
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
      {/* Inline SVG liquid silk ripple filter applied cleanly on desktop typography */}
      <svg
        aria-hidden="true"
        className="absolute -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none"
      >
        <defs>
          <filter
            id="hero-silk-warp"
            x="-18%"
            y="-22%"
            width="136%"
            height="144%"
            colorInterpolationFilters="sRGB"
          >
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

      {/* Background film & synchronous WebGL silk shader layer */}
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
            <div ref={fallbackMediaRef} className="relative size-full will-change-transform">
              {media.heroPoster ? (
                <picture className="block size-full">
                  {media.heroPosterMobile && (
                    <source media="(max-width: 767px)" srcSet={media.heroPosterMobile} />
                  )}
                  <img
                    ref={heroImgRef}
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
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  silkReady && webglAvailable ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <HeroSilk
                  active={inView}
                  heroImgRef={heroImgRef}
                  interactionRef={interactionRef}
                  onReady={handleSilkReady}
                  onAvailabilityChange={handleAvailabilityChange}
                />
              </div>
            </div>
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
