// Point-cloud shapes for the interest tiles, ported from the prototype's _shape and _draw.
import type { ShapeKind } from './content'

export type { ShapeKind }
// The database icon: a filled lid over a can split into three sections by dense rim lines, on a sparse wall.
// The canvas y axis points down, so the lid sits at -y to be drawn on top.
const CYL_LID = 200, CYL_RIM = 110, CYL_WALL = 460, CYL_R = 0.6, CYL_HALF = 0.65
export const POINT_COUNTS: Record<ShapeKind, number> = { sphere: 1100, torus: 1100, wave: 1156, lattice: 729, cylinder: CYL_LID + 4 * CYL_RIM + CYL_WALL }

const TAU = Math.PI * 2
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const CAM = 3.4
// Downward camera tilt (rad). The wave and the DB lid need a steeper look to show their top faces.
const TILT: Partial<Record<ShapeKind, number>> = { wave: 0.62, cylinder: 0.55 }
const SPIN = 0.27 // rad/s (the prototype's 0.0045 rad per frame at 60fps)

/** Deterministic pseudo-random in [0,1), the prototype's _rnd. */
function rnd(i: number, s: number): number {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return v - Math.floor(v)
}

/** xyz triples for a shape, centered on the origin within a unit-ish radius. Same input, same output. */
export function makeShape(kind: ShapeKind): Float32Array {
  const n = POINT_COUNTS[kind]
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, z = 0
    if (kind === 'sphere') {
      y = 1 - (2 * (i + 0.5)) / n
      const r = Math.sqrt(1 - y * y)
      x = Math.cos(i * GOLDEN) * r * 0.92; z = Math.sin(i * GOLDEN) * r * 0.92; y *= 0.92
    } else if (kind === 'torus') {
      const u = (TAU * i) / n, v = i * GOLDEN, R = 0.68, r = 0.3
      x = (R + r * Math.cos(v)) * Math.cos(u)
      z = (R + r * Math.cos(v)) * Math.sin(u)
      y = r * Math.sin(v)
    } else if (kind === 'cylinder') {
      const H = 2 * CYL_HALF
      if (i < CYL_LID) {
        const r = CYL_R * Math.sqrt((i + 0.5) / CYL_LID), th = i * GOLDEN
        x = Math.cos(th) * r; z = Math.sin(th) * r; y = -CYL_HALF
      } else if (i < CYL_LID + 4 * CYL_RIM) {
        const j = i - CYL_LID, rim = Math.floor(j / CYL_RIM), th = (TAU * (j % CYL_RIM)) / CYL_RIM
        x = Math.cos(th) * CYL_R; z = Math.sin(th) * CYL_R; y = -CYL_HALF + (rim * H) / 3
      } else {
        const k = i - CYL_LID - 4 * CYL_RIM, th = k * GOLDEN
        x = Math.cos(th) * CYL_R; z = Math.sin(th) * CYL_R; y = -CYL_HALF + (H * (k + 0.5)) / CYL_WALL
      }
    } else if (kind === 'wave') {
      const k = Math.ceil(Math.sqrt(n))
      x = (-1 + (2 * (i % k)) / (k - 1)) * 0.95
      z = (-1 + (2 * Math.floor(i / k)) / (k - 1)) * 0.95
    } else {
      const k = Math.max(2, Math.round(Math.cbrt(n)))
      const idx = i % (k * k * k)
      x = (-1 + (2 * (idx % k)) / (k - 1)) * 0.62
      y = (-1 + (2 * (Math.floor(idx / k) % k)) / (k - 1)) * 0.62
      z = (-1 + (2 * Math.floor(idx / (k * k))) / (k - 1)) * 0.62
    }
    a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z
  }
  return a
}

/**
 * Rotates the shape to time t (seconds), applies the wave and a small drift, and projects it.
 * out gets [x, y, depth] per point: x, y in about [-1.6, 1.6], depth in [0, 1) with 1 nearest.
 */
export function projectPoints(base: Float32Array, kind: ShapeKind, t: number, out: Float32Array): void {
  const n = base.length / 3
  const ry = rnd(n, 7) * 6 + t * SPIN
  const rx = TILT[kind] ?? 0.32
  const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx)
  for (let i = 0; i < n; i++) {
    const j = i * 3
    let x = base[j], y = base[j + 1], z = base[j + 2]
    if (kind === 'wave') y += 0.2 * Math.sin(x * 3.1 + t * 1.3) * Math.cos(z * 2.7 + t * 0.9)
    const ph = i * 1.618
    x += Math.sin(t * 0.8 + ph) * 0.01
    y += Math.cos(t * 0.7 + ph * 1.7) * 0.01
    const X = x * cY - z * sY
    let Z = x * sY + z * cY
    const Y = y * cX - Z * sX
    Z = y * sX + Z * cX
    const p = CAM / (CAM + Z)
    out[j] = X * p
    out[j + 1] = Y * p
    out[j + 2] = Math.max(0, Math.min(0.999, (1.1 - Z) / 2.2))
  }
}
