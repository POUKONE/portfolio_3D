import * as THREE from 'three'

/** A smooth solid of revolution through [height, radius] points, listed from bottom to top. */
export function lathe(profile: [number, number][], segments = 32) {
  const curve = new THREE.SplineCurve(profile.map(([y, r]) => new THREE.Vector2(r, y)))
  const points = curve.getPoints(profile.length * 5).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y))
  return new THREE.LatheGeometry(points, segments)
}
