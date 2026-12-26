import { useCallback } from 'react'
import { SCENE_FONT, useCanvasTexture } from './useCanvasTexture'

const WIDTH = 13
const HEIGHT = 5.4

export function Scoreboard({
  position,
  rotation = [0, 0, 0],
  standHeight,
  title,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  standHeight: number
  title: string
}) {
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const { width: w, height: h } = ctx.canvas
      ctx.fillStyle = '#faf6ea'
      ctx.fillRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#2349ff'
      ctx.font = `900 56px ${SCENE_FONT}`
      ctx.fillText('IbraPkn FC', w / 2, 70)
      ctx.fillStyle = '#0b0d12'
      ctx.font = `900 150px ${SCENE_FONT}`
      ctx.fillText(title, w / 2, h * 0.53, w - 60)
      ctx.fillStyle = '#c4270c'
      ctx.font = `italic 600 46px ${SCENE_FONT}`
      ctx.fillText('Ibrahima Poukone — Data & IA', w / 2, h - 58)
    },
    [title],
  )
  const screen = useCanvasTexture(1024, 426, draw)
  const legLength = standHeight - HEIGHT / 2

  return (
    <group position={position} rotation={rotation}>
      {[-4.5, 4.5].map((x) => (
        <mesh key={x} castShadow position={[x, -HEIGHT / 2 - legLength / 2, 0]}>
          <cylinderGeometry args={[0.22, 0.22, legLength, 10]} />
          <meshStandardMaterial color="#faf6ea" />
        </mesh>
      ))}
      <mesh castShadow>
        <boxGeometry args={[WIDTH + 0.5, HEIGHT + 0.5, 0.4]} />
        <meshStandardMaterial color="#0d1440" />
      </mesh>
      {/* unlit and unfogged, so it glows like a real screen day or night */}
      <mesh position={[0, 0, 0.22]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshBasicMaterial map={screen} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}
