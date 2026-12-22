import { useEffect, useRef } from 'react'
import useImageSequence from '../hooks/useImageSequence'
import { useMediaQuery, useReducedMotion } from '../hooks/useAccessibility'

const wrap01 = (v) => ((v % 1) + 1) % 1

/**
 * Responsive HTML Canvas renderer for sequential 360-degree WebP product frames.
 * Maintains aspect ratio, avoids unnecessary redraws, and falls back to static studio photography.
 */
export default function ImageSequence({
  sequence,
  progressRef,
  zoom = 1,
  active = true,
  alt = 'Garment studio view',
  onFrameDisplay,
  className = '',
}) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 })
  const smoothZoomRef = useRef(zoom)
  const lastDrawKeyRef = useRef('')

  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduced = useReducedMotion()

  const {
    firstFrameReady,
    loadedCount,
    totalCount,
    unavailable,
    getFrame,
  } = useImageSequence({
    ...sequence,
    active,
  })

  const showCanvas = !unavailable && firstFrameReady

  // Track container dimensions cleanly for sharp DPR rendering without stretching
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const updateSize = () => {
      const rect = container.getBoundingClientRect()
      const maxDpr = isMobile ? 1.5 : 2
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      sizeRef.current = { width: w, height: h, dpr }
      lastDrawKeyRef.current = ''
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(container)
    return () => observer.disconnect()
  }, [isMobile])

  // Draw active sequence frame onto HTML canvas only when frame, size, or zoom changes
  useEffect(() => {
    if (!showCanvas || !active) return

    let rafId = 0
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !ctx) return

    const renderLoop = () => {
      const progress = wrap01(progressRef.current || 0)
      const targetIndex = Math.round(progress * (sequence.count - 1))
      const img = getFrame(targetIndex)

      const targetZoom = zoom
      if (reduced) {
        smoothZoomRef.current = targetZoom
      } else {
        smoothZoomRef.current += (targetZoom - smoothZoomRef.current) * 0.14
        if (Math.abs(targetZoom - smoothZoomRef.current) < 0.0008) {
          smoothZoomRef.current = targetZoom
        }
      }

      const { width: cw, height: ch } = sizeRef.current
      if (img && cw > 0 && ch > 0) {
        const key = `${img.src}|${cw}x${ch}|${smoothZoomRef.current.toFixed(3)}`
        if (key !== lastDrawKeyRef.current) {
          lastDrawKeyRef.current = key

          ctx.fillStyle = '#0e0d0f'
          ctx.fillRect(0, 0, cw, ch)

          // Contain-scale while preserving natural aspect ratio cleanly
          const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight) * smoothZoomRef.current
          const dw = img.naturalWidth * scale
          const dh = img.naturalHeight * scale
          const dx = (cw - dw) * 0.5
          const dy = (ch - dh) * 0.5

          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(img, dx, dy, dw, dh)
        }
      }

      onFrameDisplay?.(targetIndex, loadedCount, totalCount)
      rafId = requestAnimationFrame(renderLoop)
    }

    rafId = requestAnimationFrame(renderLoop)
    return () => cancelAnimationFrame(rafId)
  }, [
    showCanvas,
    active,
    progressRef,
    sequence.count,
    getFrame,
    zoom,
    reduced,
    loadedCount,
    totalCount,
    onFrameDisplay,
  ])

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-ink ${className}`}
    >
      {/* Static studio photograph fallback: displayed immediately while loading or when sequence is unavailable */}
      {sequence.fallbackSrc && (
        <img
          src={sequence.fallbackSrc}
          srcSet={sequence.fallbackSrcSet}
          sizes="(min-width: 1024px) 46vw, 92vw"
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`size-full object-contain transition-transform duration-500 ease-out ${
            showCanvas ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            transform: showCanvas ? undefined : `scale(${zoom})`,
          }}
        />
      )}

      {/* Progressive WebP Canvas Sequence */}
      <canvas
        ref={canvasRef}
        aria-hidden={!showCanvas}
        className={`absolute inset-0 size-full block pointer-events-none transition-opacity duration-300 ${
          showCanvas ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
