import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPE } from 'react'
import { useWindows, type WinId } from './WindowManager'
import { useIsDesktop } from '../../hooks/useMedia'
import './window.css'

type Props = {
  id: WinId
  title: string
  icon?: ReactNode
  /** desktop starting position, relative to the stage layer */
  pos: { x: number; y: number }
  width?: number
  tilt?: number
  tone?: 'pink' | 'lav' | 'blue' | 'mint'
  children: ReactNode
}

export function Window({ id, title, icon, pos, width = 320, tilt = 0, tone = 'lav', children }: Props) {
  const { isOpen, closeWin, focusWin, zOf, open } = useWindows()
  const desktop = useIsDesktop()
  const [p, setP] = useState(pos)
  const [mini, setMini] = useState(false)
  const [dragging, setDragging] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const shown = isOpen(id)
  const top = open[open.length - 1] === id

  // move keyboard focus into a window the visitor just opened
  const wasOpen = useRef(shown)
  useEffect(() => {
    if (shown && !wasOpen.current) ref.current?.focus({ preventScroll: desktop })
    wasOpen.current = shown
  }, [shown, desktop])

  useEffect(() => {
    if (!shown || !top) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWin(id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, top, id, closeWin])

  if (!shown) return null

  const onDown = (e: RPE<HTMLDivElement>) => {
    if (!desktop || (e.target as HTMLElement).closest('button')) return
    focusWin(id)
    drag.current = { dx: e.clientX - p.x, dy: e.clientY - p.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onMove = (e: RPE<HTMLDivElement>) => {
    if (!drag.current || !ref.current) return
    const layer = ref.current.parentElement!.getBoundingClientRect()
    const w = ref.current.offsetWidth
    const x = Math.min(Math.max(e.clientX - drag.current.dx, -w + 80), layer.width - 80)
    const y = Math.min(Math.max(e.clientY - drag.current.dy, 0), layer.height - 40)
    setP({ x, y })
  }
  const onUp = () => {
    drag.current = null
    setDragging(false)
  }

  const frame = (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      className={`win win--${tone} ${dragging ? 'is-drag' : ''} ${desktop ? 'win--float' : 'win--sheet'}`}
      style={
        desktop
          ? { left: p.x, top: p.y, width, zIndex: zOf(id), ['--tilt' as string]: `${tilt}deg` }
          : { zIndex: 60 }
      }
      onPointerDown={() => focusWin(id)}
    >
      <div
        className="win__bar"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span className="win__icon" aria-hidden>
          {icon ?? '✦'}
        </span>
        <span className="win__title">{title}</span>
        <span className="win__btns">
          {desktop && (
            <button className="win__btn" aria-label={mini ? `Expand ${title}` : `Minimize ${title}`} onClick={() => setMini((m) => !m)}>
              {mini ? '▢' : '_'}
            </button>
          )}
          <button className="win__btn win__btn--x" aria-label={`Close ${title}`} onClick={() => closeWin(id)}>
            ×
          </button>
        </span>
      </div>
      {!mini && <div className="win__body">{children}</div>}
      {!mini && <div className="win__foot" aria-hidden />}
    </div>
  )

  if (desktop) return frame

  // phones & tablets: one bottom sheet at a time (the top-most)
  if (!top) return null
  return (
    <div className="sheet-scrim" onClick={(e) => e.target === e.currentTarget && closeWin(id)}>
      {frame}
    </div>
  )
}
