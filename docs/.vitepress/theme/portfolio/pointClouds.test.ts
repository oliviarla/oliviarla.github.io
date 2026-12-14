import { expect, it } from 'vitest'
import { makeShape, POINT_COUNTS, projectPoints } from './pointClouds'

it('makes the prototype point counts deterministically', () => {
  for (const k of ['sphere', 'torus', 'wave', 'lattice'] as const) {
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
