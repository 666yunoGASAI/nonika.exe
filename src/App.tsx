import { useCallback, useMemo, useRef, useState } from 'react'
import { WindowProvider, type WinId } from './components/windows/WindowManager'
import { Window } from './components/windows/Window'
import { AboutPanel, GamesPanel, LinksPanel, MainsPanel, RanksPanel, SetupPanel } from './components/windows/Panels'
import { ProfileCard } from './components/card/ProfileCard'
import { HeroIcons } from './components/hero/HeroIcons'
import { HeroDecor } from './components/hero/HeroDecor'
import { PinkCat } from './components/hero/PinkCat'
import './components/hero/hero.css'
import { AppsProvider, Taskbar, openApp, useApps } from './components/shell/Shell'
import { Backdrop, CursorTrail, Marquee, Splash, SwimBubbles, Toast } from './components/ambient/Ambient'
import { Keyboard, Note, Star } from './components/Icons'
import './app.css'


export default function App() {
  return (
    <WindowProvider initial={[]}>
      <AppsProvider>
        <Site />
      </AppsProvider>
    </WindowProvider>
  )
}

function Site() {
  const [entered, setEntered] = useState(false)
  const { heroDesk, setHeroDesk } = useApps()
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const say = useCallback((t: string) => {
    setToast(t)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const onSwim = useCallback(() => say('🫧 told you i’d teach you how to swim'), [say])

  // window spots around the card (desktop only), computed once from the viewport
  const pos = useMemo(() => {
    const w = typeof window === 'undefined' ? 1280 : window.innerWidth
    const cx = w / 2
    const left = (ww: number) => Math.max(150, cx - 270 - ww)
    const right = Math.min(w - 336, cx + 270)
    const pos: Record<WinId, { x: number; y: number }> = {
      ranks: { x: left(310), y: 110 },
      mains: { x: right, y: 140 },
      setup: { x: left(330) + 28, y: 560 },
      games: { x: right - 18, y: 440 },
      links: { x: left(290), y: 330 },
      about: { x: right + 10, y: 330 },
    }
    return pos
  }, [])

  return (
    <>
      <Backdrop />
      <CursorTrail />
      {!entered && <Splash onEnter={() => setEntered(true)} />}
      <SwimBubbles onFound={onSwim} />

      <div className="page" id="top" aria-hidden={!entered}>
        <Marquee />

        <main className={`stage ${heroDesk ? 'is-desk' : ''}`}>
          <div className="win-layer" inert={heroDesk || undefined}>
            <Window id="ranks" title="ranks.exe" pos={pos.ranks} width={310} tilt={-2} tone="pink" icon={<Star size={13} />}>
              <RanksPanel />
            </Window>
            <Window id="mains" title="mains.txt — S tier" pos={pos.mains} width={320} tilt={2} tone="lav">
              <MainsPanel />
            </Window>
            <Window id="setup" title="setup/" pos={pos.setup} width={330} tilt={-1.5} tone="blue" icon={<Keyboard size={13} />}>
              <SetupPanel />
            </Window>
            <Window id="games" title="games.lnk" pos={pos.games} width={330} tilt={1.5} tone="pink">
              <GamesPanel />
            </Window>
            <Window id="links" title="links ♡" pos={pos.links} width={290} tilt={-1} tone="lav">
              <LinksPanel />
            </Window>
            <Window id="about" title="about.txt" pos={pos.about} width={300} tilt={1} tone="blue" icon={<Note size={13} />}>
              <AboutPanel />
            </Window>
          </div>

          <HeroDecor />
          <HeroIcons onUse={() => setHeroDesk(false)} />
          <div className="hero-hide" inert={heroDesk || undefined}>
            <ProfileCard entered={entered} onToast={say} />
          </div>
          <div className="clickme-wrap" inert={heroDesk || undefined}>
            <button className="clickme" onClick={() => openApp('ranked')}>
              <span className="clickme__txt">
                {'CLICK MEEEEE !! >_<'.split('').map((ch, i) => (
                  <span key={i} style={{ animationDelay: `${i * 0.05}s` }}>
                    {ch === ' ' ? '\u00a0' : ch}
                  </span>
                ))}
              </span>
              <span className="clickme__sub">opens ranked.exe ♡</span>
            </button>
          </div>
        </main>

        <footer className="foot">
          <p className="foot__sig">DEVELOPED BY NONIKA</p>
        </footer>
      </div>

      {entered && <PinkCat />}
      {entered && <Taskbar />}
      <Toast text={toast} />
    </>
  )
}
