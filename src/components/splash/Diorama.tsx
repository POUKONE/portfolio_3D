import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Figure, type Gait } from '../scene/Figure'
import { LOOKS, TEAM_KIT } from '../scene/kit'
import { createBallTexture } from '../scene/ballTexture'
import type { PanelKey } from '../../App'

const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const BLUE = '#2349ff'
const NAVY = '#0d1440'
const CREAM = '#faf6ea'
const SAND = '#ece5d0'
const RED = '#c4270c'
const GOLD = '#f2b83b'
const TAN = '#c9a36a'

type Vec = [number, number, number]

function Box({ at, size, color, rotation }: { at: Vec; size: Vec; color: string; rotation?: Vec }) {
  return (
    <mesh position={at} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  )
}

function Cylinder({ at, r, height, color, rotation }: { at: Vec; r: number; height: number; color: string; rotation?: Vec }) {
  return (
    <mesh position={at} rotation={rotation} castShadow>
      <cylinderGeometry args={[r, r, height, 24]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

// A floating platform that bobs, lifts under the pointer and opens a section when clicked.
function Island({
  at,
  size,
  label,
  labelAt,
  onSelect,
  children,
}: {
  at: Vec
  size: [number, number]
  label: string
  labelAt: Vec
  onSelect: () => void
  children: ReactNode
}) {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state, delta) => {
    const bob = STILL ? 0 : Math.sin(state.clock.elapsedTime * 0.9 + at[0]) * 0.12
    const y = at[1] + bob + (hovered ? 0.35 : 0)
    group.current!.position.y = THREE.MathUtils.damp(group.current!.position.y, y, 8, delta)
  })

  return (
    <group
      ref={group}
      position={[at[0], at[1] - 6, at[2]]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
    >
      <Box at={[0, -0.16, 0]} size={[size[0], 0.32, size[1]]} color={CREAM} />
      <Box at={[0, -0.46, 0]} size={[size[0], 0.28, size[1]]} color={SAND} />
      {children}
      <Html position={labelAt} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div className="hotspot-label">{label}</div>
      </Html>
    </group>
  )
}

// A player dribbling round the mini pitch after a bouncing ball.
function Match() {
  const ball = useRef<THREE.Group>(null)
  const runner = useRef<THREE.Group>(null)
  const gait = useRef<Gait>({ run: STILL ? 0 : 1, cycle: 0, kick: 0 })
  const lob = useRef({ y: 0, speed: 0 })
  const texture = useMemo(createBallTexture, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.033)
    const t = STILL ? 0.6 : state.clock.elapsedTime
    const onEllipse = (angle: number) => new THREE.Vector3(2.1 * Math.cos(angle), 0, 1.15 * Math.sin(angle))
    const angle = t * 0.85

    lob.current.speed -= 14 * dt
    lob.current.y = Math.max(0, lob.current.y + lob.current.speed * dt)
    const b = onEllipse(angle)
    ball.current!.position.set(b.x, 0.22 + (STILL ? 0 : Math.abs(Math.sin(t * 4.2)) * 0.45) + lob.current.y, b.z)
    ball.current!.rotation.set(t * 5, -angle, 0)

    const p = onEllipse(angle - 0.55)
    const ahead = onEllipse(angle - 0.45)
    runner.current!.position.copy(p)
    runner.current!.rotation.y = Math.atan2(ahead.x - p.x, ahead.z - p.z)
    if (!STILL) gait.current.cycle += dt * 10
  })

  return (
    <>
      <group ref={runner}>
        <Figure position={[0, 0, 0]} scale={0.95} number={10} look={LOOKS[10]} name="Poukone" gait={gait} {...TEAM_KIT} />
      </group>
      <group
        ref={ball}
        onClick={(e) => {
          e.stopPropagation()
          lob.current.speed = 8
        }}
      >
        <mesh castShadow>
          <sphereGeometry args={[0.22, 32, 24]} />
          <meshStandardMaterial map={texture} roughness={0.5} />
        </mesh>
      </group>
    </>
  )
}

function PitchModel() {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} at={[-2.8 + i * 0.8, 0.02, 0]} size={[0.8, 0.04, 3.9]} color={i % 2 ? '#2f9a4b' : '#37ab55'} />
      ))}
      {[
        [0, 1.8, 6.1, 0.05],
        [0, -1.8, 6.1, 0.05],
        [3.05, 0, 0.05, 3.65],
        [-3.05, 0, 0.05, 3.65],
        [0, 0, 0.05, 3.6],
      ].map(([x, z, w, d]) => (
        <Box key={`${x},${z}`} at={[x, 0.05, z]} size={[w, 0.02, d]} color={CREAM} />
      ))}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.68, 48]} />
        <meshBasicMaterial color={CREAM} />
      </mesh>
      {[-3.1, 3.1].map((x) => (
        <group key={x}>
          <Cylinder at={[x, 0.45, -0.7]} r={0.05} height={0.9} color={CREAM} />
          <Cylinder at={[x, 0.45, 0.7]} r={0.05} height={0.9} color={CREAM} />
          <Cylinder at={[x, 0.9, 0]} r={0.05} height={1.45} color={CREAM} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* a little stand with its crowd along the far side */}
      {[0, 1].map((row) => (
        <group key={row}>
          <Box at={[0, 0.14 + row * 0.14, -2.2 - row * 0.3]} size={[6.2, 0.28 + row * 0.28, 0.3]} color={BLUE} />
          {Array.from({ length: 20 }, (_, i) => (
            <Box
              key={i}
              at={[-2.85 + i * 0.3, 0.42 + row * 0.28, -2.2 - row * 0.3]}
              size={[0.16, 0.26, 0.16]}
              color={[CREAM, RED, GOLD, NAVY][(i * 3 + row) % 4]}
            />
          ))}
        </group>
      ))}
      <Match />
    </>
  )
}

// The data platform: growing bar charts and the turning "engine" cube.
function DataModel() {
  const bars = useRef<(THREE.Group | null)[]>([])
  const cube = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = STILL ? 0 : state.clock.elapsedTime
    bars.current.forEach((bar, i) => bar && (bar.scale.y = 0.75 + Math.sin(t * 1.4 + i * 1.3) * 0.25))
    cube.current!.rotation.y = t * 0.5
    cube.current!.position.y = 2.45 + Math.sin(t * 1.3) * 0.12
  })

  return (
    <>
      {[1.1, 1.6, 1.3, 2.1].map((height, i) => (
        <group key={i} ref={(node) => void (bars.current[i] = node)} position={[-1.2 + i * 0.72, 0, 0.9]}>
          <Box at={[0, height / 2, 0]} size={[0.45, height, 0.45]} color={[BLUE, RED, NAVY, BLUE][i]} />
          <Box at={[0, height + 0.05, 0]} size={[0.45, 0.1, 0.45]} color={CREAM} />
        </group>
      ))}
      <group ref={cube} position={[-0.3, 2.45, -0.6]}>
        {[-1, 0, 1].flatMap((x) =>
          [-1, 0, 1].flatMap((y) =>
            [-1, 0, 1].map((z) => (
              <Box
                key={`${x}${y}${z}`}
                at={[x * 0.37, y * 0.37, z * 0.37]}
                size={[0.36, 0.36, 0.36]}
                color={(x + y + z) % 2 ? CREAM : BLUE}
              />
            )),
          ),
        )}
      </group>
      {[0.25, 0.45, 0.65].map((height, i) =>
        Array.from({ length: Math.round(height / 0.1) }, (_, k) => (
          <Cylinder key={`${i}-${k}`} at={[1.2, 0.05 + k * 0.1, -1.2 + i * 0.5]} r={0.2} height={0.08} color={GOLD} />
        )),
      )}
    </>
  )
}

// Career platform: books, laptop and a trophy.
function CareerModel() {
  const cup = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!STILL) cup.current!.rotation.y = state.clock.elapsedTime * 0.8
  })

  return (
    <>
      <Box at={[-0.9, 0.12, -0.6]} size={[1.3, 0.24, 0.95]} color={RED} />
      <Box at={[-0.85, 0.36, -0.6]} size={[1.2, 0.22, 0.9]} color={BLUE} rotation={[0, 0.18, 0]} />
      <Box at={[-0.92, 0.57, -0.6]} size={[1.1, 0.2, 0.85]} color={NAVY} rotation={[0, -0.14, 0]} />
      <group ref={cup} position={[-0.9, 0.68, -0.6]}>
        <Cylinder at={[0, 0.08, 0]} r={0.25} height={0.14} color={GOLD} />
        <Cylinder at={[0, 0.35, 0]} r={0.07} height={0.4} color={GOLD} />
        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.18, 0.55, 24]} />
          <meshStandardMaterial color={GOLD} roughness={0.4} />
        </mesh>
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.82, 0]}>
            <torusGeometry args={[0.16, 0.04, 12, 24]} />
            <meshStandardMaterial color={GOLD} roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* laptop */}
      <Box at={[0.65, 0.05, 0.75]} size={[1.5, 0.1, 1]} color={NAVY} />
      <group position={[0.65, 0.1, 0.27]} rotation={[-0.22, 0, 0]}>
        <Box at={[0, 0.5, 0]} size={[1.5, 1, 0.07]} color={NAVY} />
        <Box at={[0, 0.5, 0.04]} size={[1.34, 0.86, 0.02]} color={BLUE} />
        {[0.72, 0.56, 0.4, 0.24].map((y, i) => (
          <Box key={y} at={[-0.18 + (i % 2) * 0.12, y, 0.06]} size={[0.7 - (i % 3) * 0.15, 0.06, 0.01]} color={CREAM} />
        ))}
      </group>
      {[0, 1, 2].map((i) => (
        <Box key={i} at={[1.15 - i * 0.12, 0.16 + i * 0.3, -1.1]} size={[0.5 - i * 0.04, 0.3, 0.5]} color={TAN} />
      ))}
    </>
  )
}

// Keeps the whole model in frame and tilts it gently towards the pointer.
function Stage({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef(0)
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera
  const size = useThree((s) => s.size)

  useEffect(() => {
    camera.zoom = Math.min(size.width / 13.4, size.height / 9.6)
    camera.lookAt(0, 0.7, 0)
    camera.updateProjectionMatrix()
  }, [camera, size])

  useEffect(() => {
    const move = (e: PointerEvent) => (pointer.current = (e.clientX / window.innerWidth) * 2 - 1)
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame((_, delta) => {
    group.current!.rotation.y = THREE.MathUtils.damp(group.current!.rotation.y, STILL ? 0 : pointer.current * 0.16, 3, delta)
  })

  return <group ref={group}>{children}</group>
}

export function Diorama({ onPick }: { onPick: (panel: PanelKey) => void }) {
  return (
    <div className="diorama">
      <Canvas orthographic flat shadows dpr={[1, 2]} camera={{ position: [12, 11, 12], near: 0.1, far: 80 }} gl={{ alpha: true }}>
        <ambientLight intensity={1.9} />
        <directionalLight
          position={[4, 10, 7]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0008}
        />
        <Stage>
          <Island at={[1.1, -0.5, 1.1]} size={[7, 5.2]} label="Projets" labelAt={[0, 0.2, 3.1]} onSelect={() => onPick('projects')}>
            <PitchModel />
          </Island>
          <Island at={[0.6, 0.5, -4.4]} size={[3.6, 3.6]} label="Compétences" labelAt={[0, 3.6, 0]} onSelect={() => onPick('competences')}>
            <DataModel />
          </Island>
          <Island at={[-4.4, 0.5, 0.6]} size={[3.6, 3.6]} label="Expérience" labelAt={[0, 2.5, 0]} onSelect={() => onPick('experience')}>
            <CareerModel />
          </Island>
        </Stage>
      </Canvas>
    </div>
  )
}
