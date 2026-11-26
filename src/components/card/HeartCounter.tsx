import { useState } from 'react'
import { profile } from '../../content/profile'
import { store } from '../../hooks/useMedia'
import { Heart } from '../Icons'

/* One heart per visitor (remembered in this browser). Click again to take it back. */
export function HeartCounter() {
  const [liked, setLiked] = useState(() => store.get('nonika:heart') === '1')
  const [bursts, setBursts] = useState<number[]>([])

  const toggle = () => {
    const next = !liked
    setLiked(next)
    store.set('nonika:heart', next ? '1' : '0')
    if (next) {
      const id = Date.now()
      setBursts((b) => [...b, id])
      window.setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 900)
    }
  }

  return (
    <button className={`heartpill ${liked ? 'is-liked' : ''}`} onClick={toggle} aria-pressed={liked} aria-label={liked ? 'Take back your heart' : 'Give nonika a heart'}>
      <Heart size={16} filled />
      <span>{profile.hearts + (liked ? 1 : 0)}</span>
      {bursts.map((id) => (
        <span key={id} className="heartpill__burst" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ ['--a' as string]: `${i * 60}deg` }}>♡</i>
          ))}
        </span>
      ))}
    </button>
  )
}
