import type { Look } from './kit'

type Vec = [number, number, number]

function Blob({ at, r, color }: { at: Vec; r: number; color: string }) {
  return (
    <mesh castShadow position={at}>
      <sphereGeometry args={[r, 14, 14]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  )
}

function Cap({ color, radius = 0.123 }: { color: string; radius?: number }) {
  return (
    <mesh position={[0, 0.012, -0.008]} rotation={[-0.35, 0, 0]} scale={[0.97, 1.14, 1.02]}>
      <sphereGeometry args={[radius, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
}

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
      return <Cap color={c} radius={0.1212} />
    case 'afro':
      return <Blob at={[0, 0.07, -0.035]} r={0.148} color={c} />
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
          <Cap color={c} radius={0.1212} />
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
                <meshStandardMaterial color={c} roughness={1} />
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
            <meshStandardMaterial color={c} roughness={0.9} />
          </mesh>
        </>
      )
    default:
      return <Cap color={c} />
  }
}

export function Head({ look, sunglasses }: { look: Look; sunglasses?: boolean }) {
  const { skin } = look
  return (
    <>
      <mesh castShadow scale={[0.93, 1.12, 0.98]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <Hair look={look} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob at={[s * 0.113, 0, 0]} r={0.026} color={skin} />
          <Blob at={[s * 0.04, 0.012, 0.11]} r={0.012} color="#1b120c" />
        </group>
      ))}
      <Blob at={[0, -0.022, 0.117]} r={0.018} color={skin} />
      {look.beard && (
        <mesh position={[0, -0.002, 0.002]} scale={[0.95, 1.14, 1]}>
          <sphereGeometry args={[0.123, 20, 10, 0, Math.PI, Math.PI * 0.63, Math.PI * 0.37]} />
          <meshStandardMaterial color={look.hairColor} roughness={1} />
        </mesh>
      )}
      <mesh position={[0, -0.062, look.beard ? 0.118 : 0.106]}>
        <boxGeometry args={[0.045, 0.01, 0.01]} />
        <meshStandardMaterial color="#7a3b2e" />
      </mesh>
      {look.headband && (
        <mesh position={[0, 0.058, -0.004]} rotation={[Math.PI / 2 - 0.12, 0, 0]} scale={[0.95, 1, 1]}>
          <torusGeometry args={[0.114, 0.013, 8, 32]} />
          <meshStandardMaterial color={look.headband} />
        </mesh>
      )}
      {look.glasses && (
        <group position={[0, 0.012, 0.127]}>
          {[-0.042, 0.042].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <torusGeometry args={[0.03, 0.005, 8, 20]} />
              <meshStandardMaterial color="#0b0d12" />
            </mesh>
          ))}
          <mesh>
            <boxGeometry args={[0.026, 0.006, 0.006]} />
            <meshStandardMaterial color="#0b0d12" />
          </mesh>
        </group>
      )}
      {sunglasses && (
        <mesh position={[0, 0.015, 0.12]}>
          <boxGeometry args={[0.18, 0.042, 0.03]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.2} metalness={0.4} />
        </mesh>
      )}
    </>
  )
}
