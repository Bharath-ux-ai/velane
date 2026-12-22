import { useCallback, useEffect, useRef, useState } from 'react'

function buildFrameUrl({ basePath, prefix, pad, ext }, index) {
  const num = String(index + 1).padStart(pad, '0')
  return `${basePath}/${prefix}${num}.${ext}`
}

function loadSingleImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (img.naturalWidth > 0) {
        if (img.decode) {
          img.decode().catch(() => {}).finally(() => resolve(img))
        } else {
          resolve(img)
        }
      } else {
        reject(new Error('Empty image'))
      }
    }
    img.onerror = () => reject(new Error(`Failed to load ${src}`))
    img.src = src
  })
}

const scheduleIdle = (cb) => {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(cb, { timeout: 120 })
    return () => window.cancelIdleCallback(id)
  }
  const id = setTimeout(cb, 24)
  return () => clearTimeout(id)
}

/**
 * Progressively loads a sequential WebP rotation set (preloading key angles first,
 * then filling remaining frames in background batches) with graceful fallback when absent.
 */
export default function useImageSequence({
  basePath,
  prefix = 'frame-',
  pad = 3,
  ext = 'webp',
  count = 24,
  enabled = false,
  active = true,
}) {
  const framesRef = useRef(new Array(count).fill(null))
  const [firstFrameReady, setFirstFrameReady] = useState(false)
  const [loadedCount, setLoadedCount] = useState(0)
  const [unavailable, setUnavailable] = useState(!enabled)

  useEffect(() => {
    framesRef.current = new Array(count).fill(null)
    setFirstFrameReady(false)
    setLoadedCount(0)
    setUnavailable(!enabled)
  }, [basePath, prefix, pad, ext, count, enabled])

  useEffect(() => {
    if (!enabled || !active) return

    let cancelled = false
    let cancelIdle = null

    const loadIndex = async (idx) => {
      if (cancelled || framesRef.current[idx]) return Boolean(framesRef.current[idx])
      try {
        const img = await loadSingleImage(buildFrameUrl({ basePath, prefix, pad, ext }, idx))
        if (cancelled) return false
        framesRef.current[idx] = img
        return true
      } catch {
        return false
      }
    }

    const runProgressive = async () => {
      // 1. Load frame 001 first so canvas renders immediately without delay
      const firstOk = await loadIndex(0)
      if (cancelled) return
      if (!firstOk) {
        setUnavailable(true)
        return
      }
      setFirstFrameReady(true)
      setLoadedCount(1)

      // 2. Preload cardinal 90° angles next for responsive scrub/drag
      const cardinal = [
        Math.floor(count * 0.25),
        Math.floor(count * 0.5),
        Math.floor(count * 0.75),
      ].filter((idx, pos, arr) => idx > 0 && idx < count && arr.indexOf(idx) === pos)

      await Promise.all(cardinal.map((idx) => loadIndex(idx)))
      if (cancelled) return
      setLoadedCount(framesRef.current.filter(Boolean).length)

      // 3. Load remaining frames progressively in batches of 4 without blocking main thread
      const loadedSet = new Set([0, ...cardinal])
      const remaining = []
      for (let i = 1; i < count; i++) {
        if (!loadedSet.has(i)) remaining.push(i)
      }

      const loadNextBatch = (offset) => {
        if (cancelled || offset >= remaining.length) return
        cancelIdle = scheduleIdle(async () => {
          if (cancelled) return
          const batch = remaining.slice(offset, offset + 4)
          await Promise.all(batch.map((idx) => loadIndex(idx)))
          if (cancelled) return
          setLoadedCount(framesRef.current.filter(Boolean).length)
          loadNextBatch(offset + 4)
        })
      }

      loadNextBatch(0)
    }

    runProgressive()

    return () => {
      cancelled = true
      cancelIdle?.()
    }
  }, [basePath, prefix, pad, ext, count, enabled, active])

  const getFrame = useCallback(
    (targetIndex) => {
      const list = framesRef.current
      const clamped = Math.max(0, Math.min(count - 1, targetIndex))
      if (list[clamped]) return list[clamped]

      for (let offset = 1; offset < count; offset++) {
        if (clamped - offset >= 0 && list[clamped - offset]) return list[clamped - offset]
        if (clamped + offset < count && list[clamped + offset]) return list[clamped + offset]
      }
      return null
    },
    [count]
  )

  return {
    firstFrameReady,
    loadedCount,
    totalCount: count,
    unavailable,
    getFrame,
  }
}
