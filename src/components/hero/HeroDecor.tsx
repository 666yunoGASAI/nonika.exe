/* Decoration around the profile card: gothic watermark, hanging charms and
 * die-cut stickers. Purely visual (aria-hidden), sits behind the card. */

type Charm = { left: string; len: number; kind: 'heart' | 'bow' | 'star' | 'cross' | 'moon'; delay: number }

const charms: Charm[] = [
  { left: 'calc(50% - 420px)', len: 150, kind: 'cross', delay: 0 },
  { left: 'calc(50% - 345px)', len: 250, kind: 'heart', delay: -1.2 },
  { left: 'calc(50% - 290px)', len: 95, kind: 'star', delay: -2.1 },
  { left: 'calc(50% + 300px)', len: 110, kind: 'bow', delay: -0.6 },
  { left: 'calc(50% + 385px)', len: 60, kind: 'moon', delay: -1.7 },
  { left: 'calc(50% + 640px)', len: 200, kind: 'heart', delay: -2.6 },
  { left: 'calc(50% + 720px)', len: 120, kind: 'cross', delay: -0.9 },
]

export function CharmIcon({ kind }: { kind: Charm['kind'] }) {
  const p = { width: 30, height: 30, viewBox: '0 0 16 16', shapeRendering: 'crispEdges' as const }
  const ink = '#2a0f3d'
  switch (kind) {
    case 'heart':
      return (
        <svg {...p}>
          <path d="M2 4h1V3h4v1h2V3h4v1h1v5h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2z" fill={ink} />
          <path d="M3 5h1V4h2v1h1v1h2V5h1V4h2v1h1v3h-1v1h-1v1h-1v1h-1v1H8v-1H7v-1H6V9H5V8H4V8H3z" fill="#ff9fd6" />
          <path d="M4 5h2v1H4z" fill="#fff" />
        </svg>
      )
    case 'star':
      return (
        <svg {...p}>
          <path d="M7 1h2v4h4v2h-2v2h1v4h-2v-1H8v1H6v1H4V9h1V7H3V5h4z" fill={ink} />
          <path d="M8 3v3h3v0h-1v2h-0v1h1v2H9v-1H7v1H5V9h1V8H5V6h3z" fill="#fff3a8" />
        </svg>
      )
    case 'cross':
      return (
        <svg {...p}>
          <path d="M6 1h4v4h4v4h-4v6H6V9H2V5h4z" fill={ink} />
          <path d="M7 2h2v4h4v2H9v6H7V8H3V6h4z" fill="#e9e1f7" />
          <path d="M7 6h2v2H7z" fill="#ff9fd6" />
        </svg>
      )
    case 'moon':
      return (
        <svg {...p}>
          <path d="M6 1h5v1H9v1H8v2H7v6h1v2h1v1h2v1H6v-1H4v-1H3v-2H2V5h1V3h1V2h2z" fill={ink} />
          <path d="M6 2h2v1H7v2H6v6h1v2h1v1H6v-1H5v-1H4V9H3V6h1V4h1V3h1z" fill="#d9ccf5" />
        </svg>
      )
    default:
      return (
        <svg {...p}>
          <path d="M1 4h4v1h2v1h2V5h2V4h4v7h-4v-1H9v1h1v4H8v-3H7v3H5v-4h1v-1H5v1H1z" fill={ink} />
          <path d="M2 5h2v1h2v1h1v2H6v1H4v1H2zM14 5h-2v1h-2v1H9v2h1v1h2v1h2z" fill="#fff" />
          <path d="M7 7h2v2H7z" fill="#ff9fd6" />
        </svg>
      )
  }
}

/* each picture is used once on the site (the header and music cover use others) */
const stickers = [
  { src: '/images/stickers/kangel-mahjong.webp', cls: 'stk--a', tape: 'pink' },
  { src: '/images/stickers/ame-skeleton.webp', cls: 'stk--b', tape: 'blue' },
  { src: '/images/stickers/ame-snow.webp', cls: 'stk--c', tape: 'lav' },
  { src: '/images/stickers/kangel-snow.webp', cls: 'stk--d', tape: 'pink' },
]

export function HeroDecor() {
  return (
    <div className="hdecor" aria-hidden>
      <p className="hdecor__mark">nonika</p>
      <p className="hdecor__sub">♡ nonika.exe ♡</p>
      <div className="hdecor__charms">
        {charms.map((c, i) => (
          <span key={i} className="charm" style={{ left: c.left, ['--len' as string]: `${c.len}px`, animationDelay: `${c.delay}s` }}>
            <i className="charm__beads" />
            <CharmIcon kind={c.kind} />
          </span>
        ))}
      </div>
      {stickers.map((s) => (
        <figure key={s.cls} className={`stk ${s.cls}`}>
          <span className={`stk__tape stk__tape--${s.tape}`} />
          <img src={s.src} alt="" loading="lazy" decoding="async" />
        </figure>
      ))}
    </div>
  )
}
