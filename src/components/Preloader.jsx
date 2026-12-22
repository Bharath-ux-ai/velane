import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { media } from '../data/media'
import { useReducedMotion } from '../hooks/useAccessibility'

/**
 * Editorial opening sequence synchronized with font and hero visual readiness.
 */
export default function Preloader({ done }) {
  const [progress, setProgress] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) {
      setProgress(100)
      done()
      return
    }

    let cancelled = false
    const jobs = [document.fonts ? document.fonts.ready : Promise.resolve()]

    const targetPoster =
      window.innerWidth < 768 && media.heroPosterMobile
        ? media.heroPosterMobile
        : media.heroPoster

    if (targetPoster) {
      const img = new Image()
      img.src = targetPoster
      jobs.push(
        img.decode
          ? img.decode().catch(() => {})
          : new Promise((resolve) => {
              img.onload = resolve
              img.onerror = resolve
            })
      )
    }

    let loaded = 0
    let shown = 0
    let timedOut = false
    const minDoneAt = performance.now() + 950

    jobs.forEach((job) =>
      Promise.resolve(job)
        .catch(() => {})
        .finally(() => {
          loaded += 1
        })
    )

    const fallbackTimer = setTimeout(() => {
      timedOut = true
    }, 2200)

    const ticker = setInterval(() => {
      if (cancelled) return
      const assetGoal = timedOut ? 100 : (loaded / jobs.length) * 100
      const timeReady = performance.now() >= minDoneAt
      const target = timeReady ? assetGoal : Math.min(assetGoal, 92)
      shown = Math.min(target, shown + 5)
      setProgress(Math.round(shown))

      if (shown >= 100 && timeReady) {
        clearInterval(ticker)
        done()
      }
    }, 24)

    return () => {
      cancelled = true
      clearInterval(ticker)
      clearTimeout(fallbackTimer)
    }
  }, [done, reduced])

  const formatted = String(progress).padStart(3, '0')

  return (
    <motion.div
      aria-label="Loading VÉLANE"
      initial={{ opacity: 1 }}
      exit={{
        y: '-100%',
        transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] },
      }}
      className={`fixed inset-0 z-50 bg-obsidian text-ivory flex flex-col justify-between px-6 md:px-12 py-8 ${
        progress >= 100 ? 'pointer-events-none' : ''
      }`}
    >
      <div className="flex items-center justify-between text-[11px] tracking-[0.26em] uppercase text-ivory/50">
        <span>Maison de Couture</span>
        <span>Paris · Autumn / Winter</span>
      </div>

      <div className="flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-5xl sm:text-6xl md:text-7xl tracking-[0.32em] pl-[0.32em]"
        >
          VÉLANE
        </motion.p>

        <div className="w-48 sm:w-64 h-px bg-ivory/15 mt-8 overflow-hidden">
          <div
            className="h-full bg-gold transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-end justify-between text-xs tracking-[0.22em] uppercase text-ivory/60">
        <span className="hidden sm:inline">Digital Flagship</span>
        <span className="tabular-nums font-normal text-ivory ml-auto">{formatted}%</span>
      </div>
    </motion.div>
  )
}
