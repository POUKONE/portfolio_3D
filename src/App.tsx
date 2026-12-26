import { useEffect, useRef, useState } from 'react'
import './App.css'
import { Splash } from './components/Splash'
import { Scene } from './components/Scene'
import { Panel } from './components/overlay/Panel'
import { HomePanel } from './components/overlay/HomePanel'
import { ExperiencePanel } from './components/overlay/ExperiencePanel'
import { ProjectsPanel } from './components/overlay/ProjectsPanel'
import { FormationPanel } from './components/overlay/FormationPanel'
import { CompetencesPanel } from './components/overlay/CompetencesPanel'
import { InterestsPanel } from './components/overlay/InterestsPanel'
import { LanguagesPanel } from './components/overlay/LanguagesPanel'
import { ContactPanel } from './components/overlay/ContactPanel'
import { HelpPanel } from './components/overlay/HelpPanel'
import { Fireworks } from './components/overlay/Fireworks'
import { TourNav, tourStep } from './components/overlay/TourNav'
import { faviconUrl } from './favicon'
import { CV_FILE, CV_URL } from './cv'

export type PanelKey =
  | 'home'
  | 'projects'
  | 'formation'
  | 'experience'
  | 'competences'
  | 'interests'
  | 'languages'
  | 'contact'
  | 'help'
  | null

function App() {
  const [entered, setEntered] = useState(false)
  const [isNight, setIsNight] = useState(false)
  const [activePanel, setActivePanel] = useState<PanelKey>(null)
  const [fireworksKey, setFireworksKey] = useState(0)
  const [showFireworks, setShowFireworks] = useState(false)
  const fireworksTimeoutRef = useRef<number | null>(null)

  function celebrateGoal() {
    if (fireworksTimeoutRef.current) window.clearTimeout(fireworksTimeoutRef.current)
    setFireworksKey((k) => k + 1)
    setShowFireworks(true)
    fireworksTimeoutRef.current = window.setTimeout(() => setShowFireworks(false), 1500)
  }

  useEffect(() => {
    return () => {
      if (fireworksTimeoutRef.current) window.clearTimeout(fireworksTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (!entered) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setActivePanel(null)
      else if (e.key === 'ArrowRight') setActivePanel((p) => tourStep(p, 1))
      else if (e.key === 'ArrowLeft') setActivePanel((p) => tourStep(p, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [entered])

  if (!entered) {
    return (
      <Splash
        onEnter={(panel) => {
          setActivePanel(panel)
          setEntered(true)
        }}
      />
    )
  }

  return (
    <div className="experience">
      <div className="kickoff-wipe" />
      <div className="canvas-wrap">
        <Scene
          isNight={isNight}
          activePanel={activePanel}
          onOpenPanel={setActivePanel}
          onGoal={celebrateGoal}
        />
      </div>

      <div className="hud">
        <a className="hud-btn hud-cv" href={CV_URL} download={CV_FILE} title="Télécharger mon CV">
          CV ↓
        </a>
        <button
          className="hud-btn"
          title="Infos"
          onClick={() => setActivePanel('home')}
        >
          i
        </button>
        <button
          className={`hud-btn${isNight ? ' active' : ''}`}
          title="Basculer jour / nuit"
          onClick={() => setIsNight((n) => !n)}
        >
          <img className="hud-icon" src={faviconUrl(isNight ? 'moongiant.com' : 'sunrise-sunset.org')} alt="" width={20} height={20} />
        </button>
      </div>

      {activePanel && (
        <Panel key={activePanel} onClose={() => setActivePanel(null)}>
          {activePanel === 'home' && <HomePanel />}
          {activePanel === 'projects' && <ProjectsPanel />}
          {activePanel === 'formation' && <FormationPanel />}
          {activePanel === 'experience' && <ExperiencePanel />}
          {activePanel === 'competences' && <CompetencesPanel />}
          {activePanel === 'interests' && <InterestsPanel />}
          {activePanel === 'languages' && <LanguagesPanel />}
          {activePanel === 'contact' && <ContactPanel />}
          {activePanel === 'help' && <HelpPanel />}
        </Panel>
      )}

      <TourNav active={activePanel} onSelect={setActivePanel} />

      {showFireworks && <Fireworks key={fireworksKey} />}
    </div>
  )
}

export default App
