import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdBoards } from '../scene/AdBoards'
import { Goal } from '../scene/Goal'
import { Lighting } from '../scene/Lighting'
import { Pitch, PITCH_LENGTH } from '../scene/Pitch'
import { Stadium } from '../scene/Stadium'
import { Actors } from './Actors'
import { Atmosphere } from './Atmosphere'
import { Grass } from './Grass'

const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const SMALL = window.matchMedia('(max-width: 700px)').matches

// Pitch-level broadcast camera: swoops in, breathes, and follows the pointer.
function CameraMan() {
  const pointer = useRef({ x: 0, y: 0 })
  const eased = useRef({ x: 0, y: 0 })
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame((state, delta) => {
    const portrait = size.width < size.height
    const fov = portrait ? 55 : 40
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const t = state.clock.elapsedTime
    const rest = STILL ? 0 : 1 - (1 - Math.pow(1 - Math.min(1, t / 3.2), 3))
    const away = STILL ? 0 : 1 - rest
    eased.current.x = THREE.MathUtils.damp(eased.current.x, pointer.current.x, 3, delta)
    eased.current.y = THREE.MathUtils.damp(eased.current.y, pointer.current.y, 3, delta)
    const sway = STILL ? 0 : Math.sin(t * 0.28) * 0.35
    camera.position.set(
      sway + eased.current.x * 1.1 - away * 6,
      2.4 - eased.current.y * 0.4 + away * 5,
      (portrait ? 10.5 : 9) + away * 9,
    )
    camera.lookAt(0, portrait ? 2 : 1.7, 0)
  })

  return null
}

export function HeroScene() {
  const [ready, setReady] = useState(false)

  return (
    <div className={`hero-scene${ready ? ' ready' : ''}`}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [-6, 7, 20], fov: 40 }} onCreated={() => setReady(true)}>
        <CameraMan />
        <Lighting isNight />
        {/* warm key light for contact shadows, cold rim light to lift the actors off the night */}
        <directionalLight
          position={[4, 7, 8]}
          intensity={0.45}
          color="#fff1cf"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-bias={-0.0008}
        />
        <directionalLight position={[-6, 4, -7]} intensity={1.1} color="#7db4ff" />
        <Pitch />
        <Grass count={SMALL ? 14000 : 34000} />
        <Stadium isNight />
        <AdBoards />
        <Goal position={[0, 0, -PITCH_LENGTH / 2]} />
        <Atmosphere />
        <Actors />
      </Canvas>
    </div>
  )
}
