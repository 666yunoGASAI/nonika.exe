/* Small hand-drawn style icons (original, no brand logos). */
type P = { size?: number }
const s = (size = 18) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true })

export const Mouse = ({ size }: P) => (
  <svg {...s(size)}><rect x="6" y="3" width="12" height="18" rx="6" /><path d="M12 3v6M6 10h12" /></svg>
)
export const Keyboard = ({ size }: P) => (
  <svg {...s(size)}><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10" /></svg>
)
export const Iem = ({ size }: P) => (
  <svg {...s(size)}><path d="M7 4a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4H6a3 3 0 0 1-3-3V8a4 4 0 0 1 4-4Z" /><path d="M9 14c0 3 2 6 6 6s5-2 6-4" /></svg>
)
export const Buds = ({ size }: P) => (
  <svg {...s(size)}><circle cx="7.5" cy="8" r="3.5" /><path d="M7.5 11.5V19" /><circle cx="16.5" cy="8" r="3.5" /><path d="M16.5 11.5V19" /></svg>
)
export const Heart = ({ size, filled }: P & { filled?: boolean }) => (
  <svg {...s(size)} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z" /></svg>
)
export const Note = ({ size }: P) => (
  <svg {...s(size)}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>
)
export const Play = ({ size }: P) => (
  <svg {...s(size)} fill="currentColor"><path d="M8 5v14l11-7Z" /></svg>
)
export const Pause = ({ size }: P) => (
  <svg {...s(size)} fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
)
export const Link = ({ size }: P) => (
  <svg {...s(size)}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
)
export const Mail = ({ size }: P) => (
  <svg {...s(size)}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>
)
export const Wave = ({ size }: P) => (
  <svg {...s(size)}><path d="M3 12v0M6.5 9v6M10 6v12M13.5 8v8M17 10v4M20.5 11.5v1" /></svg>
)
export const Stream = ({ size }: P) => (
  <svg {...s(size)}><path d="M5 4h15v10l-4 4h-4l-3 3v-3H5Z" /><path d="M11 8v4M15 8v4" /></svg>
)
export const Star = ({ size }: P) => (
  <svg {...s(size)} fill="currentColor" stroke="none"><path d="M12 2l2.2 6.8H21l-5.5 4 2.1 6.7L12 15.4l-5.6 4.1 2.1-6.7L3 8.8h6.8Z" /></svg>
)
export const Sparkle = ({ size }: P) => (
  <svg {...s(size)} fill="currentColor" stroke="none"><path d="M12 1c.6 5.6 4.4 9.4 10 10-5.6.6-9.4 4.4-10 10-.6-5.6-4.4-9.4-10-10C7.6 10.4 11.4 6.6 12 1Z" /></svg>
)
export const Arrow = ({ size, dir = 'right' }: P & { dir?: 'left' | 'right' }) => (
  <svg {...s(size)} style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

export const gearIcon = (type: string, size = 18) =>
  type === 'mouse' ? <Mouse size={size} /> : type === 'keyboard' ? <Keyboard size={size} /> : type === 'true wireless' ? <Buds size={size} /> : <Iem size={size} />

export const linkIcon = (kind: string, size = 16) =>
  kind === 'mail' ? <Mail size={size} /> : kind === 'soundcloud' ? <Wave size={size} /> : kind === 'twitch' ? <Stream size={size} /> : <Link size={size} />
