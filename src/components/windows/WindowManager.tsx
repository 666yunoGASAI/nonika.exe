import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type WinId = 'ranks' | 'mains' | 'setup' | 'games' | 'links' | 'about'

type Ctx = {
  open: WinId[] // last = top-most
  isOpen: (id: WinId) => boolean
  openWin: (id: WinId) => void
  closeWin: (id: WinId) => void
  toggleWin: (id: WinId) => void
  focusWin: (id: WinId) => void
  zOf: (id: WinId) => number
}

const WinCtx = createContext<Ctx | null>(null)

export function WindowProvider({ initial, children }: { initial: WinId[]; children: ReactNode }) {
  const [open, setOpen] = useState<WinId[]>(initial)

  const focusWin = useCallback(
    (id: WinId) => setOpen((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id])),
    [],
  )
  const openWin = focusWin
  const closeWin = useCallback((id: WinId) => setOpen((o) => o.filter((x) => x !== id)), [])
  const toggleWin = useCallback(
    (id: WinId) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])),
    [],
  )

  const value = useMemo<Ctx>(
    () => ({
      open,
      isOpen: (id) => open.includes(id),
      openWin,
      closeWin,
      toggleWin,
      focusWin,
      zOf: (id) => 20 + open.indexOf(id),
    }),
    [open, openWin, closeWin, toggleWin, focusWin],
  )

  return <WinCtx.Provider value={value}>{children}</WinCtx.Provider>
}

export function useWindows() {
  const c = useContext(WinCtx)
  if (!c) throw new Error('useWindows must be inside WindowProvider')
  return c
}
