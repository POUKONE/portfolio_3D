import { useEffect, useRef } from 'react'

const GRAVITY = 1400
const RUNNER_SPEED = 230
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A ball bouncing across the splash screen and a player chasing it: when he
 * catches it low enough he kicks it away again. Clicking the ball kicks it too.
 * Positions are written straight to the DOM, no React re-render per frame.
 */
export function useChase() {
  const stageRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLButtonElement>(null)
  const runnerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const ball = ballRef.current
    const runner = runnerRef.current
    if (!stage || !ball || !runner) return

    let x = stage.clientWidth * 0.6
    let y = 0
    let vx = 190
    let vy = 0
    let spin = 0
    let runnerX = -runner.offsetWidth
    let facing = 1
    let cooldown = 0

    function kick(direction: number) {
      vx = direction * (230 + Math.random() * 150)
      vy = -(560 + Math.random() * 320)
      cooldown = 0.7
    }
    const onKick = () => kick(vx >= 0 ? -1 : 1)
    ball.addEventListener('click', onKick)

    function draw() {
      ball!.style.transform = `translate(${x}px, ${y}px) rotate(${spin}deg)`
      runner!.style.transform = `translateX(${runnerX}px) scaleX(${facing})`
    }

    let raf = 0
    let last = performance.now()
    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.032)
      last = now
      const size = ball!.offsetWidth
      const maxX = stage!.clientWidth - size
      const floor = stage!.clientHeight - size

      vy += GRAVITY * dt
      x += vx * dt
      y += vy * dt
      if (x <= 0 || x >= maxX) {
        x = Math.max(0, Math.min(x, maxX))
        vx = -vx
      }
      if (y >= floor) {
        y = floor
        // never let it die on the grass
        vy = -Math.max(Math.abs(vy) * 0.76, 300)
      }
      spin += vx * dt * 1.6

      const distance = x + size / 2 - (runnerX + runner!.offsetWidth / 2)
      if (Math.abs(distance) > 10) facing = Math.sign(distance)
      const speed = Math.max(-RUNNER_SPEED, Math.min(RUNNER_SPEED, distance * 3))
      runnerX += speed * dt
      runner!.classList.toggle('running', Math.abs(speed) > 30)

      cooldown -= dt
      if (cooldown <= 0 && Math.abs(distance) < 40 && y > floor - 50) kick(facing)
      runner!.classList.toggle('kicking', cooldown > 0.45)

      draw()
      raf = requestAnimationFrame(tick)
    }

    if (STILL) {
      y = stage.clientHeight - ball.offsetWidth
      runnerX = x - runner.offsetWidth - 10
      draw()
    } else {
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      ball.removeEventListener('click', onKick)
    }
  }, [])

  return { stageRef, ballRef, runnerRef }
}
