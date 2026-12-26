import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

export const SCENE_FONT = '"Barlow Condensed", "Arial Narrow", sans-serif'

/** Canvas-drawn texture, redrawn once the web font has loaded. `draw` must be stable (useCallback or module level). */
export function useCanvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [width, height])

  useEffect(() => {
    const ctx = (texture.image as HTMLCanvasElement).getContext('2d')!
    const paint = () => {
      draw(ctx)
      texture.needsUpdate = true
    }
    paint()
    document.fonts.load(`800 64px ${SCENE_FONT}`).then(paint, () => {})
  }, [texture, draw])

  return texture
}
