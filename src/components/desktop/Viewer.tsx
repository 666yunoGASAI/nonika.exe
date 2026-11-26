import { useEffect, useRef } from 'react'
import type { Shot } from '../../content/profile'

/* viewer.exe: full-size screenshot in a desktop window. Arrows, Esc and swipe work. */
type Props = { shots: Shot[]; index: number; folder: string; onIndex: (i: number) => void; onClose: () => void }

export function Viewer({ shots, index, folder, onIndex, onClose }: Props) {
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)
  const shot = shots[index]
  const go = (d: number) => onIndex((index + d + shots.length) % shots.length)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeBtn.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`viewer: ${shot.caption}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <div className="win viewer__win">
        <div className="win__bar">
          <span className="win__icon" />
          <span className="win__title">viewer.exe — {folder}</span>
          <span className="win__btns">
            <button ref={closeBtn} className="win__btn" onClick={onClose} aria-label="Close viewer">
              ×
            </button>
          </span>
        </div>
        <div className="viewer__tools">
          <button className="os-btn" onClick={() => go(-1)} aria-label="Previous screenshot" disabled={shots.length < 2}>
            ◀ prev
          </button>
          <span className="viewer__path">
            C:\nonika\ranked\{folder}\ · {index + 1} / {shots.length}
          </span>
          <button className="os-btn" onClick={() => go(1)} aria-label="Next screenshot" disabled={shots.length < 2}>
            next ▶
          </button>
        </div>
        <div className="viewer__img">
          <img key={shot.file} src={`/images/lol/full/${shot.file}.webp`} alt={`${shot.caption}${shot.account ? ` — ${shot.account}` : ''}`} />
        </div>
        <div className="viewer__cap">
          <strong>{shot.caption}</strong>
          {shot.account && <span className="viewer__acct">{shot.account}</span>}
          {shot.detail && <span className="viewer__detail">{shot.detail}</span>}
        </div>
      </div>
    </div>
  )
}
