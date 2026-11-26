import { useEffect, useRef, useState } from 'react'
import { music } from '../../content/profile'
import { Pause, Play, Wave } from '../Icons'

const fmt = (s: number) => (Number.isFinite(s) ? `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '--:--')

/* Plays /public/audio/... when music.src is set; otherwise links to SoundCloud. */
export function MusicWidget({ autoStart }: { autoStart: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [d, setD] = useState(NaN)

  useEffect(() => {
    if (autoStart && music.src && audio.current) {
      audio.current.volume = 0.45
      audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    }
  }, [autoStart])

  const toggle = () => {
    const a = audio.current
    if (!music.src || !a) {
      window.open(music.fallbackUrl, '_blank', 'noopener')
      return
    }
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {})
    else {
      a.pause()
      setPlaying(false)
    }
  }

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audio.current) audio.current.currentTime = Number(e.target.value)
  }

  return (
    <section className="music" aria-label="Now playing">
      <header className="music__head">
        <span>{music.src ? 'now playing' : 'on repeat'}</span>
        <Wave size={14} />
      </header>
      <div className="music__row">
        <div className={`music__art ${playing ? 'is-playing' : ''} ${music.art ? 'has-art' : ''}`} aria-hidden>
          {music.art && <img src={music.art} alt="" />}
          <span className="music__eq">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="music__meta">
          <strong>{music.title}</strong>
          <span>{music.artist}</span>
          {music.src ? (
            <div className="music__progress">
              <span>{fmt(t)}</span>
              <input
                type="range"
                min={0}
                max={Number.isFinite(d) ? d : 0}
                step={0.1}
                value={t}
                onChange={seek}
                aria-label="Seek"
                style={{ ['--p' as string]: `${Number.isFinite(d) && d ? (t / d) * 100 : 0}%` }}
              />
              <span>{fmt(d)}</span>
            </div>
          ) : (
            <a className="music__out" href={music.fallbackUrl} target="_blank" rel="noreferrer">
              listen on soundcloud ↗
            </a>
          )}
        </div>
        <button className="music__play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>
      {music.src && (
        <audio
          ref={audio}
          src={music.src}
          preload="metadata"
          loop
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
      )}
    </section>
  )
}
