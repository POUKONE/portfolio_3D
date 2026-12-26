import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { PITCH_LENGTH } from '../scene/Pitch'

const STRIPE = PITCH_LENGTH / 12

/** Thousands of real blades swaying in the foreground, coloured to match the mown stripes and lines. */
export function Grass({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const time = useRef({ value: 0 })

  const geometry = useMemo(() => {
    const blade = new THREE.PlaneGeometry(0.032, 0.16, 1, 2)
    blade.translate(0, 0.08, 0)
    const p = blade.getAttribute('position')
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) / 0.178))
    // lit like the ground, so blades don't turn black when seen from behind
    const normals = blade.getAttribute('normal')
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0)
    return blade
  }, [])

  const material = useMemo(() => {
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time.current
      shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 root = instanceMatrix[3].xyz;
        transformed.x += sin(uTime * 1.7 + root.x * 0.9 + root.z * 0.6) * position.y * position.y * 1.8;`,
      )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
      )
    }
    return m
  }, [])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 24
      const z = -6 + Math.random() * 18
      // blades shrink towards the edges so the patch has no visible border
      const fade = Math.min(1, (12 - Math.abs(x)) / 4, (z + 6) / 6)
      dummy.position.set(x, 0, z)
      dummy.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, (Math.random() - 0.5) * 0.5)
      dummy.scale.setScalar((0.55 + Math.random() * 0.55) * fade)
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
      const line = Math.abs(z) < 0.09 || Math.abs(Math.hypot(x, z) - 4.05) < 0.09
      if (line) color.set('#eef5ee')
      else {
        color.set(Math.floor((z + PITCH_LENGTH / 2) / STRIPE) % 2 === 0 ? '#3aa84c' : '#319342')
        color.offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * 0.16)
      }
      mesh.current!.setColorAt(i, color)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.instanceColor!.needsUpdate = true
  }, [count])

  useFrame((state) => {
    time.current.value = state.clock.elapsedTime
  })

  return <instancedMesh ref={mesh} args={[geometry, material, count]} receiveShadow frustumCulled={false} />
}
