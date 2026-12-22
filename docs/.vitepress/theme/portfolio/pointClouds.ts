// Point-cloud shapes for the interest tiles, ported from the prototype's _shape and _draw.
import type { ShapeKind } from './content'

export type { ShapeKind }
// The database icon: a filled lid over a can split into three sections by dense rim lines, on a sparse wall.
// The canvas y axis points down, so the lid sits at -y to be drawn on top.
const CYL_LID = 200, CYL_RIM = 110, CYL_WALL = 460, CYL_R = 0.6, CYL_HALF = 0.65

const TAU = Math.PI * 2
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const CAM = 3.4
// Downward camera tilt (rad). The wave and the DB lid need a steeper look to show their top faces.
const TILT: Partial<Record<ShapeKind, number>> = { wave: 0.62, cylinder: 0.55, network: 0.42 }

// Distributed Systems: servers (boxes) and databases (cans) joined by lines, after the user's reference picture
// (2026-12-22). Six components on two levels, the lower three set between the upper three, so no two hide each
// other at any point of the turn. The upper three are wired in a triangle and each lower one to the two above it.
// Everything is dots, like the other tiles.
export interface NetNode { kind: 'server' | 'db'; x: number; y: number; z: number; hx: number; hy: number; hz: number; r: number }
const SERVER = { hx: 0.14, hy: 0.18, hz: 0.14 }, DB = { r: 0.14, hy: 0.17 }
const NET_R = 0.66, NET_Y = 0.46 // ring radius and level height (-y is up on the canvas)
const NET_KIND = ['server', 'db', 'server', 'db', 'server', 'db'] as const // upper 0..2, lower 3..5
const netNode = (kind: NetNode['kind'], x: number, y: number, z: number): NetNode =>
  kind === 'server' ? { kind, x, y, z, ...SERVER, r: 0 } : { kind, x, y, z, hx: DB.r, hy: DB.hy, hz: DB.r, r: DB.r }
export const NETWORK: { nodes: NetNode[]; edges: [number, number][] } = {
  nodes: NET_KIND.map((kind, i) => {
    const lower = i >= 3, a = (TAU * (i % 3)) / 3 + (lower ? Math.PI / 3 : 0)
    return netNode(kind, Math.cos(a) * NET_R, lower ? NET_Y : -NET_Y, Math.sin(a) * NET_R)
  }),
  edges: [[0, 1], [1, 2], [2, 0], [3, 0], [3, 1], [4, 1], [4, 2], [5, 2], [5, 0]],
}
const NET_POINTS = networkPoints()

// Software Architecture: a thick hexagon slab with a bevelled face, after the user's reference picture (2026-12-22).
// The face is in the x-y plane, front at -z; a rim and an inner bevel line on the front, a rim on the back, the six
// corner edges, a line round the middle of the sides, and a sparse fill on the face. Turned 15° in its plane.
export const HEXAGON = { r: 0.85, inner: 0.84, half: 0.13, turn: 0.26 }
const HEX_POINTS = hexagonPoints()

function hexagonPoints(): Float32Array {
  const { r, inner, half, turn } = HEXAGON
  const p: number[] = []
  const corner = (R: number, k: number) => { const a = turn - Math.PI / 2 + (k * Math.PI) / 3; return [Math.cos(a) * R, Math.sin(a) * R] }
  const outline = (R: number, z: number, step: number) => {
    for (let k = 0; k < 6; k++) {
      const [ax, ay] = corner(R, k), [bx, by] = corner(R, k + 1), n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step))
      for (let j = 0; j < n; j++) p.push(ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n, z)
    }
  }
  outline(r, -half, 0.03)
  outline(r * inner, -half, 0.03)
  outline(r, half, 0.03)
  outline(r, 0, 0.06)
  for (let k = 0; k < 6; k++) {
    const [x, y] = corner(r, k), n = Math.round((2 * half) / 0.035)
    for (let j = 1; j < n; j++) if (j * 2 !== n) p.push(x, y, -half + (2 * half * j) / n) // the middle dot is the side line's
  }
  // Sparse face fill: a sunflower inside the bevel line, kept clear of it.
  const fill = r * inner * 0.94, apothem = fill * Math.cos(Math.PI / 6)
  for (let i = 0; i < 270; i++) {
    const rr = fill * Math.sqrt((i + 0.5) / 270), th = i * GOLDEN, x = Math.cos(th) * rr, y = Math.sin(th) * rr
    const off = ((((Math.atan2(y, x) + Math.PI / 2 - turn) % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6
    if (rr * Math.cos(off) <= apothem) p.push(x, y, -half)
  }
  return Float32Array.from(p)
}
// Where a shape faces when the page is held still (reduced motion); others start at a random turn.
const PHASE: Partial<Record<ShapeKind, number>> = { hexagon: -0.85 }

function networkPoints(): Float32Array {
  const p: number[] = []
  /** Dots from a to b every `step`, with or without the two end points. */
  const line = (a: number[], b: number[], step: number, ends: boolean) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step))
    for (let k = ends ? 0 : 1; k <= (ends ? n : n - 1); k++) p.push(...a.map((v, j) => v + ((b[j] - v) * k) / n))
  }
  const SIDES = [-1, 1]
  for (const { kind, x, y, z, hx, hy, hz, r } of NETWORK.nodes) {
    if (kind === 'server') {
      // A box: its corners and twelve edges, and two bands around it like rack units.
      for (const a of SIDES) for (const b of SIDES) for (const c of SIDES) p.push(x + a * hx, y + b * hy, z + c * hz)
      for (const a of SIDES) for (const b of SIDES) {
        line([x - hx, y + a * hy, z + b * hz], [x + hx, y + a * hy, z + b * hz], 0.04, false)
        line([x + a * hx, y - hy, z + b * hz], [x + a * hx, y + hy, z + b * hz], 0.04, false)
        line([x + a * hx, y + b * hy, z - hz], [x + a * hx, y + b * hy, z + hz], 0.04, false)
      }
      for (const k of [1, 2]) {
        const yy = y - hy + (2 * hy * k) / 3
        const c = [[x - hx, yy, z - hz], [x + hx, yy, z - hz], [x + hx, yy, z + hz], [x - hx, yy, z + hz]]
        c.forEach((pt, i) => line(pt, c[(i + 1) % 4], 0.045, false))
      }
    } else {
      // A can: a filled lid on top (-y is up on the canvas) and four rims that split it into three disks.
      for (let i = 0; i < 20; i++) {
        const rr = r * Math.sqrt((i + 0.5) / 20), th = i * GOLDEN
        p.push(x + Math.cos(th) * rr, y - hy, z + Math.sin(th) * rr)
      }
      for (let k = 0; k < 4; k++) for (let i = 0; i < 22; i++) {
        const th = (TAU * i) / 22
        p.push(x + Math.cos(th) * r, y - hy + (2 * hy * k) / 3, z + Math.sin(th) * r)
      }
    }
  }
  // The lines stop a little short of each component.
  const clear = (nd: NetNode, q: number[], m = 0.03) => Math.abs(q[1] - nd.y) > nd.hy + m || (nd.kind === 'server'
    ? Math.abs(q[0] - nd.x) > nd.hx + m || Math.abs(q[2] - nd.z) > nd.hz + m
    : Math.hypot(q[0] - nd.x, q[2] - nd.z) > nd.r + m)
  for (const [ia, ib] of NETWORK.edges) {
    const A = NETWORK.nodes[ia], B = NETWORK.nodes[ib]
    const n = Math.round(Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z) / 0.028)
    for (let k = 1; k < n; k++) {
      const q = [A.x + ((B.x - A.x) * k) / n, A.y + ((B.y - A.y) * k) / n, A.z + ((B.z - A.z) * k) / n]
      if (clear(A, q) && clear(B, q)) p.push(...q)
    }
  }
  return Float32Array.from(p)
}

export const POINT_COUNTS: Record<ShapeKind, number> = {
  sphere: 1100, torus: 1100, wave: 1156, lattice: 729, cylinder: CYL_LID + 4 * CYL_RIM + CYL_WALL, network: NET_POINTS.length / 3, hexagon: HEX_POINTS.length / 3,
}
const SPIN = 0.27 // rad/s (the prototype's 0.0045 rad per frame at 60fps)

/** Deterministic pseudo-random in [0,1), the prototype's _rnd. */
function rnd(i: number, s: number): number {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return v - Math.floor(v)
}

/** xyz triples for a shape, centered on the origin within a unit-ish radius. Same input, same output. */
export function makeShape(kind: ShapeKind): Float32Array {
  if (kind === 'network') return NET_POINTS.slice()
  if (kind === 'hexagon') return HEX_POINTS.slice()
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
  const ry = (PHASE[kind] ?? rnd(n, 7) * 6) + t * SPIN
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
