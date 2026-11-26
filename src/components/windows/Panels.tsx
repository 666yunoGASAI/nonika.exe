import { useState } from 'react'
import { games, gear, links, mains, peaks, profile, ranks } from '../../content/profile'
import { gearIcon, linkIcon, Star } from '../Icons'
import { useWindows } from './WindowManager'
import './panels.css'

export function RanksPanel() {
  const { closeWin } = useWindows()
  return (
    <div className="p-ranks">
      <ul className="rank-list">
        {ranks.map((r) => (
          <li key={r.game} className={`rank rank--${r.tone}`}>
            <span className="rank__game">{r.game}</span>
            <span className="rank__tier">{r.rank}</span>
          </li>
        ))}
      </ul>
      <p className="p-note">peak LP · Solo/Duo</p>
      <ul className="peak-mini">
        {peaks.map((p) => (
          <li key={p.server}>
            <b>{p.server}</b>
            <span>{p.lp} LP</span>
            <i>{p.tier}</i>
          </li>
        ))}
      </ul>
      <button
        className="p-cta"
        onClick={() => {
          if (window.innerWidth < 1080) closeWin('ranks')
          window.dispatchEvent(new CustomEvent('nonika:open', { detail: 'ranked' }))
        }}
      >
        see the receipts ♡
      </button>
    </div>
  )
}

export function MainsPanel() {
  const [tab, setTab] = useState(0)
  const m = mains[tab]
  return (
    <div className="p-mains">
      <div className="tabs" role="tablist" aria-label="Game">
        {mains.map((g, i) => (
          <button key={g.game} role="tab" aria-selected={i === tab} className={`tab ${i === tab ? 'is-on' : ''}`} onClick={() => setTab(i)}>
            {g.game === 'League of Legends' ? 'LoL' : g.game === 'VALORANT' ? 'VAL' : g.game === 'Overwatch' ? 'OW' : g.game}
          </button>
        ))}
      </div>
      <div className="tier" role="tabpanel" aria-label={`${m.game} tier list`}>
        <span className="tier__s">S</span>
        <ul className="tier__picks">
          {m.picks.map((p, i) => (
            <li key={p} style={{ animationDelay: `${i * 50}ms` }}>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <p className="p-note">everything here is S tier. no notes.</p>
    </div>
  )
}

export function SetupPanel() {
  return (
    <div className="p-setup">
      <div className="explorer-path">C:\nonika\setup\</div>
      <ul className="files">
        {gear.map((g) => (
          <li key={g.name} className="file">
            <span className="file__icon">{gearIcon(g.type, 20)}</span>
            <span className="file__name">{g.name}</span>
            <span className="file__type">{g.type}</span>
          </li>
        ))}
      </ul>
      <p className="p-note">{gear.length} items · 3 keyboards is a normal amount</p>
    </div>
  )
}

export function GamesPanel() {
  return (
    <div className="p-games">
      <ul className="game-grid">
        {games.map((g) => (
          <li key={g.name} className="game" style={{ ['--h' as string]: g.hue }}>
            <span className="game__cover" aria-hidden>
              {g.tag}
            </span>
            <span className="game__name">{g.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LinksPanel() {
  return (
    <ul className="p-links">
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target={l.kind === 'mail' ? undefined : '_blank'} rel="noreferrer">
            <span className="p-links__icon">{linkIcon(l.kind, 18)}</span>
            <span>{l.label}</span>
            <span aria-hidden className="p-links__go">
              ↗
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function AboutPanel() {
  const [en, setEn] = useState(false)
  return (
    <div className="p-about">
      <p className="about__name">
        nonika <Star size={14} />
      </p>
      <blockquote lang={en ? 'en' : 'ja'} className="about__quote">
        {en ? 'My pain is constant and sharp, and I do not hope for a better world for anyone.' : profile.bioJp}
      </blockquote>
      <button className="chip" onClick={() => setEn((v) => !v)} aria-pressed={en}>
        {en ? '日本語' : 'translate ↻'}
      </button>
      <dl className="about__facts">
        <dt>status</dt>
        <dd>{profile.status.text}</dd>
        <dt>location</dt>
        <dd>in the sea</dd>
        <dt>role</dt>
        <dd>{profile.about.join(' · ')}</dd>
      </dl>
    </div>
  )
}
