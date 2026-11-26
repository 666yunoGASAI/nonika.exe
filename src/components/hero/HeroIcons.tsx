import { DeskIcon, type Kind } from '../desktop/DeskIcons'
import { useWindows, type WinId } from '../windows/WindowManager'

/* Desktop shortcuts beside the profile card. Each one opens/closes a window. */
const items: { id: WinId | 'jine' | 'ranked'; label: string; kind: Kind; tone?: string }[] = [
  { id: 'ranks', label: 'ranks.exe', kind: 'chart' },
  { id: 'mains', label: 'mains.txt', kind: 'star' },
  { id: 'setup', label: 'setup/', kind: 'kbd' },
  { id: 'games', label: 'games.lnk', kind: 'pad' },
  { id: 'links', label: 'links', kind: 'link', tone: '#b9a6e8' },
  { id: 'about', label: 'about.txt', kind: 'note' },
  { id: 'jine', label: 'JINE', kind: 'chat' },
  { id: 'ranked', label: 'ranked.exe', kind: 'folder' },
]

export function HeroIcons({ onUse }: { onUse?: () => void }) {
  const { toggleWin, isOpen } = useWindows()
  return (
    <nav className="hicons" aria-label="Desktop shortcuts">
      {items.map((it) => {
        const isWin = it.id !== 'jine' && it.id !== 'ranked'
        const on = isWin && isOpen(it.id as WinId)
        const act = () => {
          onUse?.()
          if (it.id === 'jine') window.dispatchEvent(new CustomEvent('nonika:open', { detail: 'jine' }))
          else if (it.id === 'ranked') window.dispatchEvent(new CustomEvent('nonika:open', { detail: 'ranked' }))
          else toggleWin(it.id as WinId)
        }
        return (
          <button key={it.id} className={`hicon ${on ? 'is-on' : ''}`} onClick={act} aria-pressed={isWin ? on : undefined}>
            <DeskIcon kind={it.kind} tone={it.tone} />
            <span>{it.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
