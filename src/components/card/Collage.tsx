import { profile } from '../../content/profile'

/* Y2K desktop-window collage for the banner. Photo slots use your images;
 * empty slots become decorative windows. */
type Slot = { x: string; y: string; w: string; r: number; title: string; z: number; delay: number }

const slots: Slot[] = [
  { x: '3%', y: '12%', w: '33%', r: -5, title: 'me_01.jpg', z: 3, delay: 0 },
  { x: '62%', y: '6%', w: '34%', r: 4, title: 'me_02.png', z: 4, delay: 0.6 },
  { x: '33%', y: '4%', w: '33%', r: 2, title: 'hang out ♡', z: 2, delay: 1.2 },
  { x: '30%', y: '50%', w: '30%', r: -3, title: 'sea.exe', z: 5, delay: 0.3 },
  { x: '76%', y: '58%', w: '22%', r: 6, title: '♡♡♡', z: 1, delay: 0.9 },
]

function Decor({ kind }: { kind: number }) {
  if (kind === 2)
    return (
      <div className="deco deco--hang">
        <span className="deco__label">hang out?</span>
        <span className="deco__row">
          {['yes', 'yes', 'ofc'].map((t, i) => (
            <span key={i} className="deco__key">
              {t}
            </span>
          ))}
        </span>
      </div>
    )
  if (kind === 3)
    return (
      <div className="deco deco--sea">
        <span className="deco__label">swimming…</span>
        <span className="deco__bar">
          <span />
        </span>
      </div>
    )
  return <div className="deco deco--hearts" />
}

export function Collage() {
  return (
    <div className="collage" aria-hidden>
      {slots.map((s, i) => {
        const item = profile.collage[i]
        return (
          <div
            key={i}
            className="cwin"
            style={{
              left: s.x,
              top: s.y,
              width: s.w,
              zIndex: s.z,
              ['--r' as string]: `${s.r}deg`,
              animationDelay: `${s.delay}s`,
            }}
          >
            <div className="cwin__bar">
              <span>{item?.title ?? s.title}</span>
              <i>_ ▢ ×</i>
            </div>
            <div className="cwin__body">
              {item ? <img src={item.src} alt="" loading="eager" decoding="async" /> : <Decor kind={i} />}
            </div>
          </div>
        )
      })}
      <span className="collage__spark collage__spark--a">✦</span>
      <span className="collage__spark collage__spark--b">✧</span>
      <span className="collage__spark collage__spark--c">♡</span>
    </div>
  )
}
