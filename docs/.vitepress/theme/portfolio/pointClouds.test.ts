import { expect, it } from 'vitest'
import { makeShape, POINT_COUNTS, projectPoints } from './pointClouds'

it('makes the prototype point counts deterministically', () => {
  for (const k of ['sphere', 'torus', 'wave', 'lattice', 'cylinder'] as const) {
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
