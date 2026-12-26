import { lathe } from './geometry'
import type { Look } from './kit'

type Vec = [number, number, number]

const EYES = '#2f6fc4'

// one smooth skull, from the chin to the crown
const SKULL = lathe(
  [
    [-0.143, 0.001],
    [-0.137, 0.052],
    [-0.11, 0.085],
    [-0.07, 0.106],
    [-0.02, 0.12],
    [0.035, 0.127],
    [0.085, 0.117],
    [0.125, 0.084],
    [0.145, 0.001],
  ],
  40,
)

function Blob({ at, r, color, scale, rotation }: { at: Vec; r: number; color: string; scale?: Vec; rotation?: Vec }) {
  return (
    <mesh castShadow position={at} scale={scale} rotation={rotation}>
      <sphereGeometry args={[r, 24, 20]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

function Cap({ color, radius = 0.123 }: { color: string; radius?: number }) {
  return (
    <mesh position={[0, 0.014, -0.01]} rotation={[-0.38, 0, 0]} scale={[1.02, 1.14, 1.05]}>
      <sphereGeometry args={[radius, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.43]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

// the reference quiff: a wave swept up and to one side over the forehead
const QUIFF: { at: Vec; r: number; scale: Vec; rotation: Vec }[] = [
  { at: [-0.06, 0.126, 0.05], r: 0.04, scale: [0.8, 0.9, 1.35], rotation: [-0.6, -0.35, 0.3] },
  { at: [-0.022, 0.152, 0.062], r: 0.048, scale: [0.85, 0.9, 1.4], rotation: [-0.65, -0.15, 0.2] },
  { at: [0.028, 0.163, 0.05], r: 0.05, scale: [0.95, 0.85, 1.4], rotation: [-0.55, 0.3, -0.15] },
  { at: [0.068, 0.135, 0.022], r: 0.04, scale: [0.85, 0.85, 1.4], rotation: [-0.4, 0.45, -0.45] },
  { at: [-0.025, 0.142, -0.002], r: 0.055, scale: [1, 0.75, 1.35], rotation: [-0.3, 0, 0.15] },
  { at: [0.035, 0.14, -0.015], r: 0.055, scale: [1, 0.75, 1.35], rotation: [-0.25, 0.2, -0.2] },
  { at: [0, 0.116, -0.062], r: 0.06, scale: [1.3, 0.8, 1], rotation: [0.2, 0, 0] },
]

// rows of small curls; the two lowest stay behind the ears so the face is clear
const CURLS: Vec[] = [-0.02, 0.035, 0.098, 0.135].flatMap((y, row) => {
  const radius = [0.122, 0.119, 0.09, 0.048][row]
  const count = [7, 8, 8, 4][row]
  return Array.from({ length: count }, (_, i): Vec => {
    const a = row < 2 ? Math.PI * (0.55 + (i / (count - 1)) * 0.9) : (i / count) * Math.PI * 2
    return [Math.sin(a) * radius, y, Math.cos(a) * radius - 0.018]
  })
})

function Hair({ look }: { look: Look }) {
  const c = look.hairColor
  switch (look.hair) {
    case 'bald':
      return null
    case 'buzz':
      return <Cap color={c} radius={0.124} />
    case 'afro':
      return <Blob at={[0, 0.08, -0.042]} r={0.155} color={c} />
    case 'curly':
      return (
        <>
          <Cap color={c} radius={0.126} />
          {CURLS.map((at, i) => (
            <Blob key={i} at={at} r={0.037} color={c} />
          ))}
        </>
      )
    case 'locks':
      return (
        <>
          <Cap color={c} radius={0.131} />
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI * (0.45 + (i / 10) * 1.1)
            return (
              <mesh key={i} castShadow position={[Math.sin(a) * 0.124, -0.03, Math.cos(a) * 0.124]}>
                <capsuleGeometry args={[0.018, 0.13, 4, 10]} />
                <meshStandardMaterial color={c} roughness={0.8} />
              </mesh>
            )
          })}
        </>
      )
    case 'long':
      return (
        <>
          <Cap color={c} radius={0.132} />
          <mesh castShadow position={[0, -0.05, -0.085]} scale={[1.2, 1, 0.62]}>
            <capsuleGeometry args={[0.09, 0.14, 6, 16]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
        </>
      )
    default:
      return (
        <>
          <Cap color={c} radius={0.127} />
          {QUIFF.map((tuft, i) => (
            <Blob key={i} color={c} {...tuft} />
          ))}
        </>
      )
  }
}

/** The reference face: oval head, firm chin, blue eyes, thick brows and a quiet smile. */
export function Head({ look, sunglasses }: { look: Look; sunglasses?: boolean }) {
  const { skin, hairColor } = look
  return (
    <>
      <mesh castShadow geometry={SKULL} scale={[0.98, 1, 0.96]}>
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      {/* chin */}
      <Blob at={[0, -0.112, 0.062]} r={0.042} color={skin} scale={[1.25, 0.8, 0.9]} />
      <Hair look={look} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob at={[s * 0.124, -0.006, -0.004]} r={0.036} color={skin} scale={[0.45, 1, 0.75]} />
          <group position={[s * 0.047, 0.006, 0.106]}>
            <Blob at={[0, 0, 0]} r={0.03} color="#ffffff" scale={[1.05, 0.95, 0.6]} />
            <Blob at={[s * -0.002, -0.001, 0.0125]} r={0.0175} color={EYES} scale={[1, 1, 0.5]} />
            <Blob at={[s * -0.002, -0.001, 0.0195]} r={0.0085} color="#0b0b0d" scale={[1, 1, 0.5]} />
            <mesh position={[s * -0.008, 0.006, 0.025]}>
              <sphereGeometry args={[0.0036, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* upper eyelid */}
            <mesh scale={[1.1, 1, 0.66]} rotation={[0.25, 0, 0]}>
              <sphereGeometry args={[0.0315, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.3]} />
              <meshStandardMaterial color={skin} roughness={0.55} />
            </mesh>
          </group>
          <mesh position={[s * 0.05, 0.047, 0.118]} rotation={[0, s * 0.32, Math.PI / 2 + s * 0.09]}>
            <capsuleGeometry args={[0.0085, 0.046, 4, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* nose */}
      <mesh position={[0, -0.012, 0.117]} rotation={[-0.3, 0, 0]}>
        <capsuleGeometry args={[0.012, 0.036, 6, 12]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <Blob at={[0, -0.034, 0.125]} r={0.02} color={skin} scale={[1.2, 0.85, 1]} />
      <mesh position={[0, -0.048, 0.108]} rotation={[-0.2, 0, Math.PI * 1.22]}>
        <torusGeometry args={[0.032, 0.0055, 10, 24, Math.PI * 0.56]} />
        <meshStandardMaterial color="#a9554a" roughness={0.5} />
      </mesh>
      {sunglasses && (
        <mesh position={[0, 0.01, 0.14]}>
          <boxGeometry args={[0.2, 0.052, 0.02]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.2} metalness={0.4} />
        </mesh>
      )}
    </>
  )
}
