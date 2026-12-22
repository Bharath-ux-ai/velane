import { useEffect, useRef, useState } from 'react'

/**
 * Responsive editorial image frame with reliable cached-image detection,
 * reset on src change, and tonal gradient fallback.
 */
export default function Plate({
  src,
  srcSet,
  sizes,
  alt = '',
  tone = '#232022',
  className = '',
  priority = false,
  imgClassName = '',
}) {
  const imgRef = useRef(null)
  const [loaded, setLoaded] = useState(priority)
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  useEffect(() => {
    setFailed(false)
    const img = imgRef.current
    if (!src) {
      setLoaded(false)
      return
    }
    if (priority || (img && img.complete && img.naturalWidth > 0)) {
      setLoaded(true)
      return
    }
    setLoaded(false)
    // Ensure a slow or missed onLoad event never traps an image invisible
    const safety = setTimeout(() => setLoaded(true), 900)
    return () => clearTimeout(safety)
  }, [src, priority])

  return (
    <div className={`plate ${className}`}>
      <div
        className="plate-fallback"
        aria-hidden={showImage}
        role={showImage ? undefined : 'img'}
        aria-label={showImage ? undefined : alt}
        style={{
          background: `radial-gradient(ellipse at 65% 20%, rgba(255,255,255,0.12), transparent 60%), ${tone}`,
        }}
      />
      {showImage && (
        <img
          ref={imgRef}
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
    </div>
  )
}
