import { useState, type CSSProperties } from 'react'
import './Splash.css'
import { Diorama } from './splash/Diorama'
import { Letters } from './Title'
import type { PanelKey } from '../App'

const COLUMNS: { panel: PanelKey; title: string; text: string }[] = [
  { panel: 'projects', title: 'Projets', text: '8 réalisations → machine learning et full-stack' },
  { panel: 'experience', title: 'Expérience', text: '4 stages → data et développement' },
  { panel: 'competences', title: 'Compétences', text: 'Python, SQL → IA et cybersécurité' },
]

// Each letter drops in with a squash-and-stretch bounce.
function Word({ text, offset }: { text: string; offset: number }) {
  return (
    <span className="word" aria-hidden="true">
      {[...text].map((letter, i) => (
        <span className="letter" key={i} style={{ '--i': offset + i } as CSSProperties}>
          <span className="jump" style={{ '--j': offset + i } as CSSProperties}>
            {letter}
          </span>
        </span>
      ))}
    </span>
  )
}

export function Splash({ onEnter }: { onEnter: (muted: boolean, panel: PanelKey) => void }) {
  const [muted, setMuted] = useState(true)

  function enter(panel: PanelKey) {
    document.body.style.cursor = ''
    onEnter(muted, panel)
  }

  return (
    <div className="splash">
      <header className="splash-top">
        <span className="splash-mark jumpy" aria-label="IbraPkn FC">
          <Letters text="IbraPkn FC" />
        </span>
        <button className="splash-link" onClick={() => enter(null)}>
          Entrer sur le terrain
        </button>
      </header>

      <main className="splash-main">
        <div className="splash-copy">
          <h1 className="jumpy" aria-label="Ibrahima Poukone">
            <Word text="Ibrahima" offset={0} />
            <Word text="Poukone." offset={8} />
          </h1>
          <p className="splash-lead">
            Des données au terrain : 3 ans d'expérience en data et développement backend, et des projets que vous pouvez
            tester en ligne.
          </p>
          <div className="splash-actions">
            <button className="kickoff-btn" onClick={() => enter(null)}>
              Coup d'envoi
            </button>
            <label className="mute-row">
              <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />
              Couper le son
            </label>
          </div>
        </div>
        <Diorama onPick={enter} />
      </main>

      <nav className="splash-columns">
        {COLUMNS.map((column) => (
          <button key={column.title} className="jumpy" aria-label={column.title} onClick={() => enter(column.panel)}>
            <strong>
              <Letters text={column.title} />
            </strong>
            <span>{column.text}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
