import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { lastWords, links } from '../../content/profile'
import { useWindows, type WinId } from '../windows/WindowManager'
import { Bless, Shutdown, StartMenu } from '../desktop/StartMenu'
import { CareManager, Jine, Redacted } from '../desktop/Apps'
import { RankedDesktop } from '../desktop/RankedDesktop'
import './shell.css'

/* ── shared state for the apps that live on the taskbar ───── */
type RankedState = 'closed' | 'open' | 'min'
type Ctx = {
  jine: boolean
  care: boolean
  ranked: RankedState
  heroDesk: boolean
  open: (id: string) => void
  close: (id: string) => void
  setRanked: (s: RankedState) => void
  setHeroDesk: (v: boolean | ((x: boolean) => boolean)) => void
}
const AppsCtx = createContext<Ctx | null>(null)
export const useApps = () => {
  const c = useContext(AppsCtx)
  if (!c) throw new Error('useApps outside AppsProvider')
  return c
}
/** open an app from anywhere: openApp('jine' | 'care' | 'redacted' | 'ranked') */
export const openApp = (id: string) => window.dispatchEvent(new CustomEvent('nonika:open', { detail: id }))

export function AppsProvider({ children }: { children: ReactNode }) {
  const [jine, setJine] = useState(false)
  const [care, setCare] = useState(false)
  const [redacted, setRedacted] = useState(false)
  const [ranked, setRanked] = useState<RankedState>('closed')
  const [heroDesk, setHeroDesk] = useState(false)
  const [down, setDown] = useState<string | null>(null)
  const [bless, setBless] = useState(false)

  const open = useCallback((id: string) => {
    if (id === 'jine') setJine(true)
    if (id === 'care') setCare(true)
    if (id === 'redacted') setRedacted(true)
    if (id === 'ranked') {
      setRanked('open')
      setHeroDesk(false)
    }
    if (id === 'shutdown') setDown(lastWords[Math.floor(Math.random() * lastWords.length)])
  }, [])
  const close = useCallback((id: string) => {
    if (id === 'jine') setJine(false)
    if (id === 'care') setCare(false)
    if (id === 'ranked') setRanked('closed')
  }, [])

  useEffect(() => {
    const on = (e: Event) => open((e as CustomEvent<string>).detail)
    window.addEventListener('nonika:open', on)
    return () => window.removeEventListener('nonika:open', on)
  }, [open])

  const value = useMemo(() => ({ jine, care, ranked, heroDesk, open, close, setRanked, setHeroDesk }), [jine, care, ranked, heroDesk, open, close])

  return (
    <AppsCtx.Provider value={value}>
      {children}
      {ranked !== 'closed' && <RankedApp minimized={ranked === 'min'} onMin={() => setRanked('min')} onClose={() => setRanked('closed')} />}
      {createPortal(
        <>
          {jine && <Jine onClose={() => setJine(false)} />}
          {care && (
            <CareManager
              onClose={() => setCare(false)}
              onBreak={() => {
                setCare(false)
                setRedacted(true)
              }}
            />
          )}
          {redacted && <Redacted onClose={() => setRedacted(false)} />}
          {down && (
            <Shutdown
              words={down}
              onReboot={() => {
                setDown(null)
                setBless(true)
              }}
            />
          )}
          {bless && <Bless onDone={() => setBless(false)} />}
        </>,
        document.body,
      )}
    </AppsCtx.Provider>
  )
}

/* ── ranked.exe as a big app window ──────────────────────── */
function RankedApp({ minimized, onMin, onClose }: { minimized: boolean; onMin: () => void; onClose: () => void }) {
  useEffect(() => {
    if (minimized) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.viewer, .appwin, .redacted, .shutdown, .bless')) onMin()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [minimized, onMin])

  return (
    <div className={`rapp ${minimized ? 'is-min' : ''}`} role="dialog" aria-label="ranked.exe" aria-hidden={minimized || undefined} inert={minimized || undefined}>
      <div className="win rapp__win">
        <div className="win__bar">
          <span className="win__icon" />
          <span className="win__title">ranked.exe — League of Legends · Ranked Solo/Duo</span>
          <span className="win__btns">
            <button className="win__btn" onClick={onMin} aria-label="Minimize ranked.exe">
              _
            </button>
            <button className="win__btn" onClick={onClose} aria-label="Close ranked.exe">
              ×
            </button>
          </span>
        </div>
        <div className="rapp__body">
          <RankedDesktop />
        </div>
      </div>
    </div>
  )
}

/* ── the taskbar (fixed at the bottom of every page) ──────── */
const WIN_TITLES: Record<WinId, string> = {
  ranks: 'ranks.exe',
  mains: 'mains.txt',
  setup: 'setup/',
  games: 'games.lnk',
  links: 'links',
  about: 'about.txt',
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  const h = now.getHours()
  const word = h < 5 ? 'MIDNIGHT' : h < 11 ? 'MORNING' : h < 14 ? 'NOON' : h < 18 ? 'AFTERNOON' : h < 21 ? 'EVENING' : 'NIGHT'
  return (
    <span className="tb__clock" title={now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}>
      <span aria-hidden>{h >= 6 && h < 18 ? '☀' : '☾'}</span> <span className="tb__word">{word}</span>
    </span>
  )
}

export function Taskbar() {
  const apps = useApps()
  const wins = useWindows()
  const [menu, setMenu] = useState(false)

  const toggleRanked = () => {
    if (apps.ranked === 'open') apps.setRanked('min')
    else {
      apps.setRanked('open')
      apps.setHeroDesk(false)
    }
  }
  const showDesktop = () => {
    const goingToDesk = !apps.heroDesk
    apps.setHeroDesk(goingToDesk)
    if (goingToDesk && apps.ranked === 'open') apps.setRanked('min')
  }

  return (
    <div className="taskbar gbar" role="toolbar" aria-label="Taskbar">
      <button className={`tb__start ${menu ? 'is-on' : ''}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu">
        <span className="tb__logo" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        START
      </button>
      {menu && (
        <StartMenu
          onClose={() => setMenu(false)}
          onOpen={(id) => {
            setMenu(false)
            apps.open(id === 'explorer' ? 'ranked' : id)
          }}
          onShutdown={() => {
            setMenu(false)
            apps.open('shutdown')
          }}
        />
      )}
      <span className="tb__tray" aria-label="Links">
        {links.slice(2).map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer" title={l.label} aria-label={l.label}>
            {l.kind === 'twitch' ? '▶' : l.kind === 'mail' ? '✉' : l.kind === 'instagram' ? '◎' : l.kind === 'spotify' ? '♪' : '♫'}
          </a>
        ))}
      </span>
      <span className="tb__tasks">
        {apps.ranked !== 'closed' && (
          <button className={`tb__task ${apps.ranked === 'open' ? 'is-on' : 'is-min'}`} onClick={toggleRanked}>
            <span className="win__icon" />
            ranked.exe
          </button>
        )}
        {apps.jine && (
          <button className="tb__task is-on" onClick={() => apps.close('jine')}>
            <span className="win__icon" />
            JINE
          </button>
        )}
        {wins.open.map((id) => (
          <button key={id} className={`tb__task ${wins.open[wins.open.length - 1] === id ? 'is-on' : ''}`} onClick={() => (wins.open[wins.open.length - 1] === id ? wins.closeWin(id) : wins.focusWin(id))}>
            <span className="win__icon" />
            {WIN_TITLES[id]}
          </button>
        ))}
      </span>
      <button
        className="tb__treat"
        onClick={() => window.dispatchEvent(new Event('nonika:treat'))}
        title="give her a treat ♡"
        aria-label="Give the cat a treat"
      >
        <span aria-hidden />
      </button>
      <Clock />
      <button
        className={`tb__desk ${apps.heroDesk ? 'is-on' : ''}`}
        onClick={showDesktop}
        aria-pressed={apps.heroDesk}
        aria-label={apps.heroDesk ? 'Bring everything back' : 'Show desktop (hide everything)'}
        title={apps.heroDesk ? 'bring it back' : 'show desktop'}
      >
        <span aria-hidden>{apps.heroDesk ? '▣' : '▭'}</span>
      </button>
    </div>
  )
}
