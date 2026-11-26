import { useState } from 'react'
import { games, profile, ranks } from '../../content/profile'
import { useWindows } from '../windows/WindowManager'
import { Crest } from './Crest'
import { Collage } from './Collage'
import { Avatar } from './Avatar'
import { HeartCounter } from './HeartCounter'
import { MusicWidget } from './MusicWidget'
import './card.css'

const badgeTone: Record<string, string> = {
  challenger: 'linear-gradient(135deg,#fff3c4,#d7b46a 45%,#8ad3f5)',
  diamond: 'linear-gradient(135deg,#e7f1ff,#9db8f2 50%,#c9a8f0)',
  trash: 'linear-gradient(135deg,#eee,#b7b2a6)',
  nso: 'linear-gradient(135deg,#ffe0f3,#f29bd0 50%,#a98ae6)',
}

export function ProfileCard({ entered, onToast }: { entered: boolean; onToast: (t: string) => void }) {
  const { toggleWin, isOpen } = useWindows()
  const [shake, setShake] = useState(false)

  const edit = () => {
    setShake(true)
    onToast('nice try ♡ only nonika can edit this profile')
    window.setTimeout(() => setShake(false), 500)
  }

  const shown = games.slice(0, 3)

  return (
    <div className={`card-wrap ${shake ? 'is-shake' : ''}`}>
      <Crest />
      <div className="lace lace--l" aria-hidden />
      <div className="lace lace--r" aria-hidden />

      <article className="card" aria-label="nonika's profile">
        <Collage />

        <div className="card__top">
          <Avatar />
          <p className="bubble">
            <span aria-hidden>{profile.status.emoji}</span> {profile.status.text}
          </p>
        </div>

        <div className="card__body">
          <h1 className="name">{profile.displayName}</h1>
          <div className="meta">
            <span>{profile.handle}</span>
            <span aria-hidden>•</span>
            <span>{profile.tagline}</span>
            <HeartCounter />
          </div>

          <ul className="badges" aria-label="Ranks">
            {ranks.map((r) => (
              <li key={r.game} className="badge" style={{ background: badgeTone[r.tone] }} tabIndex={0}>
                <span className="badge__txt">{r.short}</span>
                <span className="badge__tip" role="tooltip">
                  {r.game}: {r.rank}
                </span>
              </li>
            ))}
            <li className="badge badge--shell" tabIndex={0}>
              <span className="badge__txt">🐚</span>
              <span className="badge__tip" role="tooltip">
                currently: in the sea
              </span>
            </li>
          </ul>

          <div className="links">
            {profile.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {profile.bioLink && (
              <a href={profile.bioLink.url} target="_blank" rel="noreferrer">
                {profile.bioLink.label}
              </a>
            )}
          </div>

          <button className="panel gamerow" onClick={() => toggleWin('games')} aria-expanded={isOpen('games')}>
            <span className="panel__label">Game Collection</span>
            <span className="gamerow__stack" aria-hidden>
              {shown.map((g) => (
                <span key={g.name} className="gtile" style={{ ['--h' as string]: g.hue }}>
                  {g.tag}
                </span>
              ))}
              {games.length > shown.length && <span className="gtile gtile--more">+{games.length - shown.length}</span>}
            </span>
          </button>

          <MusicWidget autoStart={entered} />

          <button className="btn btn--edit" onClick={edit}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25Zm17.7-10.2a1 1 0 0 0 0-1.42l-2.33-2.33a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
            </svg>
            Edit Profile
          </button>
        </div>
      </article>
      <div className="lace lace--b" aria-hidden />
    </div>
  )
}
