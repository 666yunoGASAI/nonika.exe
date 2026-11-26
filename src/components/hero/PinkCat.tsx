import { useEffect, useRef, useState } from 'react'
import { useMedia, useReducedMotion } from '../../hooks/useMedia'
import { hiss, meow, purr } from './meow'
import './cat.css'

/* nonika's pink pixel cat, a little desktop pet.
 *
 * She mostly naps on the right side, wakes up now and then, sits, licks her
 * paw or wanders a bit, then goes back to sleep. She does NOT chase the cursor.
 *   click      → she meows
 *   drag       → you pick her up ("bring me down plz")
 *   fling      → she flies, bounces off the walls and lands ("ouchie T^T")
 *   let go     → she drops and lands on her feet
 *   rub the cursor over her (or long-press on a phone) → she purrs, hearts
 *   click her too much → she hisses and sulks for a bit (pet her to make up)
 *   🐟 in the taskbar  → a treat drops near her; she trots over and eats it
 *   after 10pm she naps in a little nightcap
 *   put her on something (an icon, the profile card, a sticker frame, a
 *   window) and she stays up there, moving with it, until it goes away
 *
 * Sprite strip: /images/cat/pixelcat.png, 17 frames of 48×40 px (drawn by
 * tools/pixelcat.py), shown at 3× (2× on phones) with crisp pixels. */

const GW = 48
const GH = 40
const FRAME = {
  sit0: 0, sit1: 1, blink: 2, meow: 3, lick0: 4, lick1: 5,
  walk0: 6, walk1: 7, walk2: 8, walk3: 9, sleep0: 10, sleep1: 11,
  wake: 12, held0: 13, held1: 14, fall: 15, ouch: 16, purr0: 17, purr1: 18,
  hiss: 19, stretch: 20, eat0: 21, eat1: 22, cap0: 23, cap1: 24, fish: 25,
} as const
const N_FRAMES = 26
const FISH_CX = 25.5 // where the fish sits inside its frame (sprite px)
const MOUTH = 0.83 // where her mouth is when she eats, as a share of her width (facing right)
const GRAVITY = 2600 // px/s²
// things she can stand on
const PERCH = '.card, .stk, .hicon svg, .win--float, .clickme, .rapp .dwin, .rapp .ribbon, .rapp .dicon svg'
// things that can cover a perch (then she falls off)
const COVER = '[role="dialog"], .rapp, .win, .viewer, .shutdown, .bless, .redacted'

/** the top edge of an element, following its rotation (in layer coords) */
type Surf = { px: number; py: number; c: number; sn: number; hw: number }
function surf(el: Element, lx: number, ly: number): Surf | null {
  const r = el.getBoundingClientRect()
  if (r.width < 8 || r.height < 4) return null
  const he = el as HTMLElement
  let w = he.offsetWidth || r.width
  let h = he.offsetHeight || r.height
  let th = 0
  const tf = getComputedStyle(el).transform
  if (tf && tf !== 'none') {
    const m = new DOMMatrixReadOnly(tf)
    th = Math.atan2(m.b, m.a)
    w *= Math.hypot(m.a, m.b)
    h *= Math.hypot(m.c, m.d)
  }
  const c = Math.cos(th)
  const sn = Math.sin(th)
  const cx = r.left + r.width / 2 - lx
  const cy = r.top + r.height / 2 - ly
  return { px: cx + (h / 2) * sn, py: cy - (h / 2) * c, c, sn, hw: (w / 2) * c }
}
const topAt = (f: Surf, x: number) => f.py + ((x - f.px) * f.sn) / f.c
const within = (f: Surf, x: number, pad = 0) => x >= f.px - f.hw + pad && x <= f.px + f.hw - pad

function alive(el: Element) {
  if (!el.isConnected || el.closest('[inert]')) return false
  const v = (el as HTMLElement).checkVisibility
  return v ? v.call(el, { opacityProperty: true, visibilityProperty: true }) : true
}
/** is something (another window, ranked.exe…) on top of this spot of the perch? */
function covered(el: Element, x: number, y: number) {
  const top = document.elementsFromPoint(x, y).find((n) => !n.closest('.wcat-layer'))
  if (!top || el.contains(top) || top.contains(el)) return false
  const cov = top.closest(COVER)
  return !!cov && !cov.contains(el)
}
const THROW = 900 // release speed (px/s) that counts as a throw

type Mode =
  | 'sleep' | 'wake' | 'stretch' | 'sit' | 'lick' | 'walk' | 'meow' | 'purr' | 'hiss' | 'eat'
  | 'held' | 'drop' | 'thrown' | 'ouch'
type Treat = { x: number; y: number; vy: number; perch: Element | null; perchX: number; landed: boolean; born: number; noticed: boolean }
type Say = { text: string; key: number; sticky?: boolean } | null

const MEOWS = ['meow ♡', 'meow~', 'nya~ ♡', 'mrrp ♡', 'meow meow']
const NIGHT_MEOWS = ['mrrp.. sleepy', "it's late.. zzz", 'nya.. 5 more minutes']
const HISSES = ['hsss!! >:(', 'STOP IT >:(', 'grr.. >:(']
const SULKS = ['hmph. >:(', '...', '(ignoring you)']
const isNight = () => {
  const h = new Date().getHours()
  return h >= 22 || h < 6
}
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function PinkCat() {
  const reduce = useReducedMotion()
  const small = useMedia('(max-width: 1079px)')
  const S = small ? 2 : 3
  const W = GW * S
  const H = GH * S

  const layer = useRef<HTMLDivElement>(null)
  const cat = useRef<HTMLDivElement>(null)
  const sprite = useRef<HTMLDivElement>(null)
  const treatEl = useRef<HTMLDivElement>(null)
  const [say, setSayState] = useState<Say>(null)
  const sayTimer = useRef(0)

  const st = useRef({
    mode: 'sleep' as Mode,
    t: 0, // seconds in this mode
    dur: rand(12, 22), // how long this mode lasts
    x: -1,
    y: 0,
    vx: 0,
    vy: 0,
    dir: -1,
    rot: 0,
    spin: 0,
    target: 0,
    then: 'sit' as Mode, // what to do after walking
    perch: null as Element | null, // what she's standing on (null = the taskbar)
    perchX: 0, // where that thing was last frame, so she moves with it
    lastCover: 0,
    blinkAt: 2.5,
    // dragging
    down: null as null | { id: number; x: number; y: number; t: number },
    grab: { dx: 0, dy: 0 },
    trail: [] as { x: number; y: number; t: number }[],
    // cute stuff
    rub: { dist: 0, lastX: 0, lastT: 0 },
    pressTimer: 0,
    pressPurr: false,
    clicks: [] as number[],
    grumpy: 0,
    nextHeart: 0,
    treat: null as Treat | null,
  })

  const setSay = (text: string, ms = 1800, sticky = false) => {
    window.clearTimeout(sayTimer.current)
    setSayState({ text, key: Date.now(), sticky })
    if (!sticky) sayTimer.current = window.setTimeout(() => setSayState(null), ms)
  }
  const clearSay = () => {
    window.clearTimeout(sayTimer.current)
    setSayState(null)
  }

  useEffect(() => {
    const el = cat.current
    const sp = sprite.current
    const ly = layer.current
    if (!el || !sp || !ly) return
    const s = st.current
    const size = () => ({ w: ly.clientWidth, h: ly.clientHeight })
    const floor = () => size().h - H
    const minX = () => (small ? 4 : 150) // keep clear of the desktop icons on the left
    const maxX = () => size().w - W - 6
    const home = () => maxX() - (small ? 4 : 24)
    const FOOT = S // empty pixel rows under her paws in the sprite
    const lr = () => ly.getBoundingClientRect()

    // walking range: the taskbar, or the top of whatever she's on
    const range = (): [number, number] => {
      if (s.perch) {
        const f = surf(s.perch, lr().left, lr().top)
        if (f) return [f.px - f.hw + 12 - W / 2, f.px + f.hw - 12 - W / 2]
      }
      return [minX(), maxX()]
    }
    const standOn = (el: Element, f: Surf) => {
      if (s.perch === el) s.x += f.px - s.perchX
      s.perch = el
      s.perchX = f.px
      s.y = topAt(f, s.x + W / 2) - H + FOOT
      s.rot = (Math.atan2(f.sn, f.c) * 180) / Math.PI
    }
    // find a surface her paws cross between feet0 and feet1 (falling)
    const landing = (feet0: number, feet1: number, snap = 0) => {
      const L = lr()
      const cx = s.x + W / 2
      let best: { el: Element; f: Surf; ty: number } | null = null
      for (const el of document.querySelectorAll(PERCH)) {
        const f = surf(el, L.left, L.top)
        if (!f || !within(f, cx, 6)) continue
        const ty = topAt(f, cx)
        if (feet0 > ty + 1 + snap || feet1 < ty - snap) continue
        if (ty > floor() + H - FOOT - 4) continue // below the taskbar
        if (best && Math.abs(ty - feet0) >= Math.abs(best.ty - feet0)) continue
        if (!alive(el) || covered(el, cx + L.left, ty + L.top + 6 + FOOT)) continue
        best = { el, f, ty }
      }
      return best
    }

    if (s.x < 0) {
      s.x = home()
      s.y = floor()
    }

    let lastMode = ''
    const go = (m: Mode, dur = 0) => {
      if (s.mode === 'purr' && m !== 'purr') purr(false)
      s.mode = m
      s.t = 0
      s.dur = dur
    }

    const frameFor = (): number => {
      switch (s.mode) {
        case 'sleep': {
          const b = Math.floor(s.t / 0.9) % 2
          return isNight() ? (b ? FRAME.cap1 : FRAME.cap0) : b ? FRAME.sleep1 : FRAME.sleep0
        }
        case 'wake':
          return FRAME.wake
        case 'stretch':
          return FRAME.stretch
        case 'purr':
          return Math.floor(s.t / 0.5) % 2 ? FRAME.purr1 : FRAME.purr0
        case 'hiss':
          return FRAME.hiss
        case 'eat':
          return Math.floor(s.t / 0.22) % 2 ? FRAME.eat1 : FRAME.eat0
        case 'meow':
          return FRAME.meow
        case 'lick':
          return Math.floor(s.t / 0.28) % 2 ? FRAME.lick1 : FRAME.lick0
        case 'walk':
          return FRAME.walk0 + (Math.floor(s.t * 8) % 4)
        case 'held':
          return Math.floor(s.t / 0.35) % 2 ? FRAME.held1 : FRAME.held0
        case 'drop':
        case 'thrown':
          return FRAME.fall
        case 'ouch':
          return FRAME.ouch
        default: {
          if (s.t > s.blinkAt && s.t < s.blinkAt + 0.16) return FRAME.blink
          return Math.floor(s.t / 0.7) % 2 ? FRAME.sit1 : FRAME.sit0
        }
      }
    }

    const draw = () => {
      const f = frameFor()
      sp.style.backgroundPosition = `${-f * W}px 0`
      sp.style.transform = `rotate(${s.rot}deg) scaleX(${s.dir})`
      el.style.transform = `translate3d(${Math.round(s.x)}px,${Math.round(s.y)}px,0)`
      if (s.mode !== lastMode) {
        el.dataset.mode = s.mode
        lastMode = s.mode
      }
      el.dataset.edge = s.x > size().w - 200 ? 'r' : s.x < 60 ? 'l' : ''
      el.dataset.perch = s.perch ? '1' : ''
      el.dataset.high = s.y < 36 ? '1' : ''
      const tr = s.treat
      const te = treatEl.current
      if (te) {
        if (tr) {
          te.hidden = false
          te.style.transform = `translate3d(${Math.round(tr.x - FISH_CX * S)}px,${Math.round(tr.y - H + FOOT)}px,0)`
          const bites = s.mode === 'eat' ? Math.min(2, Math.floor(s.t / 0.8)) : 0
          te.dataset.bites = String(bites)
        } else te.hidden = true
      }
    }

    // floating hearts / crumbs around her head
    const fx = (text: string, kind = 'heart') => {
      if (reduce) return
      const n = document.createElement('i')
      n.className = `wcat__fx wcat__fx--${kind}`
      n.textContent = text
      const headX = s.dir > 0 ? 0.72 : 0.28
      n.style.left = `${(headX + rand(-0.12, 0.12)) * 100}%`
      n.style.top = `${kind === 'crumb' ? 80 : rand(8, 26)}%`
      n.style.setProperty('--dx', `${rand(-18, 18)}px`)
      el.appendChild(n)
      const done = () => n.remove()
      n.addEventListener('animationend', done)
      window.setTimeout(done, 2000)
    }

    // ── treats ──
    const surfaceY = (perch: Element | null, x: number) => {
      if (!perch) return size().h - FOOT
      const L = lr()
      const f = surf(perch, L.left, L.top)
      return f ? topAt(f, x) : size().h - FOOT
    }
    const dropTreat = () => {
      if (s.treat) {
        setSay('one at a time >_<', 1400)
        return
      }
      const free = !['held', 'drop', 'thrown'].includes(s.mode)
      const perch = free ? s.perch : null
      const [lo, hi] = free ? range() : [minX(), maxX()]
      const cx0 = free ? s.x : (lo + hi) / 2
      let catX: number
      let face: number
      if (hi - cx0 > 140) {
        catX = cx0 + rand(100, Math.min(320, hi - cx0))
        face = 1
      } else if (cx0 - lo > 140) {
        catX = cx0 - rand(100, Math.min(320, cx0 - lo))
        face = -1
      } else {
        catX = cx0
        face = s.dir
      }
      const x = catX + (face > 0 ? MOUTH : 1 - MOUTH) * W
      const L = lr()
      const f = perch ? surf(perch, L.left, L.top) : null
      s.treat = { x, y: -20, vy: 0, perch, perchX: f ? f.px : 0, landed: false, born: performance.now(), noticed: false }
      if (reduce) {
        s.treat.y = surfaceY(perch, x)
        s.treat.landed = true
      }
    }
    // walk over to the treat if it's on the same thing she's on
    const seekTreat = () => {
      const tr = s.treat
      if (!tr || !tr.landed || tr.perch !== s.perch) return false
      if (s.mode === 'sleep') {
        go('wake', 0.5)
        setSay('!?', 900)
        return true
      }
      const face = tr.x >= s.x + W / 2 ? 1 : -1
      s.target = tr.x - (face > 0 ? MOUTH : 1 - MOUTH) * W
      s.then = 'eat'
      if (!tr.noticed) {
        tr.noticed = true
        setSay(pick(['!! fish', 'ooh ♡', 'FOOD']), 1100)
      }
      go('walk')
      return true
    }

    // what she does next when nobody is bothering her
    const decide = () => {
      if (reduce) return go('sit', 9999)
      const r = Math.random()
      const [lo, hi] = range()
      const atSide = !!s.perch || s.x >= home() - 40
      if (r < 0.32) {
        go('lick', rand(1.8, 3.2))
      } else if (r < 0.62 && hi - lo > 50) {
        s.target = rand(lo, hi)
        if (Math.abs(s.target - s.x) < 120) s.target = s.x > (lo + hi) / 2 ? s.x - rand(140, 300) : s.x + rand(140, 300)
        s.target = Math.max(lo, Math.min(hi, s.target))
        s.then = 'sit'
        go('walk')
      } else if (r < 0.62) {
        go('sit', rand(3, 6))
      } else if (atSide) {
        go('sleep', rand(16, 30) * (isNight() ? 1.6 : 1))
      } else {
        // walk back to her spot on the side, then nap
        s.target = home()
        s.then = 'sleep'
        go('walk')
      }
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (document.hidden) return
      s.t += dt
      const fl = floor()

      // standing on something: move with it, fall off if it's gone/covered
      if (s.perch && !['held', 'drop', 'thrown'].includes(s.mode)) {
        const L = lr()
        const f = alive(s.perch) ? surf(s.perch, L.left, L.top) : null
        const cx = s.x + W / 2 + (f && s.perch ? f.px - s.perchX : 0)
        let ok = !!f && within(f, cx, -W * 0.15)
        if (ok && now - s.lastCover > 300) {
          s.lastCover = now
          const ty = topAt(f!, cx)
          ok = !covered(s.perch, cx + L.left, ty + L.top + 6 + FOOT)
        }
        if (ok) standOn(s.perch, f!)
        else {
          s.perch = null
          s.vx = s.vy = 0
          clearSay()
          go('drop')
        }
      }

      const tr = s.treat
      if (tr) {
        if (tr.perch) {
          const L = lr()
          const f = alive(tr.perch) ? surf(tr.perch, L.left, L.top) : null
          if (!f) s.treat = null
          else {
            tr.x += f.px - tr.perchX
            tr.perchX = f.px
            if (tr.landed) tr.y = topAt(f, tr.x)
          }
        }
        if (s.treat && !tr.landed) {
          const ty = surfaceY(tr.perch, tr.x)
          tr.vy += GRAVITY * 0.7 * dt
          tr.y += tr.vy * dt
          if (tr.y >= ty) {
            tr.y = ty
            tr.landed = true
          }
        }
        // nobody ate it
        if (s.treat && now - tr.born > 25000 && s.mode !== 'eat') s.treat = null
      }
      if (s.treat?.landed && ['sit', 'lick', 'meow', 'sleep', 'stretch'].includes(s.mode) && !(s.mode === 'walk')) seekTreat()

      switch (s.mode) {
        case 'sleep':
          if (!reduce && s.t > s.dur) go('wake', 0.7)
          break
        case 'wake':
          if (s.t > s.dur) {
            if (!reduce) {
              go('stretch', 1.3)
              if (Math.random() < 0.5) setSay('*yawn*', 1200)
            } else go('sit', rand(3, 6))
            s.blinkAt = rand(1, 2.5)
          }
          break
        case 'stretch':
          if (s.t > s.dur) {
            go('sit', rand(3, 6))
            s.blinkAt = rand(1, 2.5)
          }
          break
        case 'purr':
          if (now > s.nextHeart) {
            s.nextHeart = now + rand(280, 460)
            fx(pick(['♡', '♥', '♡']))
          }
          if (s.t > s.dur) {
            go('sit', rand(2, 4))
            s.blinkAt = rand(0.8, 2)
          }
          break
        case 'hiss':
          if (s.t > s.dur) {
            s.dir = -s.dir // turns her back on you
            go('sit', rand(4, 6))
            s.blinkAt = rand(1, 2)
          }
          break
        case 'eat':
          if (now > s.nextHeart) {
            s.nextHeart = now + rand(250, 420)
            fx('·', 'crumb')
          }
          if (s.t > s.dur) {
            s.treat = null
            go('purr', 1.8)
            setSay(pick(['ty ♡', 'yummy ♡', 'more?? ♡']), 1800)
            purr(true)
          }
          break
        case 'sit':
          if (s.t > s.blinkAt + 0.2) s.blinkAt = s.t + rand(2.2, 4.5)
          if (s.t > s.dur) decide()
          break
        case 'lick':
          if (s.t > s.dur) {
            go('sit', rand(2, 4))
            s.blinkAt = rand(0.8, 2)
          }
          break
        case 'meow':
          if (s.t > s.dur) {
            go('sit', rand(3, 6))
            s.blinkAt = rand(1, 2.5)
          }
          break
        case 'walk': {
          if (s.then === 'eat' && s.treat) {
            const face = s.treat.x >= s.x + W / 2 ? 1 : -1
            s.target = s.treat.x - (face > 0 ? MOUTH : 1 - MOUTH) * W
          }
          const [lo, hi] = s.then === 'eat' ? [-W, size().w] : range()
          s.target = Math.max(lo, Math.min(hi, s.target))
          const d = s.target - s.x
          s.dir = d > 0 ? 1 : -1
          const step = 26 * S * dt
          if (Math.abs(d) <= step) {
            s.x = s.target
            if (s.then === 'eat') {
              const t2 = s.treat
              if (t2 && t2.perch === s.perch && Math.abs(t2.x - (s.x + (s.dir > 0 ? MOUTH : 1 - MOUTH) * W)) < 40) {
                s.dir = t2.x >= s.x + W / 2 ? 1 : -1
                go('eat', 2.4)
                setSay('nom nom ♡', 2400)
              } else go('sit', 1)
            } else if (s.then === 'sleep') {
              if (!s.perch) s.dir = -1
              go('sleep', rand(16, 30) * (isNight() ? 1.6 : 1))
            } else {
              go('sit', rand(2.5, 5))
              s.blinkAt = rand(0.8, 2)
            }
          } else s.x += s.dir * step
          break
        }
        case 'held':
          // tilt like a pendulum while she's carried around
          s.rot += (s.vx * 0.012 - s.rot) * Math.min(1, dt * 10)
          s.rot = Math.max(-28, Math.min(28, s.rot))
          s.vx *= 0.85
          break
        case 'drop':
        case 'thrown': {
          const feet0 = s.y + H - FOOT
          s.vy += GRAVITY * dt
          s.x += s.vx * dt
          s.y += s.vy * dt
          if (s.mode === 'thrown') s.rot += s.spin * dt
          else s.rot *= 0.8
          // walls + ceiling
          if (s.x < 0) {
            s.x = 0
            s.vx = Math.abs(s.vx) * 0.55
            s.spin = -s.spin * 0.7
          } else if (s.x > size().w - W) {
            s.x = size().w - W
            s.vx = -Math.abs(s.vx) * 0.55
            s.spin = -s.spin * 0.7
          }
          if (s.y < -H * 0.4) {
            s.y = -H * 0.4
            s.vy = Math.abs(s.vy) * 0.4
          }
          const hit = s.vy > 0 ? landing(feet0, s.y + H - FOOT) : null
          if (hit || s.y >= fl) {
            s.rot = 0
            if (hit) standOn(hit.el, hit.f)
            else {
              s.y = fl
              s.perch = null
            }
            s.vx = s.vy = s.spin = 0
            if (s.mode === 'thrown') {
              go('ouch', 2.6)
              setSay('ouchie T^T', 2600)
              meow('sad')
            } else {
              go('sit', rand(2.5, 4))
              s.blinkAt = rand(0.8, 2)
            }
          }
          break
        }
        case 'ouch':
          if (s.t > s.dur) {
            go('sit', rand(3, 5))
            s.blinkAt = rand(1, 2)
          }
          break
      }
      draw()
    }

    if (reduce) {
      s.x = home()
      s.y = floor()
      go('sleep', 9999)
    }
    draw()
    raf = requestAnimationFrame(tick)

    // ── pointer: click to meow, drag to carry, fling to throw ──
    const hit = el.querySelector<HTMLElement>('.wcat__hit')!
    const canPet = () => ['sit', 'lick', 'sleep', 'meow', 'purr', 'stretch', 'wake', 'ouch', 'hiss'].includes(s.mode)
    const startPurr = (dur: number) => {
      if (!canPet()) return
      if (s.grumpy > performance.now() || s.mode === 'hiss') {
        s.grumpy = 0
        setSay('..ok fine ♡', 1500)
      }
      if (s.mode !== 'purr') {
        const was = s.mode
        go('purr', dur)
        if (was !== 'hiss' && was !== 'ouch') setSay(pick(['prrr ♡', 'purrr~ ♡', 'prrrrr']), 1600)
        else if (was === 'ouch') setSay('better now ♡', 1500)
        purr(true)
      } else s.dur = s.t + dur
    }
    const hover = (e: PointerEvent) => {
      if (s.down || e.pointerType !== 'mouse') return
      const now = performance.now()
      const r = s.rub
      if (now - r.lastT > 400) {
        r.dist = 0
        r.lastX = e.clientX
      }
      r.dist += Math.min(40, Math.abs(e.clientX - r.lastX)) // side-to-side strokes
      r.lastX = e.clientX
      r.lastT = now
      if (r.dist > 170) startPurr(1.1)
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      s.down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }
      s.pressPurr = false
      window.clearTimeout(s.pressTimer)
      if (e.pointerType !== 'mouse')
        s.pressTimer = window.setTimeout(() => {
          if (s.down && s.mode !== 'held') {
            s.pressPurr = true
            startPurr(2.6)
          }
        }, 450)
      const r = ly.getBoundingClientRect()
      s.grab = { dx: e.clientX - r.left - s.x, dy: e.clientY - r.top - s.y }
      hit.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const d = s.down
      if (!d || d.id !== e.pointerId) return
      const r = ly.getBoundingClientRect()
      const px = e.clientX - r.left
      const py = e.clientY - r.top
      if (s.mode !== 'held') {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return
        window.clearTimeout(s.pressTimer)
        go('held')
        s.rot = 0
        s.trail = []
        // hold her by the scruff: the top middle of the sprite sits under the pointer
        s.grab = { dx: W / 2, dy: H * 0.12 }
        setSay('bring me down plz', 0, true)
      }
      const nx = px - s.grab.dx
      const ny = py - s.grab.dy
      s.vx = (nx - s.x) * 30
      s.x = Math.max(-W * 0.3, Math.min(size().w - W * 0.7, nx))
      s.y = Math.max(-H * 0.2, Math.min(floor(), ny))
      const now = performance.now()
      s.trail.push({ x: px, y: py, t: now })
      while (s.trail.length && now - s.trail[0].t > 90) s.trail.shift()
    }
    const up = (e: PointerEvent) => {
      const d = s.down
      if (!d || d.id !== e.pointerId) return
      s.down = null
      window.clearTimeout(s.pressTimer)
      if (hit.hasPointerCapture(e.pointerId)) hit.releasePointerCapture(e.pointerId)
      if (s.mode === 'held') {
        clearSay()
        // release velocity from the last ~90ms of movement
        const tr = s.trail
        let vx = 0
        let vy = 0
        if (tr.length >= 2 && performance.now() - tr[tr.length - 1].t < 60) {
          const a = tr[0]
          const b = tr[tr.length - 1]
          const span = Math.max(0.016, (b.t - a.t) / 1000)
          vx = (b.x - a.x) / span
          vy = (b.y - a.y) / span
        }
        const sp = Math.hypot(vx, vy)
        if (sp > 3200) {
          vx *= 3200 / sp
          vy *= 3200 / sp
        }
        s.x = Math.max(0, Math.min(size().w - W, s.x))
        s.perch = null
        if (sp <= THROW) {
          const feet = s.y + H - FOOT
          const spot = landing(feet, feet, 30)
          if (spot) {
            standOn(spot.el, spot.f)
            go('sit', rand(2.5, 4))
            s.blinkAt = rand(0.8, 2)
            return
          }
        }
        if (reduce) {
          s.y = floor()
          s.rot = 0
          if (sp > THROW) {
            go('ouch', 2.6)
            setSay('ouchie T^T', 2600)
            meow('sad')
          } else go('sit', 9999)
          return
        }
        s.vx = vx
        s.vy = vy
        if (sp > THROW) {
          s.spin = (vx >= 0 ? 1 : -1) * rand(540, 900)
          go('thrown')
        } else {
          s.vx *= 0.3
          s.vy = Math.min(s.vy, 0) * 0.3
          go('drop')
        }
        return
      }
      // a plain click (a long press was petting, not a click)
      if (!s.pressPurr && performance.now() - d.t < 600) pet()
    }
    const cancel = (e: PointerEvent) => {
      if (s.down?.id !== e.pointerId) return
      s.down = null
      if (s.mode === 'held') {
        clearSay()
        s.vx = s.vy = 0
        go('drop')
      }
    }
    const pet = () => {
      if (['held', 'thrown', 'drop', 'eat'].includes(s.mode)) return
      const now = performance.now()
      if (s.mode === 'hiss') return
      if (s.grumpy > now) {
        s.dir = -s.dir
        go('sit', 2.5)
        setSay(pick(SULKS), 1400)
        return
      }
      s.clicks = s.clicks.filter((t) => now - t < 3000)
      s.clicks.push(now)
      if (s.clicks.length >= 7) {
        s.clicks = []
        s.grumpy = now + 7000
        go('hiss', 1.8)
        setSay(pick(HISSES), 1800)
        hiss()
        return
      }
      const asleep = s.mode === 'sleep'
      if (asleep) s.dir = -1
      go('meow', 1.1)
      setSay(pick(asleep && isNight() ? NIGHT_MEOWS : MEOWS), 1700)
      meow()
    }
    const onTreat = () => dropTreat()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        pet()
      }
    }
    hit.addEventListener('pointerdown', down)
    hit.addEventListener('pointermove', hover)
    window.addEventListener('nonika:treat', onTreat)
    hit.addEventListener('pointermove', move)
    hit.addEventListener('pointerup', up)
    hit.addEventListener('pointercancel', cancel)
    hit.addEventListener('keydown', key)

    const onResize = () => {
      s.x = Math.max(0, Math.min(s.x, size().w - W))
      if (!s.perch && !['held', 'thrown', 'drop'].includes(s.mode)) s.y = floor()
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      hit.removeEventListener('pointerdown', down)
      hit.removeEventListener('pointermove', hover)
      window.removeEventListener('nonika:treat', onTreat)
      window.clearTimeout(s.pressTimer)
      purr(false)
      hit.removeEventListener('pointermove', move)
      hit.removeEventListener('pointerup', up)
      hit.removeEventListener('pointercancel', cancel)
      hit.removeEventListener('keydown', key)
    }
  }, [reduce, small, S, W, H])

  useEffect(() => () => window.clearTimeout(sayTimer.current), [])

  return (
    <div className="wcat-layer" ref={layer}>
      <div
        ref={treatEl}
        className="wcat-treat"
        hidden
        aria-hidden
        style={{ width: W, height: H, backgroundSize: `${N_FRAMES * W}px ${H}px`, backgroundPosition: `${-FRAME.fish * W}px 0` }}
      />
      <div ref={cat} className="wcat" style={{ width: W, height: H }} data-mode="sleep">
        <div className="wcat__shadow" aria-hidden />
        <div
          ref={sprite}
          className="wcat__sprite"
          style={{ width: W, height: H, backgroundSize: `${N_FRAMES * W}px ${H}px` }}
        />
        <span className="wcat__z" aria-hidden>
          <i>z</i>
          <i>z</i>
          <i>Z</i>
        </span>
        <button
          className="wcat__hit"
          aria-label="pink cat: click to pet her, drag to pick her up"
          title="pet me ♡ (or pick me up)"
        />
        {say && (
          <span className={`wcat__say ${say.sticky ? 'is-sticky' : ''}`} key={say.key} role="status">
            {say.text}
          </span>
        )}
      </div>
    </div>
  )
}
