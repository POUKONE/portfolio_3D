import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { PITCH_LENGTH, PITCH_WIDTH } from './Pitch'

// jerseys, coats and scarves: mostly muted, a few bright ones
const CROWD_COLORS = ['#b8333f', '#d9dcd6', '#3c6485', '#d99a12', '#2d7a3e', '#23262e', '#4a4e69', '#0b3d91', '#6b4f3a']
const SKIN_COLORS = ['#8d5a3b', '#c68863', '#e0ac82', '#5c3a27', '#f0c8a0']
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]

const ROWS = 8
const SPACING = 0.8
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A stepped stand filled with spectators (one draw call for bodies, one for heads)
// who stand up in turn: a Mexican wave.
function StandBlock({
  position,
  rotation,
  length,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  length: number
}) {
  const bodies = useRef<THREE.InstancedMesh>(null)
  const heads = useRef<THREE.InstancedMesh>(null)
  const flashes = useRef<THREE.InstancedMesh>(null)
  const seats = useMemo(() => {
    const cols = Math.floor(length / SPACING)
    return Array.from({ length: ROWS * cols }, (_, i) => {
      const r = Math.floor(i / cols)
      return {
        x: (i % cols) * SPACING - ((cols - 1) * SPACING) / 2 + (Math.random() - 0.5) * 0.22,
        size: 0.85 + Math.random() * 0.3,
        y: r * 0.55 + 0.55,
        z: -r * 0.8,
        color: pick(CROWD_COLORS),
        skin: pick(SKIN_COLORS),
      }
    })
  }, [length])

  function place(time: number) {
    const m = new THREE.Matrix4()
    seats.forEach((seat, i) => {
      const lift = Math.pow(Math.max(0, Math.sin(time * 1.6 - seat.x * 0.16 - position[0] * 0.1)), 14) * 0.45
      const y = seat.y + lift
      bodies.current!.setMatrixAt(i, m.makeScale(seat.size, seat.size, seat.size).setPosition(seat.x, y, seat.z))
      heads.current!.setMatrixAt(i, m.makeScale(seat.size, seat.size, seat.size).setPosition(seat.x, y + 0.44 * seat.size, seat.z))
    })
    bodies.current!.instanceMatrix.needsUpdate = true
    heads.current!.instanceMatrix.needsUpdate = true
  }

  useLayoutEffect(() => {
    const color = new THREE.Color()
    seats.forEach((seat, i) => {
      bodies.current!.setColorAt(i, color.set(seat.color))
      heads.current!.setColorAt(i, color.set(seat.skin))
    })
    bodies.current!.instanceColor!.needsUpdate = true
    heads.current!.instanceColor!.needsUpdate = true
    place(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seats])

  useFrame((state) => {
    if (STILL) return
    place(state.clock.elapsedTime)
    // phone-camera flashes: each frame, a few may pop up at a random seat
    const m = new THREE.Matrix4()
    for (let i = 0; i < 5; i++) {
      const seat = seats[Math.floor(Math.random() * seats.length)]
      const size = Math.random() < 0.08 ? 1 : 0
      flashes.current!.setMatrixAt(i, m.makeScale(size, size, size).setPosition(seat.x, seat.y + 0.5, seat.z + 0.25))
    }
    flashes.current!.instanceMatrix.needsUpdate = true
  })

  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: ROWS }, (_, r) => (
        <mesh key={r} position={[0, (r * 0.55) / 2 + 0.1, -r * 0.8]} receiveShadow>
          <boxGeometry args={[length, r * 0.55 + 0.2, 0.8]} />
          <meshStandardMaterial color={r % 2 ? '#454b57' : '#3a3f4b'} />
        </mesh>
      ))}
      <instancedMesh ref={bodies} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <capsuleGeometry args={[0.2, 0.28, 3, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={flashes} args={[undefined, undefined, 5]} frustumCulled={false}>
        <sphereGeometry args={[0.16, 6, 6]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

function Floodlight({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 5, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 10, 8]} />
        <meshStandardMaterial color="#555b66" />
      </mesh>
      <mesh position={[0, 10, 0]} castShadow>
        <boxGeometry args={[2.2, 1.2, 0.3]} />
        <meshStandardMaterial color="#20242c" />
      </mesh>
      <mesh position={[0, 10, 0.2]}>
        <planeGeometry args={[2, 1]} />
        <meshStandardMaterial
          color="#fff7d6"
          emissive="#fff7d6"
          emissiveIntensity={isNight ? 4 : 0}
          toneMapped={false}
        />
      </mesh>
      {isNight && (
        <spotLight
          position={[0, 9.8, 0.5]}
          target-position={[0, 1, 0]}
          angle={0.5}
          penumbra={0.6}
          intensity={260}
          distance={70}
          decay={1.2}
          color="#fff7d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0015}
          shadow-camera-near={5}
          shadow-camera-far={70}
        />
      )}
    </group>
  )
}

export function Stadium({ isNight }: { isNight: boolean }) {
  const halfW = PITCH_WIDTH / 2 + 4
  const halfL = PITCH_LENGTH / 2 + 4

  return (
    <group>
      <StandBlock position={[0, 0, -halfL]} rotation={[0, 0, 0]} length={PITCH_WIDTH + 6} />
      <StandBlock position={[0, 0, halfL]} rotation={[0, Math.PI, 0]} length={PITCH_WIDTH + 6} />
      <StandBlock position={[-halfW, 0, 0]} rotation={[0, Math.PI / 2, 0]} length={PITCH_LENGTH + 6} />
      <StandBlock position={[halfW, 0, 0]} rotation={[0, -Math.PI / 2, 0]} length={PITCH_LENGTH + 6} />

      <Floodlight position={[-halfW - 2, 0, -halfL - 2]} isNight={isNight} />
      <Floodlight position={[halfW + 2, 0, -halfL - 2]} isNight={isNight} />
      <Floodlight position={[-halfW - 2, 0, halfL + 2]} isNight={isNight} />
      <Floodlight position={[halfW + 2, 0, halfL + 2]} isNight={isNight} />
    </group>
  )
}

export const STADIUM_HALF_WIDTH = PITCH_WIDTH / 2 + 4
export const STADIUM_HALF_LENGTH = PITCH_LENGTH / 2 + 4
