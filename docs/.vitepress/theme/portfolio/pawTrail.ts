// Hero paw trail: prints stamp one at a time and recede toward the upper right (spec §9).
// Pure layout and timing; PawTrail.vue does the DOM and animation.

export interface PawOptions { size: number; step: number } // size: scale (1 = normal); step: seconds between prints
export const PAW_DEFAULTS: PawOptions = { size: 1, step: 0.34 }
export const HOLD_STEPS = 7 // a print stays fully visible for 7 steps
export const FADE_STEPS = 2 // then fades out over 2 steps
export const PRESS_S = 0.16 // the press squash takes 0.16s
export const STILL_OPACITY = 0.9

/** Inner markup of the 100×100 paw (one pad, four toes), from design/prototype/paw-trail.html. */
export const PAW_PATH =
  '<path fill="currentColor" d="M50 93c-15 0-27-7-27-19 0-11 11-22 27-22s27 11 27 22c0 12-12 19-27 19z"/>' +
  '<ellipse fill="currentColor" cx="19" cy="47" rx="9.5" ry="12" transform="rotate(-24 19 47)"/>' +
  '<ellipse fill="currentColor" cx="38" cy="27" rx="10" ry="13" transform="rotate(-8 38 27)"/>' +
  '<ellipse fill="currentColor" cx="62" cy="27" rx="10" ry="13" transform="rotate(8 62 27)"/>' +
  '<ellipse fill="currentColor" cx="81" cy="47" rx="9.5" ry="12" transform="rotate(24 81 47)"/>'

export type PawMode = 'wide' | 'mid' | 'narrow'
export interface PawModeSpec { s0: number; n: number; r: number; p0: [number, number]; p1: [number, number] }
export const PAW_MODES: Record<PawMode, PawModeSpec> = {
  wide: { s0: 108, n: 8, r: 0.8, p0: [0.6, 0.8], p1: [0.92, 0.17] }, // beside the title, rising from the bottom
  mid: { s0: 88, n: 8, r: 0.8, p0: [0.3, 0.46], p1: [0.9, 0.17] }, // above the title
  narrow: { s0: 64, n: 7, r: 0.78, p0: [0.2, 0.4], p1: [0.9, 0.16] }, // above the title, phone
}

export interface PawPrint { x: number; y: number; size: number; rot: number; delay: number }
export interface PawLayout { mode: PawMode; period: number; prints: PawPrint[] }
export interface StampFrame { offset: number; opacity: number; scale: number }

const WOBBLE = [3, -4, 2, -2, 4, -3]

/** Print centers (px from the hero's top-left), sizes, rotations and delays for a hero of this size. */
export function pawLayout(width: number, height: number, opts: Partial<PawOptions> = {}): PawLayout {
  const { size, step } = { ...PAW_DEFAULTS, ...opts }
  const cw = Math.min(width, 1440)
  const cx = (width - cw) / 2
  const mode: PawMode = width <= 640 ? 'narrow' : cw < 1200 ? 'mid' : 'wide'
  const m = PAW_MODES[mode]
  const sizes = Array.from({ length: m.n }, (_, i) => m.s0 * size * m.r ** i)
  const sx = cx + m.p0[0] * cw, sy = m.p0[1] * height
  const ex = cx + m.p1[0] * cw, ey = m.p1[1] * height
  const L = Math.hypot(ex - sx, ey - sy)
  const ux = (ex - sx) / L, uy = (ey - sy) / L
  const gaps = sizes.slice(1).map((s, i) => (s + sizes[i]) / 2) // spacing follows print size
  const k = L / gaps.reduce((a, b) => a + b, 0) // so the last trail point lands on the end point
  const heading = (Math.atan2(uy, ux) * 180) / Math.PI + 90 // toes point along the path
  let d = 0
  const prints = sizes.map((s, i) => {
    if (i > 0) d += gaps[i - 1] * k
    const off = (i % 2 === 0 ? 1 : -1) * s * 0.5 // even = left foot, to the left of the walk
    return { x: sx + ux * d + uy * off, y: sy + uy * d - ux * off, size: s, rot: heading + WOBBLE[i % 6], delay: i * step }
  })
  return { mode, period: m.n * step + HOLD_STEPS * step * 0.5 + 1.0, prints }
}

/** One print's cycle: press in (big → squashed → normal), hold, fade, stay hidden until the next walk. */
export function stampFrames(period: number, step: number): StampFrame[] {
  return [
    { offset: 0, opacity: 0, scale: 1.35 },
    { offset: (PRESS_S * 0.6) / period, opacity: 0.92, scale: 0.86 },
    { offset: PRESS_S / period, opacity: 0.9, scale: 1 },
    { offset: (HOLD_STEPS * step) / period, opacity: 0.9, scale: 1 },
    { offset: ((HOLD_STEPS + FADE_STEPS) * step) / period, opacity: 0, scale: 1 },
    { offset: 1, opacity: 0, scale: 1 },
  ]
}
