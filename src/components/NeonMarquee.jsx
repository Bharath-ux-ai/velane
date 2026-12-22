const PHRASE = 'VÉLANE / NEW COLLECTION / AUTUMN WINTER 2026 / MADE TO DEFINE / '

/**
 * Full-width neon-lime editorial ticker moving continuously from right to left.
 */
export default function NeonMarquee({ className = '' }) {
  const repeated = Array.from({ length: 4 }, () => PHRASE).join('')

  return (
    <div
      className={`w-full bg-[#ccff2e] text-[#111012] border-t border-[#111012]/15 h-9 md:h-10 flex items-center overflow-hidden select-none shrink-0 ${className}`}
    >
      <div className="marquee-track">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] whitespace-nowrap pr-2">
          {repeated}
        </span>
        <span
          aria-hidden="true"
          className="text-[11px] font-medium uppercase tracking-[0.22em] whitespace-nowrap pr-2"
        >
          {repeated}
        </span>
      </div>
    </div>
  )
}
