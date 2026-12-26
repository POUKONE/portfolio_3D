import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Stars } from '@react-three/drei'

const DAY_SKY = '#a9d3f5' // horizon colour, also used by the fog
const NIGHT_SKY = '#040910'

export function Lighting({ isNight }: { isNight: boolean }) {
  const { scene } = useThree()
  const daySky = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 2
    canvas.height = 256
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createLinearGradient(0, 0, 0, 256)
    gradient.addColorStop(0, '#1d5fae')
    gradient.addColorStop(0.35, DAY_SKY)
    gradient.addColorStop(1, DAY_SKY)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 2, 256)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])

  useEffect(() => {
    scene.fog = new THREE.Fog(isNight ? NIGHT_SKY : DAY_SKY, 60, 170)
    return () => {
      scene.fog = null
    }
  }, [isNight, scene])

  return (
    <>
      {isNight ? <color attach="background" args={[NIGHT_SKY]} /> : <primitive attach="background" object={daySky} />}

      <ambientLight intensity={isNight ? 0.45 : 0.65} color={isNight ? '#7fa8ff' : '#ffffff'} />

      <directionalLight
        position={isNight ? [6, 12, 4] : [10, 15, 8]}
        intensity={isNight ? 0.5 : 1.6}
        color={isNight ? '#a9c6ff' : '#ffffff'}
        castShadow={!isNight}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {isNight && <Stars radius={80} depth={30} count={2000} factor={2} fade />}
    </>
  )
}
