import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { PITCH_LENGTH, PITCH_WIDTH } from './Pitch'
import { SCENE_FONT, useCanvasTexture } from './useCanvasTexture'

const HEIGHT = 0.9
const MESSAGES = ['IBRAHIMA POUKONE', 'DATA & IA', 'MACHINE LEARNING', 'FULL-STACK', 'ALTERNANCE']

function draw(ctx: CanvasRenderingContext2D) {
  const { width: w, height: h } = ctx.canvas
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 34px ${SCENE_FONT}`
  MESSAGES.forEach((message, i) => {
    const slot = w / MESSAGES.length
    ctx.fillStyle = i % 2 === 0 ? '#2349ff' : '#faf6ea'
    ctx.fillRect(i * slot, 0, slot, h)
    ctx.fillStyle = i % 2 === 0 ? '#faf6ea' : '#0b0d12'
    ctx.fillText(message, i * slot + slot / 2, h / 2 + 2, slot - 24)
  })
}

function Board({ position, rotationY, length }: { position: [number, number, number]; rotationY: number; length: number }) {
  const texture = useCanvasTexture(2048, 64, draw)
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.x = length / (HEIGHT * 32)

  useFrame((_, delta) => {
    texture.offset.x = (texture.offset.x + delta * 0.03) % 1
  })

  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={[length, HEIGHT]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

export function AdBoards() {
  const x = PITCH_WIDTH / 2 + 2.9
  const z = PITCH_LENGTH / 2 + 2.6
  const y = HEIGHT / 2
  return (
    <>
      <Board position={[0, y, -z]} rotationY={0} length={x * 2} />
      <Board position={[-x, y, 0]} rotationY={Math.PI / 2} length={z * 2} />
      <Board position={[x, y, 0]} rotationY={-Math.PI / 2} length={z * 2} />
    </>
  )
}
