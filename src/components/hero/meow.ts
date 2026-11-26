/* A tiny meow, made in the browser with Web Audio (no sound file needed).
 *
 * Want a real recording instead? Drop an audio file at public/sounds/meow.mp3
 * and it is used automatically. */

let ctx: AudioContext | null = null
let sample: AudioBuffer | null | undefined // undefined = not looked for yet

async function loadSample(ac: AudioContext) {
  sample = null
  try {
    const r = await fetch('/sounds/meow.mp3')
    const type = r.headers.get('content-type') || ''
    if (r.ok && type.startsWith('audio')) sample = await ac.decodeAudioData(await r.arrayBuffer())
  } catch {
    sample = null
  }
}

export async function meow(kind: 'happy' | 'sad' = 'happy') {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    const ac = ctx
    if (ac.state === 'suspended') await ac.resume()
    if (sample === undefined) await loadSample(ac)

    const out = ac.createGain()
    out.gain.value = 0.22
    out.connect(ac.destination)

    if (sample) {
      const src = ac.createBufferSource()
      src.buffer = sample
      src.playbackRate.value = kind === 'sad' ? 0.82 : 0.95 + Math.random() * 0.15
      src.connect(out)
      src.start()
      return
    }

    // synth: a buzzy voice through two moving formants, "m-i-a-o-w"
    const t = ac.currentTime + 0.01
    const len = kind === 'sad' ? 0.62 : 0.46 + Math.random() * 0.08
    const p = kind === 'sad' ? 0.78 : 0.92 + Math.random() * 0.22

    const osc = ac.createOscillator()
    osc.type = 'sawtooth'
    const f = osc.frequency
    if (kind === 'sad') {
      f.setValueAtTime(620 * p, t)
      f.linearRampToValueAtTime(700 * p, t + 0.1)
      f.exponentialRampToValueAtTime(380 * p, t + len)
    } else {
      f.setValueAtTime(520 * p, t)
      f.linearRampToValueAtTime(820 * p, t + len * 0.3)
      f.exponentialRampToValueAtTime(440 * p, t + len)
    }
    // a little wobble
    const lfo = ac.createOscillator()
    const lfoAmt = ac.createGain()
    lfo.frequency.value = kind === 'sad' ? 7 : 5.5
    lfoAmt.gain.value = 14
    lfo.connect(lfoAmt).connect(f)

    const env = ac.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(1, t + 0.05)
    env.gain.setValueAtTime(1, t + len * 0.55)
    env.gain.exponentialRampToValueAtTime(0.0001, t + len)

    const mix = ac.createGain()
    mix.gain.value = 0.9
    const formant = (pts: [number, number][], q: number, g: number) => {
      const bp = ac.createBiquadFilter()
      bp.type = 'bandpass'
      bp.Q.value = q
      bp.frequency.setValueAtTime(pts[0][1], t)
      for (const [at, hz] of pts.slice(1)) bp.frequency.linearRampToValueAtTime(hz, t + len * at)
      const gg = ac.createGain()
      gg.gain.value = g
      env.connect(bp).connect(gg).connect(mix)
    }
    formant([[0, 380], [0.3, 900], [0.75, 650], [1, 380]], 5, 1.4) // F1
    formant([[0, 2100], [0.3, 1500], [0.75, 1000], [1, 800]], 7, 0.9) // F2

    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3800
    osc.connect(env)
    mix.connect(lp).connect(out)

    osc.start(t)
    lfo.start(t)
    osc.stop(t + len + 0.05)
    lfo.stop(t + len + 0.05)
  } catch {
    /* sound is a bonus; never let it break the cat */
  }
}

/* ── purring (a soft looping rumble) and hissing ── */
let purrNodes: { src: AudioBufferSourceNode; gain: GainNode } | null = null

function noiseBuffer(ac: AudioContext, seconds: number) {
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

async function ready() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx ??= new AC()
  if (ctx.state === 'suspended') await ctx.resume()
  return ctx
}

export async function purr(on: boolean) {
  try {
    if (!on) {
      if (purrNodes && ctx) {
        const { src, gain } = purrNodes
        purrNodes = null
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
        src.stop(ctx.currentTime + 0.6)
      }
      return
    }
    if (purrNodes) return
    const ac = await ready()
    if (!ac || purrNodes) return
    const src = ac.createBufferSource()
    src.buffer = noiseBuffer(ac, 2)
    src.loop = true
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 170
    lp.Q.value = 4
    // the "rr" in prrr: fast amplitude flutter
    const flutter = ac.createGain()
    flutter.gain.value = 0.5
    const lfo = ac.createOscillator()
    lfo.frequency.value = 24
    const lfoAmt = ac.createGain()
    lfoAmt.gain.value = 0.5
    lfo.connect(lfoAmt).connect(flutter.gain)
    const gain = ac.createGain()
    gain.gain.value = 0
    gain.gain.setTargetAtTime(0.9, ac.currentTime, 0.15)
    src.connect(lp).connect(flutter).connect(gain).connect(ac.destination)
    src.start()
    lfo.start()
    src.addEventListener('ended', () => lfo.stop())
    purrNodes = { src, gain }
  } catch {
    /* ignore */
  }
}

export async function hiss() {
  try {
    const ac = await ready()
    if (!ac) return
    const t = ac.currentTime + 0.01
    const src = ac.createBufferSource()
    src.buffer = noiseBuffer(ac, 0.7)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2400
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    src.connect(hp).connect(g).connect(ac.destination)
    src.start(t)
  } catch {
    /* ignore */
  }
}
