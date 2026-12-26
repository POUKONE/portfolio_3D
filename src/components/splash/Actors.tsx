import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Figure, type Gait } from '../scene/Figure'
import { TEAM_KIT } from '../scene/kit'
import { createBallTexture } from './ballTexture'

const R = 0.28
const GRAVITY = 11
const RUN_SPEED = 4.2
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const UP = new THREE.Vector3(0, 1, 0)

/** A ball and a player chasing it: when he catches it, he strikes it again, sometimes straight at the camera. */
export function Actors() {
  const ballRef = useRef<THREE.Group>(null)
  const runnerRef = useRef<THREE.Group>(null)
  const gait = useRef<Gait>({ run: 0, cycle: 0, kick: 0 })
  const texture = useMemo(createBallTexture, [])
  const camera = useThree((s) => s.camera)
  const viewport = useThree((s) => s.viewport)

  const world = useRef({
    ball: new THREE.Vector3(STILL ? 0.9 : 1.5, STILL ? R : 4.5, 2),
    velocity: new THREE.Vector3(STILL ? 0 : -1.6, 0, 0),
    runner: new THREE.Vector3(STILL ? -0.4 : -7, 0, 2),
    yaw: STILL ? 0 : Math.PI / 2,
    cooldown: 0.6,
    striking: 0,
    kicks: 0,
  })

  function strike(towardCamera: boolean) {
    const w = world.current
    const side = w.ball.x > 0 ? -1 : 1
    if (towardCamera) w.velocity.set(side * (0.6 + Math.random()), 5.5, 5.5)
    else w.velocity.set(side * (2.6 + Math.random() * 2.4), 3.8 + Math.random() * 3, Math.random() * 3.4 - 1.7)
    w.cooldown = 1.1
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033)
    const w = world.current
    const ball = ballRef.current!
    const runner = runnerRef.current!

    if (!STILL) {
      const { ball: p, velocity: v } = w
      v.y -= GRAVITY * dt
      p.addScaledVector(v, dt)
      // keep the ball inside the frame at its current depth
      const limit = Math.max(1.4, viewport.getCurrentViewport(camera, [0, 1, p.z]).width / 2 - 0.5)
      if (Math.abs(p.x) > limit) {
        p.x = Math.sign(p.x) * limit
        v.x = -Math.sign(p.x) * Math.abs(v.x) * 0.85
      }
      if (p.z > 6 || p.z < 0.5) {
        v.z = p.z > 6 ? -Math.abs(v.z) * 0.7 : Math.abs(v.z) * 0.7
        p.z = THREE.MathUtils.clamp(p.z, 0.5, 6)
      }
      if (p.y < R) {
        p.y = R
        v.y = v.y < -1.2 ? -v.y * 0.68 : 0
        v.x *= 1 - 0.7 * dt
        v.z *= 1 - 0.7 * dt
      }

      const toBall = new THREE.Vector3(p.x - w.runner.x, 0, p.z - w.runner.z)
      const distance = toBall.length()
      const speed = distance > 0.55 ? Math.min(RUN_SPEED, distance * 2.6) : 0
      if (speed > 0) w.runner.addScaledVector(toBall.normalize(), speed * dt)
      gait.current.run = THREE.MathUtils.damp(gait.current.run, speed / RUN_SPEED, 8, dt)
      gait.current.cycle += speed * dt * 3

      // face where he is running; turn to the camera when he stops
      const heading = speed > 0.4 ? Math.atan2(toBall.x, toBall.z) : 0
      const turn = Math.atan2(Math.sin(heading - w.yaw), Math.cos(heading - w.yaw))
      w.yaw += turn * Math.min(1, dt * 9)

      w.cooldown -= dt
      if (w.cooldown <= 0 && distance < 0.9 && p.y < 0.9) {
        w.striking = 1
        w.kicks += 1
        strike(w.kicks % 3 === 0)
      }
      w.striking = Math.max(0, w.striking - dt * 2.8)
      gait.current.kick = Math.sin(w.striking * Math.PI)

      const horizontal = Math.hypot(v.x, v.z)
      if (horizontal > 0.05) {
        const axis = new THREE.Vector3(v.x, 0, v.z).normalize()
        ball.rotateOnWorldAxis(axis.crossVectors(UP, axis), (horizontal * dt) / R)
      }
    }

    ball.position.copy(w.ball)
    runner.position.copy(w.runner)
    runner.rotation.y = w.yaw
  })

  return (
    <>
      <group ref={runnerRef}>
        <Figure position={[0, 0, 0]} scale={1.35} number={10} name="Poukone" gait={gait} {...TEAM_KIT} />
      </group>
      <group ref={ballRef}>
        <mesh castShadow>
          <sphereGeometry args={[R, 48, 32]} />
          <meshStandardMaterial map={texture} roughness={0.35} />
        </mesh>
        {/* larger invisible target, easier to tap */}
        <mesh
          visible={false}
          onClick={() => strike(Math.random() < 0.5)}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <sphereGeometry args={[R * 2.6, 8, 8]} />
        </mesh>
      </group>
    </>
  )
}
