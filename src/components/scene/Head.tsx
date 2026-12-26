import type { Look } from './kit'

type Vec = [number, number, number]

function Blob({ at, r, color, scale, rotation }: { at: Vec; r: number; color: string; scale?: Vec; rotation?: Vec }) {
  return (
    <mesh castShadow position={at} scale={scale} rotation={rotation}>
      <sphereGeometry args={[r, 20, 16]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

function Cap({ color, radius = 0.123 }: { color: string; radius?: number }) {
  return (
    <mesh position={[0, 0.012, -0.008]} rotation={[-0.35, 0, 0]} scale={[0.97, 1.14, 1.02]}>
      <sphereGeometry args={[radius, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

// swept-up locks over the forehead
const TUFTS: Vec[] = [
  [-0.052, 0.112, 0.05],
  [-0.014, 0.134, 0.062],
  [0.03, 0.135, 0.05],
  [0.062, 0.11, 0.028],
  [-0.03, 0.134, 0.005],
  [0.024, 0.132, -0.012],
  [0, 0.115, -0.055],
]

// rows of small curls over the top of the skull
const CURLS: Vec[] = [-0.07, -0.02, 0.035, 0.08].flatMap((y, row) => {
  const radius = [0.118, 0.112, 0.09, 0.05][row]
  const count = [9, 9, 7, 4][row]
  return Array.from({ length: count }, (_, i): Vec => {
    // the lowest row only runs round the back
    const a = row === 0 ? Math.PI * (0.62 + (i / (count - 1)) * 1.76) : (i / count) * Math.PI * 2
    return [Math.sin(a) * radius, y + 0.045, Math.cos(a) * radius - 0.012]
  })
})

function Hair({ look }: { look: Look }) {
  const c = look.hairColor
  switch (look.hair) {
    case 'bald':
      return null
    case 'buzz':
      return <Cap color={c} radius={0.1215} />
    case 'afro':
      return <Blob at={[0, 0.075, -0.04]} r={0.148} color={c} />
    case 'curly':
      return (
        <>
          <Cap color={c} />
          {CURLS.map((at, i) => (
            <Blob key={i} at={at} r={0.036} color={c} />
          ))}
        </>
      )
    case 'mohawk':
      return (
        <>
          <Cap color={c} radius={0.1215} />
          {[-0.9, -0.55, -0.2, 0.15, 0.5].map((a) => (
            <mesh key={a} castShadow position={[0, Math.cos(a) * 0.155, Math.sin(a) * 0.12]} rotation={[a, 0, 0]}>
              <boxGeometry args={[0.035, 0.07, 0.05]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        </>
      )
    case 'bun':
      return (
        <>
          <Cap color={c} />
          <Blob at={[0, 0.13, -0.08]} r={0.065} color={c} />
        </>
      )
    case 'locks':
      return (
        <>
          <Cap color={c} radius={0.127} />
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI * (0.45 + (i / 10) * 1.1)
            return (
              <mesh key={i} castShadow position={[Math.sin(a) * 0.118, -0.035, Math.cos(a) * 0.118]}>
                <capsuleGeometry args={[0.017, 0.13, 3, 8]} />
                <meshStandardMaterial color={c} roughness={0.8} />
              </mesh>
            )
          })}
        </>
      )
    case 'long':
      return (
        <>
          <Cap color={c} radius={0.128} />
          <mesh castShadow position={[0, -0.055, -0.08]} scale={[1.15, 1, 0.6]}>
            <capsuleGeometry args={[0.09, 0.14, 4, 12]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
        </>
      )
    default:
      return (
        <>
          <Cap color={c} radius={0.125} />
          {TUFTS.map((at, i) => (
            <Blob key={i} at={at} r={0.042} color={c} scale={[0.95, 0.75, 1.45]} rotation={[-0.55, 0, 0]} />
          ))}
        </>
      )
  }
}

/** Cartoon head: big glossy eyes, brows, a jaw and a smile. */
export function Head({ look, sunglasses }: { look: Look; sunglasses?: boolean }) {
  const { skin, hairColor } = look
  return (
    <>
      <Blob at={[0, 0, 0]} r={0.145} color={skin} scale={[0.95, 1.08, 0.95]} />
      <Blob at={[0, -0.055, 0.012]} r={0.11} color={skin} scale={[1, 0.8, 1.05]} />
      {/* hair shapes were drawn for a 0.12 skull */}
      <group scale={1.21}>
        <Hair look={look} />
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob at={[s * 0.14, -0.005, 0]} r={0.036} color={skin} scale={[0.55, 1, 0.8]} />
          <Blob at={[s * 0.052, 0.012, 0.126]} r={0.033} color="#ffffff" scale={[1, 1.1, 0.6]} />
          <Blob at={[s * 0.051, 0.01, 0.143]} r={0.019} color={look.eyeColor ?? '#4a2a17'} scale={[1, 1, 0.55]} />
          <Blob at={[s * 0.051, 0.01, 0.1525]} r={0.009} color="#0b0b0d" scale={[1, 1, 0.5]} />
          <mesh position={[s * 0.045, 0.018, 0.158]}>
            <sphereGeometry args={[0.004, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[s * 0.055, 0.064, 0.132]} rotation={[0, s * 0.3, s * -0.12 + Math.PI / 2]}>
            <capsuleGeometry args={[0.008, 0.042, 4, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <Blob at={[0, -0.024, 0.14]} r={0.024} color={skin} scale={[0.9, 1.05, 1]} />
      <mesh position={[0, -0.038, 0.136]} rotation={[0, 0, Math.PI * 1.17]}>
        <torusGeometry args={[0.034, 0.0065, 8, 20, Math.PI * 0.66]} />
        <meshStandardMaterial color="#8c3b30" roughness={0.5} />
      </mesh>
      {look.beard && (
        <mesh position={[0, -0.004, 0.004]} scale={[0.93, 1.08, 0.97]}>
          <sphereGeometry args={[0.152, 24, 12, 0, Math.PI, Math.PI * 0.65, Math.PI * 0.35]} />
          <meshStandardMaterial color={hairColor} roughness={1} />
        </mesh>
      )}
      {look.headband && (
        <mesh position={[0, 0.082, -0.004]} rotation={[Math.PI / 2 - 0.14, 0, 0]} scale={[0.95, 1, 1]}>
          <torusGeometry args={[0.132, 0.015, 8, 32]} />
          <meshStandardMaterial color={look.headband} />
        </mesh>
      )}
      {look.glasses && (
        <group position={[0, 0.012, 0.168]}>
          {[-0.053, 0.053].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <torusGeometry args={[0.04, 0.0055, 8, 24]} />
              <meshStandardMaterial color="#0b0d12" />
            </mesh>
          ))}
          <mesh>
            <boxGeometry args={[0.028, 0.007, 0.007]} />
            <meshStandardMaterial color="#0b0d12" />
          </mesh>
        </group>
      )}
      {sunglasses && (
        <mesh position={[0, 0.015, 0.162]}>
          <boxGeometry args={[0.22, 0.056, 0.022]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.2} metalness={0.4} />
        </mesh>
      )}
    </>
  )
}
