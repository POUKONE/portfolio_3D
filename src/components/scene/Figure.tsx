import { useCallback, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { GlowRing } from './GlowRing'
import { SCENE_FONT, useCanvasTexture } from './useCanvasTexture'
import { Head } from './Head'
import { lathe } from './geometry'
import { createBallTexture } from './ballTexture'
import { DEFAULT_LOOK, type Look } from './kit'

// Proportions measured on the reference character. Every player shares these shapes.
const TORSO_Y = [0.85, 1.43] as const
const TORSO = lathe(
  [
    [0.85, 0.168],
    [0.92, 0.157],
    [1.0, 0.158],
    [1.1, 0.188],
    [1.2, 0.226],
    [1.29, 0.236],
    [1.355, 0.205],
    [1.4, 0.122],
    [1.43, 0.07],
  ],
  56,
)
// map the jersey texture straight up the height, whatever the profile spacing
{
  const position = TORSO.getAttribute('position')
  const uv = TORSO.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) - TORSO_Y[0]) / (TORSO_Y[1] - TORSO_Y[0]))
}
const HIPS = lathe([[0.72, 0.001], [0.76, 0.12], [0.82, 0.172], [0.87, 0.172], [0.9, 0.16]])
const SHORT_LEG = lathe([[-0.32, 0.112], [-0.2, 0.108], [-0.08, 0.108], [0.02, 0.09], [0.04, 0.05]])
const THIGH = lathe([[-0.38, 0.055], [-0.33, 0.063], [-0.22, 0.082], [-0.1, 0.098], [0, 0.09], [0.03, 0.001]])
const SHIN = lathe([[-0.43, 0.001], [-0.4, 0.042], [-0.3, 0.05], [-0.16, 0.076], [-0.07, 0.066], [0, 0.058], [0.035, 0.001]])
const SOCK = lathe([[-0.42, 0.046], [-0.36, 0.049], [-0.29, 0.055], [-0.16, 0.08], [-0.08, 0.072], [-0.055, 0.067]])
const UPPER_ARM = lathe([[-0.31, 0.001], [-0.29, 0.049], [-0.22, 0.059], [-0.14, 0.076], [-0.07, 0.076], [0, 0.082], [0.05, 0.001]])
const SLEEVE = lathe([[-0.145, 0.082], [-0.08, 0.088], [-0.02, 0.098], [0.035, 0.082], [0.062, 0.001]])
const FOREARM = lathe([[-0.26, 0.031], [-0.22, 0.033], [-0.13, 0.052], [-0.06, 0.063], [0, 0.05], [0.025, 0.001]])

// the left arm curls round the ball: aim the forearm forward, under it
const HOLD_ARM = new THREE.Euler(0, 0, -0.42)
const HOLD_ELBOW = new THREE.Quaternion()
  .setFromEuler(HOLD_ARM)
  .invert()
  .multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0.34, -0.42, 0.84).normalize()))

function Part({ geometry, color, y = 0, scale }: { geometry: THREE.BufferGeometry; color: string; y?: number; scale?: [number, number, number] }) {
  return (
    <mesh castShadow geometry={geometry} position={[0, y, 0]} scale={scale}>
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

/** A white hem running round a sleeve or a shorts leg. */
function Trim({ y, r }: { y: number; r: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r, 0.008, 8, 40]} />
      <meshStandardMaterial color="#f4f4f2" roughness={0.55} />
    </mesh>
  )
}

function Ball({ at, r, color, scale }: { at: [number, number, number]; r: number; color: string; scale?: [number, number, number] }) {
  return (
    <mesh castShadow position={at} scale={scale}>
      <sphereGeometry args={[r, 24, 18]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

let ballTexture: THREE.Texture | undefined

function HeldBall() {
  ballTexture ??= createBallTexture()
  return (
    <mesh castShadow position={[-0.325, 1.055, 0.115]} rotation={[0.3, 0.6, 0]}>
      <sphereGeometry args={[0.128, 40, 28]} />
      <meshStandardMaterial map={ballTexture} roughness={0.4} />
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
  shoeColor = '#f4f4f2',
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
  look = DEFAULT_LOOK,
  holdsBall = false,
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
  look?: Look
  /** ball tucked under the left arm */
  holdsBall?: boolean
}) {
  const drawJersey = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const { width: w, height: h } = ctx.canvas
      ctx.fillStyle = jerseyColor
      ctx.fillRect(0, 0, w, h)
      // curved white piping down both sides
      ctx.strokeStyle = '#f4f4f2'
      ctx.lineWidth = 11
      for (const [x, bend] of [[w * 0.165, 30], [w * 0.835, -30]]) {
        ctx.beginPath()
        ctx.moveTo(x, h * 0.14)
        ctx.quadraticCurveTo(x + bend, h * 0.6, x, h)
        ctx.stroke()
      }
      // white collar and V-neck, drawn across the front seam
      ctx.fillStyle = '#f4f4f2'
      ctx.fillRect(0, 0, w, 14)
      for (const x of [0, w]) {
        for (const [half, depth, color] of [[92, 74, '#f4f4f2'], [72, 57, look.skin]] as const) {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.moveTo(x - half, 0)
          ctx.quadraticCurveTo(x - half * 0.35, depth * 0.45, x, depth)
          ctx.quadraticCurveTo(x + half * 0.35, depth * 0.45, x + half, 0)
          ctx.fill()
        }
      }
      // the front stays plain like the reference; name and number go on the back
      if (number === undefined) return
      ctx.fillStyle = '#f4f4f2'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `800 40px ${SCENE_FONT}`
      ctx.fillText((name ?? '').toUpperCase(), w / 2, h * 0.3)
      ctx.font = `800 96px ${SCENE_FONT}`
      ctx.fillText(String(number), w / 2, h * 0.6)
    },
    [jerseyColor, number, name, look.skin],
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
  const waveStart = useRef<number | null>(null)
  const [hovered, setHovered] = useState(false)
  const interactive = typeof onClick === 'function'

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + phase.current
    // on the overview, players hop one after the other to invite a click
    if (hopRef.current) hopRef.current.position.y = showLabel ? Math.pow(Math.max(0, Math.sin(t * 1.3)), 24) * 0.45 : 0
    if (bodyRef.current) bodyRef.current.position.y = Math.sin(t * 1.8) * 0.008
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.5) * 0.25
    if (leftArm.current && !holdsBall) leftArm.current.rotation.z = -0.24 - Math.sin(t * 1.8) * 0.02
    if (rightArm.current) {
      // a short salute on selection, then back to the reference pose
      waveStart.current = active ? (waveStart.current ?? state.clock.elapsedTime) : null
      const waving = waveStart.current !== null && state.clock.elapsedTime - waveStart.current < 2.4
      const goal = waving ? 2.55 + Math.sin(t * 7) * 0.22 : 0.24 + Math.sin(t * 1.8) * 0.02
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

  const { skin } = look
  const sleeve = trousers ? jerseyColor : skin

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
        {[-0.112, 0.112].map((x, i) => (
          <group key={x} ref={(node) => void (hips.current[i] = node)} position={[x, 0.86, 0]} rotation={[0, 0, x * 0.35]}>
            <Part geometry={THIGH} color={trousers ? shortsColor : skin} />
            <Part geometry={SHORT_LEG} color={shortsColor} scale={trousers ? [0.95, 1.3, 0.95] : undefined} />
            {!trousers && <Trim y={-0.315} r={0.111} />}
            <group ref={(node) => void (knees.current[i] = node)} position={[0, -0.36, 0]}>
              <Part geometry={SHIN} color={trousers ? shortsColor : skin} />
              <Part geometry={SOCK} color={trousers ? shortsColor : sockColor} />
              {!trousers && <Trim y={-0.058} r={0.066} />}
              {/* sneaker: upper, toe, sole and laces */}
              <group position={[0, -0.5, 0]} rotation={[0, -x * 1.6, 0]}>
                <Ball at={[0, 0.074, 0.015]} r={0.075} color={shoeColor} scale={[1, 0.85, 1.25]} />
                <Ball at={[0, 0.056, 0.1]} r={0.07} color={shoeColor} scale={[1.02, 0.66, 1.2]} />
                <mesh castShadow position={[0, 0.022, 0.05]} scale={[1, 1, 1.95]}>
                  <cylinderGeometry args={[0.077, 0.074, 0.034, 32]} />
                  <meshStandardMaterial color="#dddcd6" roughness={0.7} />
                </mesh>
                {[0.055, 0.085, 0.115].map((z, k) => (
                  <mesh key={z} position={[0, 0.132 - k * 0.017, z]} rotation={[0.45, 0, 0]}>
                    <boxGeometry args={[0.062, 0.008, 0.013]} />
                    <meshStandardMaterial color="#a9abb0" />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        ))}

        <group ref={leanRef} position={[0, 0.86, 0]}>
        <group position={[0, -0.86, 0]}>
        <group ref={bodyRef}>
          <Part geometry={HIPS} color={shortsColor} scale={[1, 1, 0.68]} />
          <mesh castShadow geometry={TORSO} scale={[1, 1, 0.66]}>
            <meshStandardMaterial map={jersey} roughness={0.55} />
          </mesh>
          {holdsBall && <HeldBall />}

          {([[-1, leftArm], [1, rightArm]] as const).map(([side, ref]) => {
            const carrying = holdsBall && side < 0
            return (
              <group key={side} ref={ref} position={[side * 0.243, 1.3, 0]} rotation={[0, 0, side * (carrying ? 0.42 : 0.24)]}>
                <Part geometry={UPPER_ARM} color={sleeve} />
                <Part geometry={SLEEVE} color={jerseyColor} />
                <Trim y={-0.147} r={0.081} />
                <group
                  ref={(node) => void (elbows.current[side < 0 ? 0 : 1] = node)}
                  position={[0, -0.29, 0]}
                  {...(carrying ? { quaternion: HOLD_ELBOW } : { rotation: [-0.14, 0, -side * 0.3] as [number, number, number] })}
                >
                  <Part geometry={FOREARM} color={sleeve} />
                  {/* closed fist: palm, knuckles and thumb */}
                  <Ball at={[0, -0.292, 0.004]} r={0.047} color={skin} scale={[0.82, 1.08, 1]} />
                  {[-0.027, -0.009, 0.009, 0.027].map((z) => (
                    <Ball key={z} at={[-side * 0.022, -0.318, z]} r={0.017} color={skin} />
                  ))}
                  <Ball at={[-side * 0.012, -0.276, 0.046]} r={0.02} color={skin} scale={[0.9, 1.5, 0.9]} />
                </group>
              </group>
            )
          })}

          <mesh castShadow position={[0, 1.445, 0]}>
            <cylinderGeometry args={[0.063, 0.074, 0.13, 32]} />
            <meshStandardMaterial color={skin} roughness={0.55} />
          </mesh>
          <group ref={headRef} position={[0, 1.625, 0.004]}>
            <Head look={look} sunglasses={sunglasses} />
          </group>
          {whistleColor && <Ball at={[0.02, 1.2, 0.165]} r={0.035} color={whistleColor} />}
        </group>
        </group>
        </group>
      </group>
      </group>
    </group>
  )
}
