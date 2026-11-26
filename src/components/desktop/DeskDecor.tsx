import { CharmIcon } from '../hero/HeroDecor'
import { Bow } from './DeskIcons'

/* Decoration for the ranked.exe desktop: pixel clouds, rising hearts and
 * hanging charms. Purely visual. */

function PixelCloud({ w = 120 }: { w?: number }) {
  return (
    <svg width={w} height={w * 0.45} viewBox="0 0 40 18" shapeRendering="crispEdges" aria-hidden>
      <path d="M10 6h2V4h4V2h8v2h4v2h4v2h2v2h2v6H2v-4h2V8h4V6z" fill="#b9a6e8" />
      <path d="M11 7h2V5h4V3h6v2h4v2h4v2h2v2h2v4H3v-2h2V9h4V7z" fill="#fff" />
      <path d="M17 4h4v1h-4zM28 8h2v1h-2z" fill="#ffe3f6" />
    </svg>
  )
}

const clouds = [
  { top: '6%', w: 150, dur: 90, delay: -10 },
  { top: '22%', w: 100, dur: 120, delay: -70 },
  { top: '48%', w: 130, dur: 105, delay: -40 },
  { top: '74%', w: 90, dur: 130, delay: -95 },
]
const charms: { left: string; len: number; kind: 'heart' | 'bow' | 'star' | 'cross' | 'moon'; delay: number }[] = [
  { left: '18%', len: 70, kind: 'heart', delay: 0 },
  { left: '27%', len: 40, kind: 'star', delay: -1.3 },
  { left: '74%', len: 55, kind: 'bow', delay: -0.7 },
  { left: '83%', len: 90, kind: 'heart', delay: -2.2 },
  { left: '91%', len: 45, kind: 'moon', delay: -1.6 },
]
const hearts = ['♡', '✦', '♥', '✧', '♡', '⋆', '♥', '✦']

export function DeskDecor() {
  return (
    <div className="ddecor" aria-hidden>
      {clouds.map((c, i) => (
        <span key={i} className="ddecor__cloud" style={{ top: c.top, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}>
          <PixelCloud w={c.w} />
        </span>
      ))}
      {hearts.map((h, i) => (
        <span
          key={i}
          className="ddecor__rise"
          style={{ left: `${8 + ((i * 37) % 86)}%`, animationDelay: `${-i * 2.3}s`, animationDuration: `${14 + (i % 4) * 3}s`, fontSize: `${14 + (i % 3) * 6}px` }}
        >
          {h}
        </span>
      ))}
      {charms.map((c, i) => (
        <span key={i} className="charm ddecor__charm" style={{ left: c.left, ['--len' as string]: `${c.len}px`, animationDelay: `${c.delay}s` }}>
          <i className="charm__beads" />
          <CharmIcon kind={c.kind} />
        </span>
      ))}
    </div>
  )
}

/* Little sticker pinned to a window corner */
export function WinSticker({ kind, pos }: { kind: 'bow' | 'heart' | 'star' | 'moon'; pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <span className={`wsticker wsticker--${pos}`} aria-hidden>
      {kind === 'bow' ? <Bow size={34} /> : <CharmIcon kind={kind} />}
    </span>
  )
}
