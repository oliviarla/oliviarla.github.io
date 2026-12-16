import { describe, expect, it } from 'vitest'
import { PAW_LEFT, PAW_RIGHT, pawLayout, pawSvg, stampFrames } from './pawTrail'

it('walks from beside the title toward the upper right on wide screens', () => {
  const l = pawLayout(1440, 615)
  expect(l.mode).toBe('wide'); expect(l.prints).toHaveLength(8); expect(l.period).toBeCloseTo(4.91)
  const [a, z] = [l.prints[0], l.prints[7]]
  expect(a.size).toBe(162); expect(a.x).toBeCloseTo(811.87, 1); expect(a.y).toBeCloseTo(430.0, 1)
  expect(z.size).toBeCloseTo(33.97, 1); expect(z.x).toBeCloseTo(1335.73, 1); expect(z.y).toBeCloseTo(117.55, 1)
})
it('keeps the trail inside the 1440 content box on very wide screens', () => {
  expect(pawLayout(1920, 615).prints[0].x).toBeCloseTo(1051.87, 1) // 240px further right than at 1440
})
it('goes above the title below 1200px and on phones', () => {
  const mid = pawLayout(1024, 615)
  expect(mid.mode).toBe('mid'); expect(mid.prints[0].size).toBe(132); expect(mid.prints[0].y).toBeCloseTo(219.52, 1)
  const ph = pawLayout(390, 680)
  expect(ph.mode).toBe('narrow'); expect(ph.prints).toHaveLength(7); expect(ph.period).toBeCloseTo(4.57)
  expect(ph.prints[0].size).toBe(96); expect(ph.prints[6].size).toBeCloseTo(21.62, 1)
  expect(ph.prints[0].x).toBeCloseTo(67.9, 1) // starts at 24% so a 96px print clears a 360px screen's edge
  expect(pawLayout(1199, 615).mode).toBe('mid'); expect(pawLayout(1200, 615).mode).toBe('wide')
})
it('shrinks and tightens every step, alternates feet and points up-right', () => {
  const p = pawLayout(1440, 615).prints
  for (let i = 1; i < p.length; i++) {
    expect(p[i].size).toBeLessThan(p[i - 1].size)
    expect(p[i].y).toBeLessThan(p[i - 1].y + p[i - 1].size) // keeps climbing (allowing the foot offset)
    expect(p[i].delay).toBeCloseTo(i * 0.34)
  }
  for (const q of p) { expect(q.rot).toBeGreaterThan(40); expect(q.rot).toBeLessThan(60) }
})
it('keeps every print inside the hero at every width', () => {
  for (const [w, h] of [[360, 680], [390, 680], [640, 680], [641, 615], [768, 615], [1024, 615], [1199, 615], [1200, 615], [1440, 615], [1920, 615]])
    for (const q of pawLayout(w, h).prints) {
      expect(q.x).toBeGreaterThanOrEqual(q.size / 2); expect(q.x).toBeLessThanOrEqual(w - q.size / 2)
      expect(q.y).toBeGreaterThanOrEqual(q.size / 2); expect(q.y).toBeLessThanOrEqual(h - q.size / 2)
    }
})
it('steps left, right, left… starting with the left foot', () => {
  expect(pawLayout(1440, 615).prints.map((p) => p.left)).toEqual([true, false, true, false, true, false, true, false])
})
describe('ink', () => {
  const prints = pawLayout(1440, 615).prints
  const svgs = prints.map((p, i) => pawSvg(i, p))
  const attr = (s: string, re: RegExp) => s.match(re)?.[1]
  it('gives each print its own filter, used by its own paw', () => {
    const ids = svgs.map((s) => attr(s, /<filter id="([^"]+)"/))
    expect(new Set(ids).size).toBe(prints.length)
    svgs.forEach((s, i) => expect(s).toContain(`filter="url(#${ids[i]})"`))
  })
  it('gives each print its own grain, sized in screen pixels rather than paw units', () => {
    const grain = svgs.map((s) => s.match(/<feTurbulence[^>]*result="grain"[^>]*>/)![0])
    expect(new Set(grain.map((g) => attr(g, /seed="(\d+)"/))).size).toBe(prints.length)
    const perPx = grain.map((g, i) => Number(attr(g, /baseFrequency="([\d.]+)"/)) / prints[i].size)
    for (const f of perPx) expect(f).toBeCloseTo(perPx[0], 4)
  })
  it('draws each foot from its own print in the photo, not a mirror, and inks in the paw colour', () => {
    svgs.forEach((s, i) => {
      expect(s.includes(PAW_LEFT)).toBe(prints[i].left)
      expect(s.includes(PAW_RIGHT)).toBe(!prints[i].left)
      expect(s).not.toContain('matrix(-1')
      expect(s).toContain('flood-color="currentColor"')
    })
  })
})
it('traces five pads per paw, a big pad and four toes, inside the 100×100 box', () => {
  for (const paw of [PAW_LEFT, PAW_RIGHT]) {
    expect(paw.match(/<path /g)).toHaveLength(5)
    const nums = paw.match(/d="[^"]*"/g)!.join(' ').match(/-?\d+(\.\d+)?/g)!.map(Number)
    for (const n of nums) { expect(n).toBeGreaterThanOrEqual(4); expect(n).toBeLessThanOrEqual(96) }
  }
  expect(PAW_LEFT).not.toBe(PAW_RIGHT)
})
it('scales with the size option', () => { expect(pawLayout(1440, 615, { size: 1.3 }).prints[0].size).toBeCloseTo(210.6) })
it('builds stamp frames with increasing offsets inside [0,1]', () => {
  for (const [w, h] of [[390, 680], [1024, 615], [1440, 615]]) for (const step of [0.24, 0.34, 0.46]) {
    const f = stampFrames(pawLayout(w, h, { step }).period, step)
    expect(f[0]).toEqual({ offset: 0, opacity: 0, scale: 1.35 })
    expect(f.at(-1)).toEqual({ offset: 1, opacity: 0, scale: 1 })
    for (let i = 1; i < f.length; i++) expect(f[i].offset).toBeGreaterThan(f[i - 1].offset)
    expect(f.find((x) => x.scale === 0.86)).toBeTruthy()
  }
})
