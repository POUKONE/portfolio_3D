import * as THREE from 'three'

// A real truncated-icosahedron ball painted on an equirectangular texture:
// 12 black pentagons, 20 white hexagons and the stitched seams between them.
export function createBallTexture() {
  const solid = new THREE.IcosahedronGeometry(1, 0)
  const points = solid.getAttribute('position')
  const pentagons: THREE.Vector3[] = []
  const hexagons: THREE.Vector3[] = []
  for (let face = 0; face < points.count; face += 3) {
    const corners = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(points, face + k))
    for (const c of corners) if (!pentagons.some((p) => p.distanceTo(c) < 0.01)) pentagons.push(c.clone())
    hexagons.push(corners[0].add(corners[1]).add(corners[2]).normalize())
  }
  solid.dispose()
  // the bias shrinks pentagon cells to their true size
  const centres = [...pentagons.map((c) => ({ c, bias: 0.038 })), ...hexagons.map((c) => ({ c, bias: 0 }))]

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(canvas.width, canvas.height)
  for (let py = 0; py < canvas.height; py++) {
    const theta = ((py + 0.5) / canvas.height) * Math.PI
    for (let px = 0; px < canvas.width; px++) {
      const phi = ((px + 0.5) / canvas.width) * Math.PI * 2
      const x = -Math.cos(phi) * Math.sin(theta)
      const y = Math.cos(theta)
      const z = Math.sin(phi) * Math.sin(theta)
      let first = 9
      let second = 9
      let pentagon = false
      for (const { c, bias } of centres) {
        const d = Math.acos(Math.min(1, x * c.x + y * c.y + z * c.z)) + bias
        if (d < first) {
          second = first
          first = d
          pentagon = bias > 0
        } else if (d < second) second = d
      }
      const shade = second - first < 0.022 ? 90 : pentagon ? 22 : 242
      image.data.set([shade, shade, shade, 255], (py * canvas.width + px) * 4)
    }
  }
  ctx.putImageData(image, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
