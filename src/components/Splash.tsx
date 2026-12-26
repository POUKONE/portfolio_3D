import { useEffect, useState, type CSSProperties } from 'react'
import './Splash.css'
import { BallIcon, Runner } from './Runner'
import { useChase } from './useChase'

const ROLES = ['Data & IA', 'Machine Learning', 'Data Engineering', 'Développement full-stack']

function useRotatingRole() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % ROLES.length), 2400)
    return () => clearInterval(id)
  }, [])
  return ROLES[index]
}

// Each letter drops in with a squash-and-stretch bounce, then hops in a wave.
function Word({ text, offset }: { text: string; offset: number }) {
  return (
    <span className="word" aria-hidden="true">
      {[...text].map((letter, i) => (
        <span className="letter" key={i} style={{ '--i': offset + i } as CSSProperties}>
          <span>{letter}</span>
        </span>
      ))}
    </span>
  )
}

export function Splash({ onEnter }: { onEnter: (muted: boolean) => void }) {
  const [muted, setMuted] = useState(true)
  const role = useRotatingRole()
  const { stageRef, ballRef, runnerRef } = useChase()

  return (
    <div className="splash">
      <div className="splash-crowd" />
      <div className="splash-beam left" />
      <div className="splash-beam right" />
      <div className="splash-pitch" />

      <div className="splash-content">
        <p className="splash-badge">Soirée de match · Portfolio</p>
        <h1 aria-label="Ibrahima Poukone">
          <Word text="Ibrahima" offset={0} />
          <Word text="Poukone" offset={8} />
        </h1>
        <p className="splash-role">
          <span key={role}>{role}</span>
        </p>
        <button className="kickoff-btn" onClick={() => onEnter(muted)}>
          Coup d'envoi ▸
        </button>
        <label className="mute-row">
          <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />
          Couper le son
        </label>
      </div>

      <div className="splash-stage" ref={stageRef}>
        <div className="runner" ref={runnerRef}>
          <Runner />
        </div>
        <button className="chase-ball" ref={ballRef} aria-label="Frapper le ballon" tabIndex={-1}>
          <BallIcon />
        </button>
      </div>
    </div>
  )
}
