// Hero paw trail: prints stamp one at a time and recede toward the upper right (spec §9).
// Pure layout and timing; PawTrail.vue does the DOM and animation.

export interface PawOptions { size: number; step: number } // size: scale (1 = normal); step: seconds between prints
export const PAW_DEFAULTS: PawOptions = { size: 1, step: 0.34 }
export const HOLD_STEPS = 7 // a print stays fully visible for 7 steps
export const FADE_STEPS = 2 // then fades out over 2 steps
export const PRESS_S = 0.16 // the press squash takes 0.16s
export const STILL_OPACITY = 0.9

/**
 * Left and right paws traced from the reference photo of a cat's prints (top left and top right),
 * walking up: a big pad and four toes each, every pad an outline at half the ink's core density.
 * Same scale for both feet, each centred in a 100×100 box; the photo's slight toe-out is kept.
 */
export const PAW_LEFT =
  '<path d="M85.8 71.5 84.8 74.8 83 77.7 80 79.9 76 80.9 72.1 81 69.1 81 67 81.1 65.4 81.5 64 82 62.5 82.4 61.1 82.6 59.6 83.2 57.9 84.3 55.7 86.1 52.4 88.9 48.1 91.4 44 91.8 40.9 90.2 38.7 87.5 37.4 84.3 38.1 80.4 39.9 76.7 40.8 73.9 41.5 71.5 42.5 69.2 43.5 67.1 44.1 65 44.4 62.7 44.9 60.2 45.8 57.7 47.3 55.4 49.2 53.4 51.6 52.1 54.3 51.5 57 51.9 59.6 52.7 61.9 53.9 64 55.3 65.7 56.7 67.3 58.2 69 59.2 71.2 59.9 74.2 60.3 77.9 60.9 81.2 62.5 83.9 65 85.6 68Z"/>' +
  '<path d="M43.7 31.8 44.1 34.4 44.4 37.4 43.7 40.4 41.5 42.6 38.7 43.9 35.9 45 32.9 45.4 30 44.8 27.4 43.3 25.6 41.1 24.3 38.7 23.5 36.4 22.9 34.1 22.4 31.8 22.1 29.4 22.4 26.8 23.3 24.2 24.6 21.4 26.7 18.8 29.6 17.4 32.9 17.7 35.9 18.9 38.2 20.9 39.6 23.5 40.5 25.8 41.7 27.6 43 29.6Z"/>' +
  '<path d="M66.6 22 66.6 24.4 66.3 27 65.5 29.7 63.8 32 61.6 33.9 58.9 35.6 55.8 35.9 52.9 34.9 50.4 33.3 48.8 30.8 48.1 28.2 47.8 25.8 47.4 23.9 46.6 22 45.9 19.7 45.6 17.1 45.9 14.1 47.1 11 49.4 8.8 52.7 8.2 55.8 8.8 58.5 10 60.7 11.8 62.3 13.8 63.6 15.8 64.8 17.7 65.9 19.7Z"/>' +
  '<path d="M86.6 39 87 41.2 87.2 43.7 86.7 46.5 85.1 48.7 82.9 50.5 80.2 51.5 77.3 51.4 74.6 50.6 72.3 49.4 70.3 47.7 68.7 45.8 67.6 43.6 67.5 41.2 67.5 39 67.6 36.7 68.3 34.6 69.2 32.5 70.2 30 71.8 27.5 74.3 26 77.3 25.6 80.2 26.3 82.5 28.1 84.2 30.4 85.1 32.7 85.6 35 86.1 37Z"/>' +
  '<path d="M33.7 60.6 34 63.1 33.5 65.7 32.3 68.1 30.6 70.2 28.3 72 25.7 72.9 22.9 72.7 20.3 71.5 18.3 70.1 16.7 68.3 15.4 66.5 14.5 64.6 14 62.6 13.7 60.6 13.3 58.4 12.8 55.7 12.8 52.6 14.1 49.6 16.8 48 20 48.1 22.9 49.2 25.1 50.7 26.9 52.2 28.5 53.5 30 54.9 31.5 56.4 32.8 58.3Z"/>'
export const PAW_RIGHT =
  '<path d="M55.9 69.9 57.6 72.3 59.8 75.3 61.1 78.9 61.5 82.6 60.8 86.3 58.5 89 55.5 90.9 52.1 92 48.5 92 44.7 89.9 41.6 86.6 39.4 84.2 37.7 82.7 36.2 81.5 34.8 80.8 33.5 80 32.2 79.2 30.9 78.4 29.1 77.8 26.7 77.2 23 76.7 17.6 75.7 13.5 73.3 12 69.9 12.1 66.3 13.4 62.9 16.5 60.4 20.4 58.9 23.3 57.5 25.9 56.4 28.4 55.6 30.7 54.8 32.8 53.9 34.8 52.8 36.9 51.3 39.4 50.1 42.1 49.3 44.9 49.1 47.6 49.9 50.1 51.3 52 53.4 53.3 55.9 54.2 58.5 54.7 61 54.9 63.4 55 65.7 55.1 67.8Z"/>' +
  '<path d="M61.6 21.8 60.6 24 60 26.2 59.2 28.5 57.8 30.6 56.2 32.8 53.9 35.2 50.9 36.3 47.7 35.6 44.9 34.3 42.2 32.7 39.9 30.5 38.6 27.7 38.3 24.7 38.9 21.8 40 19.3 41.2 17.2 42.5 15.1 43.9 13.1 45.8 11.2 48.1 9.8 50.9 8.8 54 8 57.4 8.2 60.3 10 62.1 12.8 62.9 16 62.7 19.1Z"/>' +
  '<path d="M85 32.3 84.4 34.6 83.8 36.8 82.9 39.1 81.4 41.1 79.4 42.6 77.1 44.2 74.4 45.2 71.4 45.2 68.4 44.7 65.4 43.5 63.4 41.1 62.2 38.2 61.9 35.1 63 32.3 64.8 30.1 66.2 28.4 67.3 26.7 68.3 24.6 69.7 22.5 71.7 20.6 74.4 18.8 77.7 17.8 80.9 18.8 83.2 21.2 84.7 24 85.5 26.9 85.5 29.8Z"/>' +
  '<path d="M87.7 60.6 86.4 62.8 85.1 64.7 83.9 66.4 82.5 68.1 81 70 79.1 72 76.5 73.3 73.6 73.3 70.7 72.6 68.3 70.9 66.6 68.5 65.4 65.9 65 63.2 65 60.6 65.4 58 66.8 55.9 68.6 54.2 70.2 52.6 72 51.3 74.2 50.4 76.5 49.5 79.3 48.6 82.4 48.5 85.2 49.8 87.2 52.1 88.4 54.9 88.5 57.8Z"/>' +
  '<path d="M31.1 34.2 31.3 36.4 31 38.6 30.3 40.9 29.1 43.2 27.2 45.1 24.7 46.3 21.9 46.9 19 46.9 16.2 46.2 13.8 44.4 12.3 41.9 11.6 39.2 11.5 36.6 11.8 34.2 12.3 32.1 13.3 30.1 14.6 28.4 15.9 26.8 17.4 24.8 19.3 22.6 21.9 20.5 25.2 19.8 28.1 21.4 29.8 24.3 30.7 27.2 31 29.9 31 32.2Z"/>'

/** Grain features per screen pixel, so a small print is as gritty as a large one. */
const GRAIN_PER_PX = 0.9

/**
 * An ink-stamp filter for one print, like a paw pressed into dirt or snow:
 * rough the outline, soften it into a density that thins toward the edge, vary the pressure,
 * then keep a dot wherever the density beats a fine grain. Nothing is drawn where there is no paw.
 */
export function pawInk(id: string, seed: number, size: number): string {
  const grain = ((GRAIN_PER_PX * size) / 100).toFixed(3)
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-12" y="-12" width="124" height="124" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="${seed}" result="warp"/>` +
    '<feDisplacementMap in="SourceAlpha" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="shape"/>' +
    '<feGaussianBlur in="shape" stdDeviation="2.6" result="soft"/>' +
    `<feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="${seed + 1}" result="lumps"/>` +
    '<feColorMatrix in="lumps" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.125 0 0 0 0.4375" result="press"/>' +
    '<feComposite in="soft" in2="press" operator="arithmetic" k1="0.86" result="density"/>' +
    `<feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="2" seed="${seed + 2}" result="grain"/>` +
    '<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1" result="grainA"/>' +
    '<feComposite in="density" in2="grainA" operator="arithmetic" k2="1" k3="-1" k4="0.46" result="diff"/>' +
    '<feComponentTransfer in="diff" result="dots"><feFuncA type="linear" slope="4" intercept="-2"/></feComponentTransfer>' +
    '<feFlood flood-color="currentColor"/>' +
    '<feComposite in2="dots" operator="in"/>' +
    '</filter>'
}

/** Inner markup of print i's <svg viewBox="0 0 100 100">: its own ink, and the paw for its foot. */
export function pawSvg(i: number, p: PawPrint): string {
  const id = `pf-paw-ink-${i}`
  return `<defs>${pawInk(id, 7 + i * 3, p.size)}</defs><g fill="currentColor" filter="url(#${id})">${p.left ? PAW_LEFT : PAW_RIGHT}</g>`
}

export type PawMode = 'wide' | 'mid' | 'narrow'
export interface PawModeSpec { s0: number; n: number; r: number; p0: [number, number]; p1: [number, number] }
export const PAW_MODES: Record<PawMode, PawModeSpec> = {
  wide: { s0: 162, n: 8, r: 0.8, p0: [0.6, 0.8], p1: [0.92, 0.17] }, // beside the title, rising from the bottom
  mid: { s0: 132, n: 8, r: 0.8, p0: [0.3, 0.46], p1: [0.9, 0.17] }, // above the title
  narrow: { s0: 96, n: 7, r: 0.78, p0: [0.24, 0.4], p1: [0.9, 0.16] }, // above the title, phone; 24% keeps a 96px print off a 360px edge
}

export interface PawPrint { x: number; y: number; size: number; rot: number; delay: number; left: boolean }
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
    const left = i % 2 === 0 // even = left foot, to the left of the walk
    const off = (left ? 1 : -1) * s * 0.5
    return { x: sx + ux * d + uy * off, y: sy + uy * d - ux * off, size: s, rot: heading + WOBBLE[i % 6], delay: i * step, left }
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
