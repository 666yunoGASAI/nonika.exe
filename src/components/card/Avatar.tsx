import { useRef, useState } from 'react'
import { profile } from '../../content/profile'

/* Avatar with an original maid-headband + cat-ear decoration.
 * Easter egg: click it five times. */
export function Avatar() {
  const [nya, setNya] = useState(false)
  const clicks = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  const poke = () => {
    clicks.current += 1
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => (clicks.current = 0), 1200)
    if (clicks.current >= 5) {
      clicks.current = 0
      setNya(true)
      window.setTimeout(() => setNya(false), 1800)
    }
  }

  return (
    <button className={`avatar ${nya ? 'is-nya' : ''}`} onClick={poke} aria-label="nonika's avatar (try clicking it a few times)">
      <span className="avatar__ring">
        {profile.avatar ? (
          <img src={profile.avatar} alt="" width={112} height={112} />
        ) : (
          <span className="avatar__empty">n</span>
        )}
      </span>
      <svg className="avatar__decor" viewBox="0 0 160 80" aria-hidden>
        {/* ears */}
        <g className="ear ear--l" stroke="#efe8f5" strokeWidth="2" strokeLinejoin="round">
          <path d="M30 62 L22 10 L66 38 Z" fill="#120b16" />
          <path d="M34 52 L30 22 L56 38 Z" fill="#eeb2d6" stroke="none" />
        </g>
        <g className="ear ear--r" stroke="#efe8f5" strokeWidth="2" strokeLinejoin="round">
          <path d="M130 62 L138 10 L94 38 Z" fill="#120b16" />
          <path d="M126 52 L130 22 L104 38 Z" fill="#eeb2d6" stroke="none" />
        </g>
        {/* frilly headband */}
        <path d="M20 66 C46 34 114 34 140 66" fill="none" stroke="#120b16" strokeWidth="10" strokeLinecap="round" />
        <g fill="#fbf9fd" stroke="#120b16" strokeWidth="1.6">
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8
            const x = 24 + t * 112
            const y = 62 - Math.sin(t * Math.PI) * 26
            return <circle key={i} cx={x} cy={y - 6} r="7" />
          })}
        </g>
        <path d="M70 26 C74 18 86 18 90 26" fill="#f6cfe6" stroke="#120b16" strokeWidth="1.6" />
      </svg>
      <span className="avatar__dnd" title="do not disturb (in ranked)">
        <span />
      </span>
      {nya && <span className="avatar__nya">nya~ ♡</span>}
    </button>
  )
}
