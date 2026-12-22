import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * Initialize responsive, low-latency Lenis smooth scrolling synced directly with GSAP,
 * with clean manual scroll restoration so page refreshes never trap ScrollTrigger reveals.
 */
export default function useSmooth(locked = false) {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return

    const lenis = new Lenis({
      lerp: 0.12,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      smoothWheel: true,
    })

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    window.__velaneLenis = lenis

    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready?.then(refresh).catch(() => {})
    window.addEventListener('load', refresh, { once: true })

    return () => {
      delete window.__velaneLenis
      window.removeEventListener('load', refresh)
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScroll)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    const lenis = window.__velaneLenis
    if (!lenis) return
    if (locked) lenis.stop()
    else lenis.start()
  }, [locked])
}
