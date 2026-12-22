import { expect, it } from 'vitest'

const TAU = Math.PI * 2
import { HEXAGON, makeShape, NETWORK, POINT_COUNTS, projectPoints } from './pointClouds'

it('makes the prototype point counts deterministically', () => {
  for (const k of ['sphere', 'torus', 'wave', 'lattice', 'cylinder', 'network', 'hexagon'] as const) {
    const a = makeShape(k), b = makeShape(k)
    expect(a.length).toBe(POINT_COUNTS[k] * 3)
    expect(Array.from(a)).toEqual(Array.from(b))
  }
})
it('projects into bounds with normalized depth', () => {
  const base = makeShape('torus'), out = new Float32Array(base.length)
  projectPoints(base, 'torus', 1.7, out)
  for (let i = 0; i < out.length; i += 3) {
    expect(Math.abs(out[i])).toBeLessThanOrEqual(1.6); expect(Math.abs(out[i + 1])).toBeLessThanOrEqual(1.6)
    expect(out[i + 2]).toBeGreaterThanOrEqual(0); expect(out[i + 2]).toBeLessThanOrEqual(1)
  }
})
it('draws the DB cylinder as a lid over three sections split by rim lines, lid drawn on top (2026-12-22)', () => {
  const a = makeShape('cylinder'), pts = []
  for (let i = 0; i < a.length; i += 3) pts.push({ r: Math.hypot(a[i], a[i + 2]), y: a[i + 1] })
  const R = Math.max(...pts.map((p) => p.r)), ys = pts.map((p) => p.y), lo = Math.min(...ys), hi = Math.max(...ys)
  // Rim lines: heights where many wall points share one y. Four of them, evenly spaced: top, two dividers, bottom.
  const count = new Map<number, number>()
  for (const p of pts) if (R - p.r < 1e-4) count.set(p.y, (count.get(p.y) ?? 0) + 1)
  const rims = [...count].filter(([, c]) => c >= 80).map(([y]) => y).sort((x, y) => x - y)
  expect(rims.length).toBe(4)
  const step = (hi - lo) / 3
  rims.forEach((y, k) => expect(y).toBeCloseTo(lo + k * step, 5))
  // A filled lid at the low-y end, which the canvas draws at the top (its y axis points down).
  const lid = pts.map((p, i) => ({ ...p, i })).filter((p) => p.y === lo && p.r < R * 0.9)
  expect(lid.length).toBeGreaterThan(100)
  const out = new Float32Array(a.length)
  projectPoints(a, 'cylinder', 0, out)
  const meanY = (idx: number[]) => idx.reduce((s, i) => s + out[i * 3 + 1], 0) / idx.length
  expect(meanY(lid.map((p) => p.i))).toBeLessThan(meanY(pts.map((_, i) => i)) - 0.3)
  // Seen from above enough that the lid is an open ellipse, not a thin band.
  const span = (k: number) => { const v = lid.map((p) => out[p.i * 3 + k]); return Math.max(...v) - Math.min(...v) }
  expect(span(1) / span(0)).toBeGreaterThan(0.3)
  // Taller than wide enough to read as a can, and inside the unit-ish radius the projection expects.
  expect(hi - lo).toBeGreaterThan(R * 1.8)
  for (const p of pts) expect(Math.hypot(p.r, p.y)).toBeLessThan(1)
})
it('draws Distributed Systems as servers and databases joined by lines (user, 2026-12-22)', () => {
  const { nodes, edges } = NETWORK
  // Five or six components, both kinds, every one wired to at least two others, all one network.
  expect(nodes.length).toBeGreaterThanOrEqual(5); expect(nodes.length).toBeLessThanOrEqual(6)
  for (const k of ['server', 'db'] as const) expect(nodes.filter((n) => n.kind === k).length, k).toBeGreaterThanOrEqual(2)
  const deg = nodes.map((_, i) => edges.filter(([a, b]) => a === i || b === i).length)
  for (const d of deg) expect(d).toBeGreaterThanOrEqual(2)
  const seen = new Set([0]); for (let grew = true; grew;) { grew = false; for (const [a, b] of edges) if (seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); grew = true } }
  expect(seen.size).toBe(nodes.length)
  // Every point is part of a component (a box or a can) or lies on one of the lines between two of them.
  const inside = (n: (typeof nodes)[number], x: number, y: number, z: number) => {
    const dx = x - n.x, dy = y - n.y, dz = z - n.z, e = 1e-4
    if (Math.abs(dy) > n.hy + e) return false
    return n.kind === 'server' ? Math.abs(dx) <= n.hx + e && Math.abs(dz) <= n.hz + e : Math.hypot(dx, dz) <= n.r + e
  }
  const onEdge = (x: number, y: number, z: number) => edges.findIndex(([a, b]) => {
    const A = nodes[a], B = nodes[b], v = [B.x - A.x, B.y - A.y, B.z - A.z], w = [x - A.x, y - A.y, z - A.z]
    const t = (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)
    return t > 0 && t < 1 && Math.hypot(w[0] - t * v[0], w[1] - t * v[1], w[2] - t * v[2]) < 1e-4
  })
  const a = makeShape('network'), perEdge = edges.map(() => 0), perNode = nodes.map(() => 0)
  for (let i = 0; i < a.length; i += 3) {
    const [x, y, z] = [a[i], a[i + 1], a[i + 2]]
    const n = nodes.findIndex((nd) => inside(nd, x, y, z))
    if (n >= 0) { perNode[n]++; continue }
    const e = onEdge(x, y, z)
    expect(e, `point ${i / 3} is on no component and no line`).toBeGreaterThanOrEqual(0)
    perEdge[e]++
    expect(Math.hypot(x, y, z)).toBeLessThan(1.1)
  }
  for (const c of perNode) expect(c).toBeGreaterThan(80) // enough dots to read as a box or a can
  for (const c of perEdge) expect(c).toBeGreaterThanOrEqual(6) // every line is visible outside the components
  for (let i = 0; i < a.length; i += 3) expect(Math.hypot(a[i], a[i + 1], a[i + 2])).toBeLessThan(1.1)
  // From every angle of the turn, no two components sit on top of each other on screen.
  const centers = Float32Array.from(nodes.flatMap((n) => [n.x, n.y, n.z])), out = new Float32Array(centers.length)
  let closest = Infinity
  for (let k = 0; k < 72; k++) {
    projectPoints(centers, 'network', (k / 72) * (TAU / 0.27), out)
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      closest = Math.min(closest, Math.hypot(out[i * 3] - out[j * 3], out[i * 3 + 1] - out[j * 3 + 1]))
    }
  }
  expect(closest).toBeGreaterThan(0.3) // about one component wide
})
it('draws Software Architecture as a thick hexagon slab with a bevelled face (user, 2026-12-22)', () => {
  const { r, inner, half, turn } = HEXAGON // circumradius, inner outline scale, half thickness, in-plane turn
  const a = makeShape('hexagon'), pts = []
  for (let i = 0; i < a.length; i += 3) pts.push([a[i], a[i + 1], a[i + 2]])
  // Distance from the centre to a regular hexagon's edge in direction th (apothem / cos of the offset from the edge normal).
  const edgeAt = (th: number, R: number) => { const off = ((((th - turn) % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6; return (R * Math.cos(Math.PI / 6)) / Math.cos(off) }
  const onOutline = (p: number[], R: number) => Math.abs(Math.hypot(p[0], p[1]) - edgeAt(Math.atan2(p[1], p[0]) + Math.PI / 2, R)) < 1e-3
  for (const p of pts) {
    expect(Math.abs(p[2])).toBeLessThanOrEqual(half + 1e-4) // a slab
    expect(Math.hypot(p[0], p[1])).toBeLessThanOrEqual(edgeAt(Math.atan2(p[1], p[0]) + Math.PI / 2, r) + 1e-3) // inside the hexagon
  }
  const front = pts.filter((p) => Math.abs(p[2] + half) < 1e-4), back = pts.filter((p) => Math.abs(p[2] - half) < 1e-4)
  expect(front.filter((p) => onOutline(p, r)).length, 'front rim').toBeGreaterThan(100)
  expect(front.filter((p) => onOutline(p, r * inner)).length, 'bevel line').toBeGreaterThan(80)
  expect(back.filter((p) => onOutline(p, r)).length, 'back rim').toBeGreaterThan(100)
  expect(front.filter((p) => Math.hypot(p[0], p[1]) < r * inner * 0.8).length, 'face fill').toBeGreaterThan(60)
  // Held still (reduced motion), it shows a three-quarter view like the picture: neither flat on nor edge-on.
  const out = new Float32Array(a.length)
  projectPoints(a, 'hexagon', 0, out)
  const xs = [], ys = []
  for (let i = 0; i < out.length; i += 3) { xs.push(out[i]); ys.push(out[i + 1]) }
  const ratio = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
  expect(ratio).toBeGreaterThan(0.5); expect(ratio).toBeLessThan(0.85)
})
