import { useEffect, useRef, useState } from 'react'
import { useMedia, useReducedMotion } from '../../hooks/useMedia'
import { marquee } from '../../content/profile'
import './ambient.css'

/* ── "click to enter..." splash (also unlocks audio autoplay) ── */
export function Splash({ onEnter }: { onEnter: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const enter = () => {
    setLeaving(true)
    window.setTimeout(onEnter, 450)
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && enter()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  return (
    <button className={`splash ${leaving ? 'is-leaving' : ''}`} onClick={enter} aria-label="Enter nonika's profile">
      <span className="splash__bow" aria-hidden>
        <svg viewBox="0 0 64 64">
          <g stroke="#efe8f5" strokeWidth="2.4" strokeLinejoin="round" fill="none">
            <path d="M32 33 C19 15 5 19 7 31 C9 43 21 43 32 33 Z" />
            <path d="M32 33 C45 15 59 19 57 31 C55 43 43 43 32 33 Z" />
            <path d="M29 36 L21 56 L27 53 L28 58 L32 37 Z" />
            <path d="M35 36 L43 56 L37 53 L36 58 L32 37 Z" />
            <ellipse cx="32" cy="34" rx="5" ry="6" />
          </g>
        </svg>
      </span>
      <span className="splash__txt">click to enter…</span>
      <span className="splash__sub">nonika.exe ♡</span>
    </button>
  )
}

/* ── plum backdrop with drifting stickers ── */
const stickers = ['✦', '♡', '✧', '☾', '⋆', '♡', '✦', '✧', '⋆', '♡', '☾', '✦']

/* deterministic pixel star field (two twinkling layers) */
function starField(seed: number, n: number) {
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: n }, () => {
    const c = rnd() > 0.7 ? '#ffd3ec' : rnd() > 0.5 ? '#d9ccf5' : '#ffffff'
    return `${Math.round(rnd() * 2000)}px ${Math.round(rnd() * 1400)}px 0 ${c}`
  }).join(',')
}
const STARS_A = starField(7, 90)
const STARS_B = starField(91, 70)
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <div className="backdrop__grid" />
      <i className="stars stars--a" style={{ boxShadow: STARS_A }} />
      <i className="stars stars--b" style={{ boxShadow: STARS_B }} />
      {stickers.map((s, i) => (
        <span
          key={i}
          className="drift"
          style={{
            left: `${(i * 83) % 100}%`,
            animationDelay: `${-i * 2.7}s`,
            animationDuration: `${22 + (i % 5) * 5}s`,
            fontSize: `${12 + (i % 4) * 6}px`,
          }}
        >
          {s}
        </span>
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <img key={i} className="drift drift--bow" src="/decor/lace-v.svg" alt="" style={{ left: `${10 + i * 26}%`, animationDelay: `${-i * 7}s`, animationDuration: `${30 + i * 6}s` }} />
      ))}
    </div>
  )
}

/* ── Y2K marquee ── */
const lines = marquee
export function Marquee() {
  const row = lines.map((l, i) => (
    <span key={i}>
      {l} <b>✦</b>{' '}
    </span>
  ))
  return (
    <div className="marquee" role="marquee" aria-label={lines.join(', ')}>
      <div className="marquee__track" aria-hidden>
        <div>{row}</div>
        <div>{row}</div>
      </div>
    </div>
  )
}

/* ── sparkle trail for mouse users ── */
export function CursorTrail() {
  const fine = useMedia('(pointer: fine)')
  const reduce = useReducedMotion()
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!fine || reduce) return
    let last = 0
    const glyphs = ['✦', '✧', '♡', '⋆']
    const move = (e: PointerEvent) => {
      const now = performance.now()
      if (now - last < 55 || !layer.current) return
      last = now
      const s = document.createElement('span')
      s.className = 'trail'
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)]
      s.style.left = `${e.clientX}px`
      s.style.top = `${e.clientY}px`
      layer.current.appendChild(s)
      window.setTimeout(() => s.remove(), 800)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [fine, reduce])
  return <div ref={layer} className="trail-layer" aria-hidden />
}

/* ── easter egg: type "swim" → bubbles ── */
export function SwimBubbles({ onFound }: { onFound: () => void }) {
  const [wave, setWave] = useState(0)
  const buf = useRef('')
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return
      buf.current = (buf.current + e.key.toLowerCase()).slice(-4)
      if (buf.current === 'swim') {
        setWave(Date.now())
        onFound()
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFound])
  useEffect(() => {
    if (!wave) return
    const t = window.setTimeout(() => setWave(0), 5200)
    return () => window.clearTimeout(t)
  }, [wave])
  if (!wave) return null
  return (
    <div className="bubbles" aria-hidden key={wave}>
      {Array.from({ length: 26 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            width: `${10 + (i % 5) * 9}px`,
            height: `${10 + (i % 5) * 9}px`,
            animationDelay: `${(i % 9) * 0.25}s`,
            animationDuration: `${3 + (i % 4) * 0.6}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ── tiny toast ── */
export function Toast({ text }: { text: string | null }) {
  return (
    <div className={`toast ${text ? 'is-on' : ''}`} role="status" aria-live="polite">
      {text}
    </div>
  )
}
