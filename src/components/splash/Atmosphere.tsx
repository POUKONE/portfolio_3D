import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { STADIUM_HALF_LENGTH, STADIUM_HALF_WIDTH } from '../scene/Stadium'

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(255,244,205,0.65)')
  g.addColorStop(1, 'rgba(255,244,205,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

// Soft cone of light in the night haze: brightest at the lamp, fading at its edges.
function Beam({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const { geometry, quaternion, material } = useMemo(() => {
    const direction = new THREE.Vector3(...to).sub(new THREE.Vector3(...from))
    const length = direction.length()
    const cone = new THREE.ConeGeometry(5.5, length, 40, 1, true)
    cone.translate(0, -length / 2, 0)
    return {
      geometry: cone,
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), direction.normalize()),
      material: new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
          varying float vAlong; varying vec3 vNormalV; varying vec3 vView;
          void main() {
            vAlong = 1.0 - uv.y;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vView = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          varying float vAlong; varying vec3 vNormalV; varying vec3 vView;
          void main() {
            float edge = pow(abs(dot(normalize(vNormalV), normalize(vView))), 2.5);
            float alpha = edge * pow(1.0 - vAlong, 1.4) * 0.2;
            gl_FragColor = vec4(1.0, 0.95, 0.8, alpha);
          }`,
      }),
    }
  }, [from, to])

  return <mesh position={from} quaternion={quaternion} geometry={geometry} material={material} />
}

function Dust({ count = 350 }) {
  const points = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const data = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      data.set([(Math.random() - 0.5) * 18, Math.random() * 7, -6 + Math.random() * 14], i * 3)
    }
    return data
  }, [count])

  useFrame((state, delta) => {
    const attr = points.current!.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) - delta * 0.12
      if (y < 0) y = 7
      attr.setY(i, y)
      attr.setX(i, attr.getX(i) + Math.sin(state.clock.elapsedTime * 0.5 + i) * delta * 0.08)
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#fff2c8" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

const x = STADIUM_HALF_WIDTH + 2
const z = -(STADIUM_HALF_LENGTH + 2)
const LAMPS: [number, number, number][] = [[-x, 10, z], [x, 10, z]]
const TARGETS: [number, number, number][] = [[-3, 0, -6], [3, 0, -6]]
// two extra beams falling from above the frame, so phones see them too
const HIGH: [number, number, number][] = [[-9, 16, -14], [9, 16, -14]]
const HIGH_TARGETS: [number, number, number][] = [[1, 0, -1], [-1, 0, -1]]

export function Atmosphere() {
  const glow = useMemo(glowTexture, [])
  return (
    <>
      {LAMPS.map((lamp, i) => (
        <group key={lamp[0]}>
          <Beam from={lamp} to={TARGETS[i]} />
          <Beam from={HIGH[i]} to={HIGH_TARGETS[i]} />
          <sprite position={[lamp[0], lamp[1], lamp[2] + 0.6]} scale={[9, 9, 1]}>
            <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
          <sprite position={[lamp[0], lamp[1], lamp[2] + 0.6]} scale={[22, 0.5, 1]}>
            <spriteMaterial map={glow} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        </group>
      ))}
      <Dust />
    </>
  )
}
