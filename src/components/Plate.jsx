import { useState } from 'react'

/**
 * Responsive editorial image frame with lazy loading, fade-on-decode, and tonal gradient fallback.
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
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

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
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  )
}
