import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { Stars } from '@react-three/drei'

const DAY_SKY = '#2349ff'
const NIGHT_SKY = '#0d1440'

export function Lighting({ isNight }: { isNight: boolean }) {
  const { scene } = useThree()

  useEffect(() => {
    scene.fog = isNight ? new THREE.Fog(NIGHT_SKY, 60, 170) : null
    return () => {
      scene.fog = null
    }
  }, [isNight, scene])

  return (
    <>
      <color attach="background" args={[isNight ? NIGHT_SKY : DAY_SKY]} />

      <ambientLight intensity={isNight ? 1 : 1.8} color={isNight ? '#9db4ff' : '#ffffff'} />

      <directionalLight
        position={isNight ? [6, 12, 4] : [10, 15, 8]}
        intensity={isNight ? 0.6 : 1.5}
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
