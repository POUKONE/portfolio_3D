import { useCallback, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { GlowRing } from './GlowRing'
import { SCENE_FONT, useCanvasTexture } from './useCanvasTexture'

const SKIN = '#8d5a3b'
const HAIR = '#17100c'

// One body shape for everyone, so the whole team looks alike. Heights are evenly
// spaced so the jersey texture maps linearly from hem (v=0) to collar (v=1).
const TORSO = [0.155, 0.145, 0.158, 0.185, 0.205, 0.195, 0.07].map((r, i) => new THREE.Vector2(r, 0.92 + i * 0.1))

function Limb({ from, to, top, bottom, color }: { from: number; to: number; top: number; bottom: number; color: string }) {
  return (
    <mesh castShadow position={[0, (from + to) / 2, 0]}>
      <cylinderGeometry args={[top, bottom, from - to, 14]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

function Ball({ at, r, color }: { at: [number, number, number]; r: number; color: string }) {
  return (
    <mesh castShadow position={at}>
      <sphereGeometry args={[r, 14, 14]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

/** Drives a running player: `run` 0..1, `cycle` the stride angle, `kick` 0..1 the striking leg. */
export type Gait = { run: number; cycle: number; kick: number }

export function Figure({
  position,
  rotationY = 0,
  scale = 1.4,
  jerseyColor,
  shortsColor,
  sockColor,
  shoeColor = '#1a1a1a',
  whistleColor,
  number,
  name,
  sunglasses = false,
  trousers = false,
  active = false,
  onClick,
  hoverLabel,
  showLabel,
  gait,
}: {
  position: [number, number, number]
  rotationY?: number
  scale?: number
  jerseyColor: string
  shortsColor: string
  sockColor: string
  shoeColor?: string
  whistleColor?: string
  number?: number
  name?: string
  sunglasses?: boolean
  /** long trousers and sleeves, for the coach */
  trousers?: boolean
  /** raises an arm to greet, when this player's section is open */
  active?: boolean
  onClick?: () => void
  hoverLabel?: string
  showLabel?: boolean
  gait?: React.RefObject<Gait>
}) {
  const drawJersey = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const { width: w, height: h } = ctx.canvas
      ctx.fillStyle = jerseyColor
      ctx.fillRect(0, 0, w, h)
      // collar
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, 14)
      if (number === undefined) return
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // the front of the body is the texture seam, so draw on both edges
      ctx.font = `800 96px ${SCENE_FONT}`
      ctx.fillText(String(number), 0, h * 0.48)
      ctx.fillText(String(number), w, h * 0.48)
      ctx.fillStyle = '#ffd166'
      ctx.fillRect(w - 58, h * 0.14, 24, 30)
      // back: name above the number
      ctx.fillStyle = '#ffffff'
      ctx.fillText(String(number), w / 2, h * 0.6)
      ctx.font = `800 40px ${SCENE_FONT}`
      ctx.fillText((name ?? '').toUpperCase(), w / 2, h * 0.27)
    },
    [jerseyColor, number, name],
  )
  const jersey = useCanvasTexture(512, 256, drawJersey)

  const groupRef = useRef<Group>(null)
  const hopRef = useRef<Group>(null)
  const bodyRef = useRef<Group>(null)
  const headRef = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leanRef = useRef<Group>(null)
  const hips = useRef<(Group | null)[]>([])
  const knees = useRef<(Group | null)[]>([])
  const elbows = useRef<(Group | null)[]>([])
  const phase = useRef(position[0] * 0.7 + position[2])
  const [hovered, setHovered] = useState(false)
  const interactive = typeof onClick === 'function'

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + phase.current
    // on the overview, players hop one after the other to invite a click
    if (hopRef.current) hopRef.current.position.y = showLabel ? Math.pow(Math.max(0, Math.sin(t * 1.3)), 24) * 0.45 : 0
    if (bodyRef.current) bodyRef.current.position.y = Math.sin(t * 1.8) * 0.008
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.5) * 0.25
    if (leftArm.current) leftArm.current.rotation.z = -0.14 - Math.sin(t * 1.8) * 0.02
    if (rightArm.current) {
      const goal = active ? 2.55 + Math.sin(t * 7) * 0.22 : 0.14 + Math.sin(t * 1.8) * 0.02
      rightArm.current.rotation.z = THREE.MathUtils.damp(rightArm.current.rotation.z, goal, 7, delta)
    }

    const stride = gait?.current
    if (!stride) return
    const { run, cycle, kick } = stride
    for (const i of [0, 1]) {
      const swing = Math.sin(cycle + i * Math.PI)
      const striking = i === 1 ? kick : 0
      // negative x rotation swings a limb forward
      hips.current[i]!.rotation.x = -swing * 0.8 * run * (1 - striking) - striking * 1.25
      knees.current[i]!.rotation.x = run * (0.2 + Math.max(0, Math.cos(cycle + i * Math.PI)) * 1.3) * (1 - striking)
      elbows.current[i]!.rotation.x = -run * 1.1
    }
    if (leftArm.current) leftArm.current.rotation.x = Math.sin(cycle) * 0.8 * run
    if (rightArm.current) rightArm.current.rotation.x = -Math.sin(cycle) * 0.8 * run
    if (leanRef.current) leanRef.current.rotation.x = run * 0.2 - kick * 0.15
    if (hopRef.current) hopRef.current.position.y = Math.abs(Math.sin(cycle)) * 0.07 * run
  })

  const sleeve = trousers ? jerseyColor : SKIN

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={
        interactive
          ? (e) => {
              e.stopPropagation()
              setHovered(false)
              onClick?.()
            }
          : undefined
      }
      onPointerOver={
        interactive
          ? (e) => {
              e.stopPropagation()
              setHovered(true)
              document.body.style.cursor = 'pointer'
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? () => {
              setHovered(false)
              document.body.style.cursor = ''
            }
          : undefined
      }
    >
      {interactive && <GlowRing radius={0.55} color="#ffd166" position={[0, 0.02, 0]} />}
      {interactive && (hovered || showLabel) && hoverLabel && (
        <Html position={[0, 2.05 * scale, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <div className="hotspot-label">{hoverLabel}</div>
        </Html>
      )}
      {/* generous invisible hit area: the limbs alone are hard to tap */}
      {interactive && (
        <mesh position={[0, 0.95 * scale, 0]} visible={false}>
          <cylinderGeometry args={[0.55, 0.55, 1.9 * scale, 8]} />
        </mesh>
      )}

      <group ref={hopRef}>
      <group scale={scale * (hovered ? 1.06 : 1)}>
        {[-0.095, 0.095].map((x, i) => (
          <group key={x} ref={(node) => void (hips.current[i] = node)} position={[x, 0.95, 0]}>
            <group position={[0, -0.95, 0]}>
              <Limb from={0.9} to={0.51} top={0.085} bottom={0.062} color={trousers ? shortsColor : SKIN} />
              <Limb from={0.97} to={trousers ? 0.45 : 0.66} top={0.1} bottom={trousers ? 0.072 : 0.096} color={shortsColor} />
              <group ref={(node) => void (knees.current[i] = node)} position={[0, 0.51, 0]}>
                <group position={[0, -0.51, 0]}>
                  <mesh castShadow position={[0, 0.055, 0.05]} scale={[1, 0.75, 1.7]}>
                    <sphereGeometry args={[0.07, 14, 14]} />
                    <meshStandardMaterial color={shoeColor} roughness={0.3} />
                  </mesh>
                  <Limb from={0.49} to={0.07} top={0.066} bottom={0.045} color={sockColor} />
                  <Limb from={0.49} to={0.45} top={0.069} bottom={0.069} color="#ffffff" />
                  <Ball at={[0, 0.51, 0]} r={0.062} color={trousers ? shortsColor : SKIN} />
                </group>
              </group>
            </group>
          </group>
        ))}

        <group ref={leanRef} position={[0, 0.95, 0]}>
        <group position={[0, -0.95, 0]}>
        <group ref={bodyRef}>
          <mesh castShadow position={[0, 0.94, 0]} scale={[1, 0.75, 0.7]}>
            <sphereGeometry args={[0.165, 18, 14]} />
            <meshStandardMaterial color={shortsColor} roughness={0.75} />
          </mesh>
          <mesh castShadow scale={[1, 1, 0.66]}>
            <latheGeometry args={[TORSO, 36]} />
            <meshStandardMaterial map={jersey} roughness={0.72} />
          </mesh>

          {([[-1, leftArm], [1, rightArm]] as const).map(([side, ref]) => (
            <group key={side} ref={ref} position={[side * 0.2, 1.4, 0]} rotation={[0, 0, side * 0.14]}>
              <Ball at={[0, 0, 0]} r={0.07} color={jerseyColor} />
              <Limb from={0} to={-0.17} top={0.068} bottom={0.056} color={jerseyColor} />
              <Limb from={-0.17} to={-0.31} top={0.045} bottom={0.04} color={sleeve} />
              <group ref={(node) => void (elbows.current[side < 0 ? 0 : 1] = node)} position={[0, -0.31, 0]}>
                <Limb from={0} to={-0.23} top={0.042} bottom={0.028} color={sleeve} />
                <Ball at={[0, -0.26, 0]} r={0.043} color={SKIN} />
              </group>
            </group>
          ))}

          <Limb from={1.56} to={1.48} top={0.052} bottom={0.06} color={SKIN} />
          <group ref={headRef} position={[0, 1.65, 0]}>
            <mesh castShadow scale={[0.93, 1.12, 0.98]}>
              <sphereGeometry args={[0.12, 24, 24]} />
              <meshStandardMaterial color={SKIN} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.012, -0.008]} rotation={[-0.35, 0, 0]} scale={[0.97, 1.14, 1.02]}>
              <sphereGeometry args={[0.123, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
              <meshStandardMaterial color={HAIR} roughness={1} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <Ball at={[s * 0.113, 0, 0]} r={0.026} color={SKIN} />
                <Ball at={[s * 0.04, 0.012, 0.11]} r={0.012} color="#1b120c" />
              </group>
            ))}
            <Ball at={[0, -0.022, 0.117]} r={0.018} color={SKIN} />
            <mesh position={[0, -0.062, 0.106]}>
              <boxGeometry args={[0.045, 0.01, 0.01]} />
              <meshStandardMaterial color="#5a2e24" />
            </mesh>
            {sunglasses && (
              <mesh position={[0, 0.015, 0.12]}>
                <boxGeometry args={[0.18, 0.042, 0.03]} />
                <meshStandardMaterial color="#0a0a0a" roughness={0.2} metalness={0.4} />
              </mesh>
            )}
          </group>
          {whistleColor && <Ball at={[0.02, 1.33, 0.14]} r={0.035} color={whistleColor} />}
        </group>
        </group>
        </group>
      </group>
      </group>
    </group>
  )
}
