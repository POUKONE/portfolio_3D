import { Suspense, useMemo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { Pitch, PITCH_LENGTH, PITCH_WIDTH } from './scene/Pitch'
import { Goal } from './scene/Goal'
import { Football, BALL_RADIUS, DEFAULT_ROLL_SPEED } from './scene/Football'
import { Stadium, STADIUM_HALF_LENGTH, STADIUM_HALF_WIDTH } from './scene/Stadium'
import { Scoreboard } from './scene/Scoreboard'
import { AdBoards } from './scene/AdBoards'
import { COACH_LOOK, LOOKS, REFEREE_LOOK, TEAM_KIT } from './scene/kit'
import { Lighting } from './scene/Lighting'
import { Figure } from './scene/Figure'
import { TrophyCase } from './scene/TrophyCase'
import { CameraRig } from './scene/CameraRig'
import { SectionShowcase, isThemedShowcaseKey } from './scene/SectionShowcase'
import type { PanelKey } from '../App'

const TROPHY_RING_RADIUS = STADIUM_HALF_WIDTH + 24
const TROPHY_ANGLES_DEG = [20, 70, 110, 160, 200, 250, 290, 340]

// 3-1-2 formation, entirely inside the lower half of the pitch (z > 0, closest to the default camera).
// Each player IS a section of the portfolio: back three -> Formation/Experience/Compétences,
// midfielder -> Intérêts & Loisirs, forwards -> Projets/Langues. Contact lives on the far goal.
const FORMATION_3_1_2: {
  position: [number, number, number]
  number: number
  panel: PanelKey
  label: string
}[] = [
  { position: [-9, 0, 12], number: 4, panel: 'formation', label: 'Formation' },
  { position: [0, 0, 12], number: 5, panel: 'experience', label: 'Expérience' },
  { position: [9, 0, 12], number: 2, panel: 'competences', label: 'Compétences' },
  { position: [0, 0, 7], number: 8, panel: 'interests', label: 'Intérêts' },
  { position: [-6.5, 0, 2], number: 10, panel: 'projects', label: 'Projets' },
  { position: [6.5, 0, 2], number: 9, panel: 'languages', label: 'Langues' },
]

// Coach: inside the stadium bowl, on the touchline (not on the pitch itself)
const COACH_POSITION: [number, number, number] = [-(PITCH_WIDTH / 2 + 2), 0, 6]
const REFEREE_POSITION: [number, number, number] = [1.8, 0, 1.2]

const FAR_GOAL_POSITION: [number, number, number] = [0, 0, -PITCH_LENGTH / 2]
const SHOT_SPEED = 32 // units per second — a struck shot on goal, faster than the normal roll

const DEFAULT_CAMERA_POSITION: [number, number, number] = [0, 14, 26]
const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 1, 0]
const DEFAULT_DISTANCE_RANGE: [number, number] = [12, 65]
const FOCUS_DISTANCE_RANGE: [number, number] = [2, 20]

const OVERVIEW_PORTRAIT_POSITION: [number, number, number] = [0, 26, 46]

// The HTML panel is a right-side drawer (a bottom sheet in portrait), so the
// camera aims beside or below the subject to keep it in the uncovered part.
function focusFromAnchor([x, y, z]: [number, number, number], portrait: boolean, isGoal: boolean) {
  // the goal is 6 units wide, a player less than 1: stand further back for it
  if (isGoal) {
    const position: [number, number, number] = portrait ? [x, y + 7, z + 17] : [x, y + 4.5, z + 11]
    const target: [number, number, number] = portrait ? [x, y - 2, z] : [x + 2.6, y + 1, z]
    return { position, target }
  }
  return portrait
    ? { position: [x, y + 4.5, z + 9] as [number, number, number], target: [x, y - 2.6, z] as [number, number, number] }
    : { position: [x, y + 2.6, z + 4.4] as [number, number, number], target: [x + 1.7, y + 1.2, z] as [number, number, number] }
}

// Where the camera goes for each section; 'home' has none and keeps the overview.
const ANCHORS: Partial<Record<NonNullable<PanelKey>, [number, number, number]>> = {
  ...Object.fromEntries(FORMATION_3_1_2.map((p) => [p.panel, p.position])),
  contact: FAR_GOAL_POSITION,
  help: REFEREE_POSITION,
}

const SCREEN_TITLES: Record<NonNullable<PanelKey>, string> = {
  home: 'Présentation',
  projects: 'Projets',
  experience: 'Expérience',
  competences: 'Compétences',
  formation: 'Formation',
  languages: 'Langues',
  interests: 'Intérêts',
  contact: 'But !',
  help: 'Arbitre',
}

export function Scene({
  isNight,
  activePanel,
  onOpenPanel,
  onGoal,
}: {
  isNight: boolean
  activePanel: PanelKey
  onOpenPanel: (panel: PanelKey) => void
  onGoal: () => void
}) {
  // read once per render: rotating the phone applies on the next section change
  const portrait = window.innerWidth < window.innerHeight
  const anchor = activePanel ? (ANCHORS[activePanel] ?? null) : null
  const cameraFocus = useMemo(() => (anchor ? focusFromAnchor(anchor, portrait, activePanel === 'contact') : null), [anchor, portrait, activePanel])
  const ballTarget = useMemo<[number, number, number]>(() => {
    if (!anchor || activePanel === 'help') return [0, BALL_RADIUS, 0]
    return activePanel === 'contact' ? [anchor[0], BALL_RADIUS, anchor[2] + 1.4] : [anchor[0] + 1, BALL_RADIUS, anchor[2] + 0.3]
  }, [anchor, activePanel])
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const overview = portrait ? OVERVIEW_PORTRAIT_POSITION : DEFAULT_CAMERA_POSITION

  return (
    // starts high above the stadium, then CameraRig flies down to the overview
    <Canvas flat shadows camera={{ position: [28, 38, 52], fov: portrait ? 71 : 50 }}>
      <Suspense fallback={null}>
        <Lighting isNight={isNight} />
        <Pitch />
        <Stadium isNight={isNight} />

        <Goal
          position={FAR_GOAL_POSITION}
          onClick={() => onOpenPanel('contact')}
          hoverLabel="Contact"
          showLabel={!activePanel}
        />
        <Goal position={[0, 0, PITCH_LENGTH / 2]} rotation={[0, Math.PI, 0]} />
        <Football
          target={ballTarget}
          speed={activePanel === 'contact' ? SHOT_SPEED : DEFAULT_ROLL_SPEED}
          onArrived={() => activePanel === 'contact' && onGoal()}
        />

        <AdBoards />
        <Scoreboard
          position={[0, 8.4, -(STADIUM_HALF_LENGTH + 10)]}
          standHeight={8.4}
          title={activePanel ? SCREEN_TITLES[activePanel] : 'Bienvenue'}
        />

        {FORMATION_3_1_2.map((p, i) => (
          <Figure
            key={i}
            position={p.position}
            name={p.label}
            active={activePanel === p.panel}
            number={p.number}
            look={LOOKS[p.number]}
            holdsBall
            onClick={() => onOpenPanel(p.panel)}
            hoverLabel={p.label}
            showLabel={!activePanel}
            {...TEAM_KIT}
          />
        ))}

        <Figure
          position={REFEREE_POSITION}
          look={REFEREE_LOOK}
          active={activePanel === 'help'}
          jerseyColor="#f2b83b"
          shortsColor="#1c1c1e"
          sockColor="#1c1c1e"
          shoeColor="#1c1c1e"
          whistleColor="#e11d1d"
          onClick={() => onOpenPanel('help')}
          hoverLabel="Aide"
        />

        {/* Coach, inside the stadium on the touchline (not on the pitch), black tuxedo + sunglasses */}
        <Figure
          position={COACH_POSITION}
          look={COACH_LOOK}
          rotationY={Math.PI / 2}
          trousers
          jerseyColor="#111111"
          shortsColor="#111111"
          sockColor="#111111"
          shoeColor="#1c1c1e"
          sunglasses
        />

        {TROPHY_ANGLES_DEG.map((deg) => {
          const rad = (deg * Math.PI) / 180
          const x = TROPHY_RING_RADIUS * Math.sin(rad)
          const z = TROPHY_RING_RADIUS * Math.cos(rad)
          return (
            <group key={deg} position={[x, 0, z]}>
              <TrophyCase position={[0, 0, 0]} rotationY={rad + Math.PI} />
              <mesh position={[0, -0.5, 0]}>
                <boxGeometry args={[5, 1, 5]} />
                <meshStandardMaterial color="#faf6ea" roughness={1} />
              </mesh>
            </group>
          )
        })}

        {activePanel && anchor && isThemedShowcaseKey(activePanel) && (
          <SectionShowcase theme={activePanel} position={[anchor[0] + (portrait ? 0 : 2), anchor[1] + (portrait ? 3.4 : 2), anchor[2] - 1.8]} />
        )}
      </Suspense>
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={12}
        maxDistance={65}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 1, 0]}
      />
      <CameraRig
        controlsRef={controlsRef}
        focus={cameraFocus}
        defaultPosition={overview}
        defaultTarget={DEFAULT_CAMERA_TARGET}
        defaultDistanceRange={DEFAULT_DISTANCE_RANGE}
        focusDistanceRange={FOCUS_DISTANCE_RANGE}
      />
    </Canvas>
  )
}
