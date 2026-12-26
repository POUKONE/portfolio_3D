import type { PanelKey } from '../../App'

// Recruiter-first order: what was built, then where, then with what.
const TOUR: { key: Exclude<PanelKey, null>; label: string }[] = [
  { key: 'home', label: 'Accueil' },
  { key: 'projects', label: 'Projets' },
  { key: 'experience', label: 'Expérience' },
  { key: 'competences', label: 'Compétences' },
  { key: 'formation', label: 'Formation' },
  { key: 'languages', label: 'Langues' },
  { key: 'interests', label: 'Intérêts' },
  { key: 'contact', label: 'Contact' },
]

export function tourStep(current: PanelKey, step: 1 | -1) {
  const i = TOUR.findIndex((s) => s.key === current)
  if (i === -1) return TOUR[0].key
  return TOUR[(i + step + TOUR.length) % TOUR.length].key
}

export function TourNav({ active, onSelect }: { active: PanelKey; onSelect: (key: PanelKey) => void }) {
  return (
    <nav className="tour-nav" aria-label="Sections du portfolio">
      <button className="tour-arrow" onClick={() => onSelect(tourStep(active, -1))} aria-label="Section précédente">
        ‹
      </button>
      <div className="tour-list">
        {TOUR.map((s) => (
          <button
            key={s.key}
            className="tour-item"
            aria-current={active === s.key ? 'page' : undefined}
            // keeps the current section in view on narrow screens
            ref={active === s.key ? (el) => el?.scrollIntoView({ inline: 'center', block: 'nearest' }) : undefined}
            onClick={() => onSelect(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <button className="tour-next" onClick={() => onSelect(tourStep(active, 1))}>
        {active ? 'Suivant ›' : '▶ Visite guidée'}
      </button>
    </nav>
  )
}
