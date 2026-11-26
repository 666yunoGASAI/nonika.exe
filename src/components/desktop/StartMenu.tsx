import { useEffect, useRef, useState } from 'react'
import { links } from '../../content/profile'
import { useReducedMotion } from '../../hooks/useMedia'

/* ── START menu ─────────────────────────────────────────── */
const apps = [
  { id: 'jine', label: 'JINE' },
  { id: 'care', label: 'Task Manager' },
  { id: 'redacted', label: 'unlucky.exe' },
  { id: 'ranked', label: 'ranked.exe' },
]

export function StartMenu({ onClose, onOpen, onShutdown }: { onClose: () => void; onOpen: (id: string) => void; onShutdown: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
    const away = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (!ref.current?.contains(t) && !t.closest('.tb__start')) onClose()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
        const i = items.indexOf(document.activeElement as HTMLElement)
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
      }
    }
    document.addEventListener('pointerdown', away)
    window.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', key)
    }
  }, [onClose])

  return (
    <div ref={ref} className="startmenu" role="menu" aria-label="Start menu">
      <div className="startmenu__side" aria-hidden>
        nonika.exe
      </div>
      <div className="startmenu__list">
        {apps.map((a) => (
          <button key={a.id} role="menuitem" className="sm__item" onClick={() => onOpen(a.id)}>
            <span className="win__icon" /> {a.label}
          </button>
        ))}
        <hr />
        {links.slice(0, 2).map((l) => (
          <a key={l.url} role="menuitem" className="sm__item" href={l.url} target="_blank" rel="noreferrer" onClick={onClose}>
            <span aria-hidden>↗</span> {l.label}
          </a>
        ))}
        <hr />
        <button role="menuitem" className="sm__item sm__item--off" onClick={onShutdown}>
          <span aria-hidden>⏻</span> Shut down…
        </button>
      </div>
    </div>
  )
}

/* ── shutdown screen ────────────────────────────────────── */
const toB64 = (s: string) => btoa(unescape(encodeURIComponent(s)))

export function Shutdown({ words, onReboot }: { words: string; onReboot: () => void }) {
  const reduce = useReducedMotion()
  const encoded = toB64(words)
  const script = [
    '> shutdown /s /t 0 nonika.exe',
    '> saving peak_lp.dat ................. ok',
    '> closing webcam.exe ................. ok',
    '> killing solo_queue.exe ............. FAILED (it fights back)',
    '> unmounting /dev/heart .............. ok',
    '> flushing affection buffer .......... ok',
    '> writing last words to memory ....... ok',
    '',
    encoded,
  ]
  const [n, setN] = useState(reduce ? script.length : 0)
  const [rebooting, setRebooting] = useState(false)
  const done = n >= script.length

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (done) return
    const t = window.setTimeout(() => setN((x) => x + 1), n === 0 ? 500 : 380)
    return () => window.clearTimeout(t)
  }, [n, done])

  useEffect(() => {
    if (!done || rebooting) return
    const go = () => {
      setRebooting(true)
      window.setTimeout(onReboot, 1100)
    }
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', go, { once: true })
      window.addEventListener('pointerdown', go, { once: true })
    }, 600)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', go)
      window.removeEventListener('pointerdown', go)
    }
  }, [done, rebooting, onReboot])

  return (
    <div className={`shutdown ${rebooting ? 'is-reboot' : ''}`} role="dialog" aria-modal="true" aria-label="nonika.exe has shut down">
      {rebooting ? (
        <p className="shutdown__boot">rebooting nonika.exe<span className="shutdown__cursor">_</span></p>
      ) : (
        <div className="shutdown__term">
          {script.slice(0, n).map((line, i) =>
            line === encoded ? (
              <p key={i} className="shutdown__b64" data-text={line} title="decode me">
                {line}
              </p>
            ) : (
              <p key={i} className={line.includes('FAILED') ? 'is-bad' : undefined}>
                {line || ' '}
              </p>
            ),
          )}
          {!done && <span className="shutdown__cursor">_</span>}
          {done && (
            <>
              <p className="shutdown__safe">it is now safe to turn off your computer.</p>
              <p className="shutdown__hint">
                press any key to reboot<span className="shutdown__cursor">_</span>
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ── after reboot: BLESS ame-chan flashbang ─────────────── */
export function Bless({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const close = () => setLeaving(true)
    const auto = window.setTimeout(close, 4200)
    const arm = window.setTimeout(() => {
      window.addEventListener('keydown', close, { once: true })
      window.addEventListener('pointerdown', close, { once: true })
    }, 700)
    return () => {
      document.body.style.overflow = ''
      window.clearTimeout(auto)
      window.clearTimeout(arm)
      window.removeEventListener('keydown', close)
      window.removeEventListener('pointerdown', close)
    }
  }, [])

  useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(onDone, 600)
    return () => window.clearTimeout(t)
  }, [leaving, onDone])

  return (
    <div className={`bless ${reduce ? 'is-calm' : ''} ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="blessed">
      <div className="bless__rays" aria-hidden />
      <img className="bless__img" src="/images/bless/ame-bless.webp" alt="ame-chan, glowing, offering a blessing" />
      <p className="bless__txt" aria-hidden>
        ✧ blessed ✧
      </p>
      <div className="bless__flash" aria-hidden />
    </div>
  )
}
