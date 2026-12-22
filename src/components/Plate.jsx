import { useEffect, useState } from 'react'

/**
 * Responsive editorial image frame with eager/lazy support, fallback retry on transient errors,
 * and tonal gradient backing so images never get stuck invisible on page refresh.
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
  const [failed, setFailed] = useState(false)
  const [dropSrcSet, setDropSrcSet] = useState(false)

  useEffect(() => {
    setFailed(false)
    setDropSrcSet(false)
  }, [src, srcSet])

  const showImage = Boolean(src) && !failed

  const handleError = () => {
    if (!dropSrcSet && srcSet) {
      // Retry cleanly with bare src if responsive srcSet failed transiently
      setDropSrcSet(true)
    } else {
      setFailed(true)
    }
  }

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
          src={src}
          srcSet={dropSrcSet ? undefined : srcSet}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={handleError}
          className={imgClassName}
        />
      )}
    </div>
  )
}
