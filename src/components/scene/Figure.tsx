import { useCallback, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { GlowRing } from './GlowRing'
import { SCENE_FONT, useCanvasTexture } from './useCanvasTexture'
import { Head } from './Head'
import { createBallTexture } from './ballTexture'
import { DEFAULT_LOOK, type Look } from './kit'

// One body shape for everyone, so the whole team looks alike. Heights are evenly
// spaced so the jersey texture maps linearly from hem (v=0) to collar (v=1).
const TORSO = [0.15, 0.142, 0.162, 0.198, 0.232, 0.218, 0.075].map((r, i) => new THREE.Vector2(r, 0.92 + i * 0.1))

function Limb({ from, to, top, bottom, color }: { from: number; to: number; top: number; bottom: number; color: string }) {
  return (
    <mesh castShadow position={[0, (from + to) / 2, 0]}>
      <cylinderGeometry args={[top, bottom, from - to, 20]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

function Ball({ at, r, color }: { at: [number, number, number]; r: number; color: string }) {
  return (
    <mesh castShadow position={at}>
      <sphereGeometry args={[r, 20, 16]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

let ballTexture: THREE.Texture | undefined

function HeldBall() {
  ballTexture ??= createBallTexture()
  return (
    <mesh castShadow position={[-0.34, 1.13, 0.1]}>
      <sphereGeometry args={[0.125, 32, 24]} />
      <meshStandardMaterial map={ballTexture} roughness={0.45} />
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
      // white piping down both sides
      ctx.fillStyle = '#ffffff'
      for (const x of [w * 0.25, w * 0.75]) ctx.fillRect(x - 5, h * 0.22, 10, h)
      // collar and V-neck, drawn across the front seam
      ctx.fillRect(0, 0, w, 16)
      for (const x of [0, w]) {
        ctx.beginPath()
        ctx.moveTo(x - 58, 0)
        ctx.lineTo(x, 92)
        ctx.lineTo(x + 58, 0)
        ctx.fill()
        ctx.fillStyle = look.skin
        ctx.beginPath()
        ctx.moveTo(x - 42, 0)
        ctx.lineTo(x, 70)
        ctx.lineTo(x + 42, 0)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
      }
      if (number === undefined) return
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // the front of the body is the texture seam, so draw on both edges
      ctx.font = `800 96px ${SCENE_FONT}`
      ctx.fillText(String(number), 0, h * 0.58)
      ctx.fillText(String(number), w, h * 0.58)
      ctx.fillStyle = '#ffd166'
      ctx.fillRect(w - 82, h * 0.3, 24, 28)
      // back: name above the number
      ctx.fillStyle = '#ffffff'
      ctx.fillText(String(number), w / 2, h * 0.6)
      ctx.font = `800 40px ${SCENE_FONT}`
      ctx.fillText((name ?? '').toUpperCase(), w / 2, h * 0.27)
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
  const [hovered, setHovered] = useState(false)
  const interactive = typeof onClick === 'function'

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + phase.current
    // on the overview, players hop one after the other to invite a click
    if (hopRef.current) hopRef.current.position.y = showLabel ? Math.pow(Math.max(0, Math.sin(t * 1.3)), 24) * 0.45 : 0
    if (bodyRef.current) bodyRef.current.position.y = Math.sin(t * 1.8) * 0.008
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.5) * 0.25
    if (leftArm.current && !holdsBall) leftArm.current.rotation.z = -0.2 - Math.sin(t * 1.8) * 0.02
    if (rightArm.current) {
      const goal = active ? 2.55 + Math.sin(t * 7) * 0.22 : 0.2 + Math.sin(t * 1.8) * 0.02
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

  const { skin, height, build } = look
  const sleeve = trousers || look.longSleeves ? jerseyColor : skin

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
      <group scale={[build, height, build].map((v) => v * scale * (hovered ? 1.06 : 1)) as [number, number, number]}>
        {[-0.105, 0.105].map((x, i) => (
          <group key={x} ref={(node) => void (hips.current[i] = node)} position={[x, 0.95, 0]}>
            <group position={[0, -0.95, 0]}>
              <Limb from={0.9} to={0.51} top={0.088} bottom={0.06} color={trousers ? shortsColor : skin} />
              <Limb from={0.97} to={trousers ? 0.45 : 0.66} top={0.108} bottom={trousers ? 0.072 : 0.094} color={shortsColor} />
              {!trousers && <Limb from={0.69} to={0.66} top={0.098} bottom={0.098} color="#ffffff" />}
              <group ref={(node) => void (knees.current[i] = node)} position={[0, 0.51, 0]}>
                <group position={[0, -0.51, 0]}>
                  <Ball at={[0, 0.51, 0]} r={0.06} color={trousers ? shortsColor : skin} />
                  <Limb from={0.5} to={0.09} top={0.064} bottom={0.046} color={sockColor} />
                  {/* calf */}
                  <mesh castShadow position={[0, 0.36, -0.012]} scale={[1, 1.7, 1]}>
                    <sphereGeometry args={[0.062, 20, 16]} />
                    <meshStandardMaterial color={sockColor} roughness={0.55} />
                  </mesh>
                  <Limb from={0.5} to={0.465} top={0.069} bottom={0.069} color={jerseyColor} />
                  {/* sneaker: upper, sole and laces */}
                  <mesh castShadow position={[0, 0.072, 0.05]} scale={[1, 0.7, 1.75]}>
                    <sphereGeometry args={[0.076, 24, 16]} />
                    <meshStandardMaterial color={look.shoeColor ?? shoeColor} roughness={0.35} />
                  </mesh>
                  <mesh castShadow position={[0, 0.022, 0.05]} scale={[1, 1, 1.75]}>
                    <cylinderGeometry args={[0.074, 0.07, 0.03, 24]} />
                    <meshStandardMaterial color="#c9c9c4" roughness={0.7} />
                  </mesh>
                  {[0.07, 0.1, 0.13].map((z, k) => (
                    <mesh key={z} position={[0, 0.125 - k * 0.012, z]}>
                      <boxGeometry args={[0.06, 0.008, 0.012]} />
                      <meshStandardMaterial color="#8d9096" />
                    </mesh>
                  ))}
                </group>
              </group>
            </group>
          </group>
        ))}

        <group ref={leanRef} position={[0, 0.95, 0]}>
        <group position={[0, -0.95, 0]}>
        <group ref={bodyRef}>
          <mesh castShadow position={[0, 0.945, 0]} scale={[1, 0.55, 0.66]}>
            <sphereGeometry args={[0.162, 24, 16]} />
            <meshStandardMaterial color={shortsColor} roughness={0.55} />
          </mesh>
          <mesh castShadow scale={[1, 1, 0.66]}>
            <latheGeometry args={[TORSO, 48]} />
            <meshStandardMaterial map={jersey} roughness={0.55} />
          </mesh>
          {holdsBall && <HeldBall />}

          {([[-1, leftArm], [1, rightArm]] as const).map(([side, ref]) => {
            const carrying = holdsBall && side < 0
            return (
              <group key={side} ref={ref} position={[side * 0.232, 1.39, 0]} rotation={[0, 0, side * (carrying ? 0.45 : 0.2)]}>
                <Ball at={[0, 0, 0]} r={0.088} color={jerseyColor} />
                <Limb from={0} to={-0.16} top={0.086} bottom={0.068} color={jerseyColor} />
                <Limb from={-0.145} to={-0.175} top={0.071} bottom={0.07} color="#ffffff" />
                <Limb from={-0.17} to={-0.31} top={0.062} bottom={0.047} color={sleeve} />
                <group
                  ref={(node) => void (elbows.current[side < 0 ? 0 : 1] = node)}
                  position={[0, -0.31, 0]}
                  rotation={[carrying ? -1.35 : -0.12, 0, 0]}
                >
                  <Ball at={[0, 0, 0]} r={0.048} color={sleeve} />
                  <Limb from={0} to={-0.21} top={0.056} bottom={0.033} color={sleeve} />
                  {/* fist and thumb */}
                  <Ball at={[0, -0.25, 0]} r={0.05} color={skin} />
                  <Ball at={[-side * 0.03, -0.23, 0.032]} r={0.022} color={skin} />
                </group>
              </group>
            )
          })}

          <Limb from={1.57} to={1.47} top={0.06} bottom={0.072} color={skin} />
          <group ref={headRef} position={[0, 1.66, 0]}>
            <Head look={look} sunglasses={sunglasses} />
          </group>
          {whistleColor && <Ball at={[0.02, 1.28, 0.16]} r={0.035} color={whistleColor} />}
        </group>
        </group>
        </group>
      </group>
      </group>
    </group>
  )
}
