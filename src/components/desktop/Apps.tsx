import { useEffect, useRef, useState, type ReactNode } from 'react'
import { profile, webcam } from '../../content/profile'
import { store, useReducedMotion } from '../../hooks/useMedia'
import { greeting, quick, reply, type Msg } from './jineBrain'
import './apps.css'

/* A floating app window (fixed on screen). Esc closes the top one. */
function AppWin({ title, className, onClose, children }: { title: string; className: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div ref={ref} className={`win appwin ${className}`} role="dialog" aria-label={title} tabIndex={-1}>
      <div className="win__bar">
        <span className="win__icon" />
        <span className="win__title">{title}</span>
        <span className="win__btns">
          <button className="win__btn" onClick={onClose} aria-label={`Close ${title}`}>
            ×
          </button>
        </span>
      </div>
      {children}
    </div>
  )
}

/* ── JINE ─────────────────────────────────────────────── */
export function Jine({ onClose }: { onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const queue = useRef<number[]>([])
  const busyUntil = useRef(0)

  // replies queue up behind each other, so nothing the visitor sends is lost
  const botSay = (lines: Msg[], startDelay = 450) => {
    const now = performance.now()
    let at = Math.max(now, busyUntil.current) + startDelay
    setTyping(true)
    lines.forEach((m) => {
      at += 260 + Math.min(520, (m.text?.length ?? 8) * 10)
      queue.current.push(window.setTimeout(() => setMsgs((x) => [...x, m]), at - now))
    })
    busyUntil.current = at
    queue.current.push(window.setTimeout(() => performance.now() >= busyUntil.current - 5 && setTyping(false), at - now + 10))
  }

  useEffect(() => {
    botSay(greeting, 200)
    const q = queue.current
    return () => q.forEach(window.clearTimeout)
  }, [])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const send = (raw: string) => {
    const t = raw.trim()
    if (!t) return
    setMsgs((x) => [...x, { from: 'me', text: t }])
    setText('')
    botSay(reply(t))
  }

  return (
    <AppWin title="JINE" className="jine" onClose={onClose}>
      <div className="jine__head">
        <img src={profile.avatar ?? webcam[0]} alt="" />
        <div>
          <strong>nonika ♡</strong>
          <span>{typing ? 'typing…' : 'bot · replies instantly'}</span>
        </div>
      </div>
      <div className="jine__list" ref={list} aria-live="polite">
        <p className="jine__day">today</p>
        {msgs.map((m, i) => (
          <div key={i} className={`jmsg jmsg--${m.from} ${m.sticker ? 'jmsg--sticker' : ''}`}>
            {m.sticker ?? m.text}
          </div>
        ))}
        {typing && (
          <div className="jmsg jmsg--bot jmsg--typing" aria-label="nonika is typing">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <div className="jine__quick">
        {quick.map((q) => (
          <button key={q} className="os-btn" onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="jine__input"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="message nonika…" aria-label="Message" maxLength={200} />
        <button className="os-btn" type="submit" disabled={!text.trim()}>
          send
        </button>
      </form>
    </AppWin>
  )
}

/* ── Task Manager (NSO-style care panel) ─────────────── */
type Stats = { affection: number; stress: number; tilt: number; sleepy: number }
const START: Stats = { affection: 68, stress: 55, tilt: 30, sleepy: 45 }
const clamp = (n: number) => Math.max(0, Math.min(100, n))

const actions: { label: string; fx: Partial<Stats>; say: string }[] = [
  { label: 'headpat', fx: { affection: 8, stress: -8, tilt: -8 }, say: '…okay that was nice (〃▽〃)' },
  { label: 'duo with her', fx: { tilt: -15, affection: 6, stress: -8 }, say: 'finally someone who gets it' },
  { label: 'let her support', fx: { affection: 5, tilt: -6 }, say: 'support diff. as usual.' },
  { label: 'make her solo queue', fx: { tilt: 22, stress: 15, affection: -6 }, say: 'why would you do this to me' },
  { label: 'jungle weaksides her', fx: { tilt: 20, stress: 8, affection: -8 }, say: 'no ganks. no help. again.' },
  { label: 'let her sleep', fx: { sleepy: -30, stress: -10 }, say: 'zzz… (っ˘ω˘ς )' },
  { label: 'one more game', fx: { sleepy: 15, tilt: 6, stress: 5 }, say: 'just one more. trust.' },
]

export function CareManager({ onClose, onBreak }: { onClose: () => void; onBreak: () => void }) {
  const [s, setS] = useState<Stats>(() => {
    try {
      return { ...START, ...JSON.parse(store.get('nonika:care') ?? '{}') }
    } catch {
      return START
    }
  })
  const [line, setLine] = useState('status: do not disturb (in ranked)')
  const [sleeping, setSleeping] = useState(false)

  useEffect(() => store.set('nonika:care', JSON.stringify(s)), [s])

  const act = (a: (typeof actions)[number]) => {
    const next = { ...s }
    for (const k of Object.keys(a.fx) as (keyof Stats)[]) next[k] = clamp(next[k] + (a.fx[k] ?? 0))
    setS(next)
    setLine(a.say)
    if (next.sleepy >= 100 && s.sleepy < 100) {
      setSleeping(true)
      setLine('zzz…')
    }
    if (next.tilt >= 100) {
      setLine('ERROR: tilt overflow')
      window.setTimeout(() => {
        setS((x) => ({ ...x, tilt: 60 }))
        onBreak()
      }, 700)
    }
  }

  const mood =
    s.tilt >= 80 ? 'about to alt+f4' : s.stress >= 75 ? 'stressed. very.' : s.affection >= 85 ? 'happy ♡' : s.sleepy >= 80 ? 'falling asleep in queue' : 'stable (for now)'

  const meters: { key: keyof Stats; label: string; tone: string }[] = [
    { key: 'affection', label: 'Affection', tone: 'pink' },
    { key: 'stress', label: 'Stress', tone: 'purple' },
    { key: 'tilt', label: 'Tilt', tone: 'red' },
    { key: 'sleepy', label: 'Sleepiness', tone: 'blue' },
  ]

  return (
    <AppWin title="Task Manager — nonika.exe" className="care" onClose={onClose}>
      <div className="care__body">
        <div className="care__top">
          <img src={webcam[1] ?? webcam[0]} alt="" />
          <div>
            <strong>nonika.exe</strong>
            <span>mood: {mood}</span>
            <em>“{line}”</em>
          </div>
        </div>
        <ul className="care__meters">
          {meters.map((m) => (
            <li key={m.key} className={`meter meter--${m.tone}`}>
              <span className="meter__label">{m.label}</span>
              <span className="meter__bar" role="meter" aria-label={m.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={s[m.key]}>
                <i style={{ width: `${s[m.key]}%` }} />
              </span>
              <span className="meter__num">{s[m.key]}</span>
            </li>
          ))}
        </ul>
        <p className="care__h">actions</p>
        <div className="care__actions">
          {actions.map((a) => (
            <button key={a.label} className="os-btn" onClick={() => act(a)}>
              {a.label}
            </button>
          ))}
        </div>
        <button className="care__reset" onClick={() => setS(START)}>
          reset stats
        </button>
      </div>
      {sleeping && (
        <div className="care__sleep" role="alertdialog" aria-label="sleepy time">
          <div className="win care__sleepwin">
            <div className="win__bar">
              <span className="win__icon" />
              <span className="win__title">sleep.exe</span>
            </div>
            <div className="care__sleepbody">
              <p className="care__zzz" aria-hidden>
                <span>z</span>
                <span>z</span>
                <span>z</span>
              </p>
              <p>zzz .. sleepy time for noni &lt;3</p>
              <p className="care__oyasumi">oyasumi</p>
              <button
                className="os-btn"
                onClick={() => {
                  setSleeping(false)
                  setS((x) => ({ ...x, sleepy: 10, stress: clamp(x.stress - 20) }))
                  setLine('slept like a baby. ready to queue.')
                }}
                autoFocus
              >
                goodnight ♡
              </button>
            </div>
          </div>
        </div>
      )}
    </AppWin>
  )
}

/* ── unlucky.exe → REDACTED ───────────────────────────── */
export function Redacted({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion()
  const [ready, setReady] = useState(reduce)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const t = window.setTimeout(() => setReady(true), reduce ? 0 : 2600)
    return () => {
      document.body.style.overflow = ''
      window.clearTimeout(t)
    }
  }, [reduce])
  useEffect(() => {
    if (ready) btn.current?.focus()
  }, [ready])

  return (
    <div className="redacted" role="alertdialog" aria-modal="true" aria-label="unlucky.exe has failed">
      <div className="redacted__bg" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i}>I HATE SOLO QUEUE I HATE SOLO QUEUE I HATE SOLO QUEUE I HATE SOLO QUEUE</p>
        ))}
      </div>
      <div className="redacted__doc">
        <div className="redacted__stamp">FAILED</div>
        <p className="redacted__head">
          unlucky.exe <span>// case file #0099</span>
        </p>
        <h2 className="redacted__title">[REDACTED]</h2>
        <svg className="redacted__eye" viewBox="0 0 32 16" aria-hidden shapeRendering="crispEdges">
          <path d="M8 2h16v2h4v2h2v4h-2v2h-4v2H8v-2H4v-2H2V6h2V4h4z" fill="#f4e9f2" />
          <path d="M12 4h8v8h-8z" fill="#ff3d7f" />
          <path d="M14 6h4v4h-4z" fill="#12040f" />
          <path d="M14 6h1v1h-1z" fill="#fff" />
        </svg>
        <dl className="redacted__file">
          <dt>SUBJECT</dt>
          <dd>nonika</dd>
          <dt>STATUS</dt>
          <dd className="is-bad">not responding</dd>
        </dl>
        <div className="redacted__log">
          <p>&gt; recovering lp.dat ............. FAILED</p>
          <p>&gt; contacting duo partner ........ NO RESPONSE</p>
          <p>&gt; restoring will to queue ....... FAILED</p>
          <p>&gt; reason: ████████████████ (classified)</p>
        </div>
        <p className="redacted__warn">this window will not close until you apologise.</p>
        <button ref={btn} className="redacted__btn" onClick={onClose} disabled={!ready}>
          {ready ? 'i’m sorry' : '…'}
        </button>
      </div>
    </div>
  )
}
