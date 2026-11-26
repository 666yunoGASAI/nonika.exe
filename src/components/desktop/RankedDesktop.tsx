import { useRef, useState, type ReactNode, type PointerEvent as RPE } from 'react'
import { createPortal } from 'react-dom'
import { achievements, links, peaks, unlucky, webcam, type Shot } from '../../content/profile'
import { useIsDesktop } from '../../hooks/useMedia'
import { Bow, DeskIcon } from './DeskIcons'
import { openApp } from '../shell/Shell'
import { DeskDecor, WinSticker } from './DeskDecor'
import { Viewer } from './Viewer'
import '../windows/window.css'
import './desktop.css'

type DId = 'webcam' | 'taskmgr' | 'oops' | 'explorer'
const TITLES: Record<DId, string> = {
  webcam: 'webcam',
  taskmgr: 'peak_lp.exe',
  oops: 'unlucky.exe (not responding)',
  explorer: 'explorer',
}
type Folder = (typeof achievements)[number]['tier']

/* ── a desktop window that sits in the grid; drag nudges it, _ minimizes ── */
function OsWin(props: {
  id: DId
  title: string
  area: string
  tone?: 'mint' | 'pink' | 'blue'
  z: number
  minimized: boolean
  flash: boolean
  hidden: boolean
  deco?: ReactNode
  onFocus: () => void
  onMin: () => void
  children: ReactNode
}) {
  const { id, title, area, tone, z, minimized, flash, hidden, deco, onFocus, onMin, children } = props
  const desktop = useIsDesktop()
  const [off, setOff] = useState({ x: 0, y: 0 })
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const down = (e: RPE<HTMLDivElement>) => {
    if (!desktop || (e.target as HTMLElement).closest('button')) return
    onFocus()
    drag.current = { sx: e.clientX, sy: e.clientY, ox: off.x, oy: off.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const move = (e: RPE<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    setOff({ x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy })
  }
  const up = () => {
    drag.current = null
    setDragging(false)
  }

  return (
    <section
      id={`win-${id}`}
      className={`win dwin ${tone ? `win--${tone}` : ''} ${minimized ? 'is-min' : ''} ${flash ? 'is-flash' : ''} ${dragging ? 'is-drag' : ''} ${hidden ? 'is-away' : ''}`}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      style={{ gridArea: area, zIndex: z, transform: desktop && (off.x || off.y) ? `translate(${off.x}px, ${off.y}px)` : undefined }}
      aria-label={title}
      onPointerDown={onFocus}
    >
      {deco}
      <div className="win__bar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => setOff({ x: 0, y: 0 })}>
        <span className="win__icon" />
        <span className="win__title">{title}</span>
        <span className="win__btns">
          <button className="win__btn" onClick={onMin} aria-label={minimized ? `Restore ${title}` : `Minimize ${title}`} aria-expanded={!minimized}>
            {minimized ? '▢' : '_'}
          </button>
          {desktop && (
            <button className="win__btn" onClick={() => setOff({ x: 0, y: 0 })} aria-label={`Snap ${title} back into place`}>
              ▣
            </button>
          )}
        </span>
      </div>
      {!minimized && (
        <>
          <div className="win__body dwin__body">{children}</div>
          <div className="win__foot" aria-hidden />
        </>
      )}
    </section>
  )
}

/* ── webcam: your photos as a pixel stream ── */
function Webcam() {
  const [cam, setCam] = useState(0)
  const cams = webcam
  return (
    <div className="cam">
      <div className="cam__screen">
        <img src={cams[cam]} alt={`nonika, pixelated webcam shot ${cam + 1}`} />
        <span className="cam__live">● LIVE</span>
        <span className="cam__rec" aria-hidden>
          REC
        </span>
        <span className="cam__hearts" aria-hidden>
          <i>♡</i>
          <i>♥</i>
          <i>♡</i>
          <i>♥</i>
        </span>
      </div>
      <div className="cam__controls">
        {cams.map((_, i) => (
          <button key={i} className={`os-btn ${cam === i ? 'is-on' : ''}`} onClick={() => setCam(i)} aria-pressed={cam === i}>
            cam {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Task Manager: peak LP meters ── */
function TaskManager() {
  const max = Math.max(...peaks.map((p) => p.lp))
  return (
    <ul className="tm">
      {peaks.map((p) => {
        const segs = Math.max(1, Math.round((p.lp / max) * 20))
        return (
          <li key={p.server} className={`tm__row tm__row--${p.tier.toLowerCase()}`}>
            <span className="tm__icon" aria-hidden>
              {p.server.slice(0, 2).toUpperCase()}
            </span>
            <span className="tm__body">
              <span className="tm__label">peak LP · {p.server}</span>
              <span className="tm__num">
                {p.lp}
                <small> LP</small>
              </span>
              <span className="tm__tier">{p.tier}</span>
              <span className="tm__bar" role="img" aria-label={`${p.lp} LP, ${p.tier}`}>
                {Array.from({ length: 20 }, (_, i) => (
                  <i key={i} className={i < segs ? 'on' : ''} />
                ))}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/* ── unlucky.exe: the funny corner ── */
function Oops({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <div className="oops">
      <p className="oops__msg">
        <DeskIcon kind="oops" />
        <span className="oops__shout">I HATE SOLO QUEUE</span>
      </p>
      <ul className="files files--oops">
        {unlucky.map((s, i) => (
          <FileTile key={s.file} shot={s} onOpen={() => onOpen(i)} />
        ))}
      </ul>
    </div>
  )
}

function FileTile({ shot, onOpen, featured }: { shot: Shot; onOpen: () => void; featured?: boolean }) {
  return (
    <li className={`ftile ${featured ? 'ftile--star' : ''}`}>
      <button onClick={onOpen} aria-label={`Open ${shot.file}.png: ${shot.caption}${shot.account ? `, ${shot.account}` : ''}`}>
        <span className="ftile__thumb">
          <img src={`/images/lol/${featured ? 'full' : 'thumb'}/${shot.file}.webp`} alt="" loading="lazy" decoding="async" />
          {featured && <span className="ftile__star">★ highlight</span>}
        </span>
      </button>
    </li>
  )
}

/* ── explorer: one folder per tier ── */
function Explorer({ folder, setFolder, onOpen }: { folder: Folder; setFolder: (f: Folder) => void; onOpen: (i: number) => void }) {
  const cur = achievements.find((a) => a.tier === folder)!
  const name = cur.folder
  return (
    <div className="exp">
      <div className="exp__addr">
        <span className="os-btn os-btn--sq" aria-hidden>
          ◀
        </span>
        <span className="exp__path">C:\nonika\ranked\{name}\</span>
      </div>
      <div className="exp__main">
        <nav className="exp__tree" aria-label="Folders">
          <span className="exp__root">▾ ranked</span>
          {achievements.map((a) => (
            <button key={a.tier} className={`exp__node exp__node--${a.tier.toLowerCase()} ${a.tier === folder ? 'is-on' : ''}`} onClick={() => setFolder(a.tier)} aria-pressed={a.tier === folder}>
              <Bow />
              {a.folder}
              <small>({a.shots.length})</small>
            </button>
          ))}
        </nav>
        <div className="exp__files">
          <p className="exp__blurb">{cur.blurb}</p>
          <ul className="files" key={folder}>
            {cur.shots.map((s, i) => (
              <FileTile key={s.file} shot={s} featured={s.featured} onOpen={() => onOpen(i)} />
            ))}
          </ul>
        </div>
      </div>
      <div className="exp__status">
        {cur.shots.length} items · Ranked Solo/Duo · click a file to open
      </div>
    </div>
  )
}

export function RankedDesktop() {
  const [order, setOrder] = useState<DId[]>(['taskmgr', 'oops', 'explorer', 'webcam'])
  const [mins, setMins] = useState<DId[]>([])
  const [flash, setFlash] = useState<DId | null>(null)
  const [folder, setFolder] = useState<Folder>('Challenger')
  const [view, setView] = useState<{ shots: Shot[]; index: number; folder: string } | null>(null)

  const focus = (id: DId) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]))
  const toggleMin = (id: DId) => setMins((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  const [deskShown, setDeskShown] = useState(false)
  const show = (id: DId) => {
    setDeskShown(false)
    setMins((m) => m.filter((x) => x !== id))
    focus(id)
    setFlash(id)
    window.setTimeout(() => setFlash(null), 700)
    document.getElementById(`win-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }
  const openFolder = (f: Folder) => {
    setFolder(f)
    show('explorer')
  }
  const z = (id: DId) => 2 + order.indexOf(id)

  const icons: { label: string; kind: 'folder' | 'cam' | 'chart' | 'oops' | 'link' | 'note' | 'chat' | 'heart'; tone?: string; act: () => void }[] = [
    { label: 'JINE', kind: 'chat', act: () => openApp('jine') },
    { label: 'Task Manager', kind: 'heart', act: () => openApp('care') },
    { label: 'webcam', kind: 'cam', act: () => show('webcam') },
    { label: 'unlucky.exe', kind: 'oops', act: () => show('oops') },
    { label: 'peak LP', kind: 'chart', act: () => show('taskmgr') },
    ...achievements.map((a) => ({ label: a.folder, kind: 'folder' as const, act: () => openFolder(a.tier) })),
  ]

  const decoFor: Record<DId, ReactNode> = {
    webcam: <WinSticker kind="bow" pos="tl" />,
    oops: <WinSticker kind="heart" pos="tr" />,
    taskmgr: <WinSticker kind="star" pos="tr" />,
    explorer: <WinSticker kind="moon" pos="tl" />,
  }
  const win = (id: DId, area: string, children: ReactNode, tone?: 'mint' | 'pink' | 'blue', title?: string) => (
    <OsWin
      id={id}
      title={title ?? TITLES[id]}
      area={area}
      tone={tone}
      z={z(id)}
      minimized={mins.includes(id)}
      flash={flash === id}
      hidden={deskShown}
      deco={decoFor[id]}
      onFocus={() => focus(id)}
      onMin={() => toggleMin(id)}
    >
      {children}
    </OsWin>
  )

  return (
    <section className="desk" aria-labelledby="desk-title">
      <div className={`desk__screen ${deskShown ? 'is-desk' : ''}`}>
        <DeskDecor />
        <div className="desk__wall" aria-hidden>
          <div className="desk__wallin">
            <span className="desk__wallname">nonika</span>
            <span className="desk__wallsub">♡ nonika.exe ♡</span>
          </div>
        </div>
        <nav className="desk__icons" aria-label="Desktop shortcuts">
          {icons.map((ic) => (
            <button key={ic.label} className="dicon" onClick={ic.act}>
              <DeskIcon kind={ic.kind} tone={ic.tone} />
              <span>{ic.label}</span>
            </button>
          ))}
          {links.slice(0, 2).map((l) => (
            <a key={l.url} className="dicon" href={l.url} target="_blank" rel="noreferrer">
              <DeskIcon kind="link" tone={l.kind === 'konect' ? '#ffe15c' : '#b9a6e8'} />
              <span>{l.label.split('/')[0]}</span>
            </a>
          ))}
        </nav>

        <div className="desk__grid">
          <header className="desk__title">
            <span className="ribbon" aria-hidden>
              <span className="ribbon__bow ribbon__bow--l">
                <Bow size={54} />
              </span>
              <span className="ribbon__bow ribbon__bow--r">
                <Bow size={54} />
              </span>
            </span>
            <h2 id="desk-title" className="exe-title" aria-label="nonika.exe">
              {'nonika.exe'.split('').map((ch, i) => (
                <span key={i} className={i >= 6 ? 'is-ext' : undefined} style={{ animationDelay: `${i * 0.09}s` }} aria-hidden>
                  {ch}
                </span>
              ))}
              <i className="exe-title__cursor" aria-hidden />
              <em className="exe-title__spark exe-title__spark--a" aria-hidden>✦</em>
              <em className="exe-title__spark exe-title__spark--b" aria-hidden>♡</em>
              <em className="exe-title__spark exe-title__spark--c" aria-hidden>✧</em>
            </h2>
          </header>
          {win('webcam', 'webcam', <Webcam />, 'mint')}
          {win('oops', 'oops', <Oops onOpen={(i) => setView({ shots: unlucky, index: i, folder: 'unlucky' })} />, 'pink')}
          {win('taskmgr', 'tm', <TaskManager />)}
          {win(
            'explorer',
            'explorer',
            <Explorer folder={folder} setFolder={setFolder} onOpen={(i) => {
              const a = achievements.find((x) => x.tier === folder)!
              setView({ shots: a.shots, index: i, folder: a.folder })
            }} />,
            'blue',
            `explorer — ${achievements.find((a) => a.tier === folder)!.folder}`,
          )}
        </div>

        <button
          className={`hdesk-btn desk__deskbtn ${deskShown ? 'is-on' : ''}`}
          onClick={() => setDeskShown((v) => !v)}
          aria-pressed={deskShown}
          aria-label={deskShown ? 'Bring the windows back' : 'Show desktop (hide these windows)'}
        >
          <span aria-hidden>{deskShown ? '▣' : '▭'}</span> {deskShown ? 'bring it back' : 'show desktop'}
        </button>
      </div>

      {createPortal(
        <>
      {view && <Viewer shots={view.shots} index={view.index} folder={view.folder} onIndex={(index) => setView({ ...view, index })} onClose={() => setView(null)} />}
        </>,
        document.body,
      )}
    </section>
  )
}
