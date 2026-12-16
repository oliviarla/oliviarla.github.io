// Hero paw trail: prints stamp one at a time and recede toward the upper right (spec §9).
// Pure layout and timing; PawTrail.vue does the DOM and animation.

export interface PawOptions { size: number; step: number } // size: scale (1 = normal); step: seconds between prints
export const PAW_DEFAULTS: PawOptions = { size: 1, step: 0.34 }
export const HOLD_STEPS = 7 // a print stays fully visible for 7 steps
export const FADE_STEPS = 2 // then fades out over 2 steps
export const PRESS_S = 0.16 // the press squash takes 0.16s
export const STILL_OPACITY = 0.9

/** A left paw, toes up, in a 100×100 box: a three-lobed pad and four toes, the outer toe lowest. */
export const PAW_PATH =
  '<path d="M50 47C57 47 63 52 68 58C74 64 80 70 80 77C80 83 75 86 70 84C67 83 64 84 62 86C59 90 54 92 49 91C44 90 40 87 38 84C35 86 30 87 26 84C21 80 21 73 26 67C31 59 41 47 50 47Z"/>' +
  '<ellipse cx="19" cy="47" rx="10" ry="12.5" transform="rotate(-25 19 47)"/>' +
  '<ellipse cx="37" cy="26" rx="11" ry="14" transform="rotate(-10 37 26)"/>' +
  '<ellipse cx="62" cy="23" rx="11" ry="14.5" transform="rotate(8 62 23)"/>' +
  '<ellipse cx="82" cy="40" rx="10" ry="13" transform="rotate(25 82 40)"/>'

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

/** Inner markup of print i's <svg viewBox="0 0 100 100">: its own ink, and the paw mirrored for a right foot. */
export function pawSvg(i: number, p: PawPrint): string {
  const id = `pf-paw-ink-${i}`
  const mirror = p.left ? '' : ' transform="matrix(-1 0 0 1 100 0)"'
  return `<defs>${pawInk(id, 7 + i * 3, p.size)}</defs><g fill="currentColor" filter="url(#${id})"${mirror}>${PAW_PATH}</g>`
}

export type PawMode = 'wide' | 'mid' | 'narrow'
export interface PawModeSpec { s0: number; n: number; r: number; p0: [number, number]; p1: [number, number] }
export const PAW_MODES: Record<PawMode, PawModeSpec> = {
  wide: { s0: 108, n: 8, r: 0.8, p0: [0.6, 0.8], p1: [0.92, 0.17] }, // beside the title, rising from the bottom
  mid: { s0: 88, n: 8, r: 0.8, p0: [0.3, 0.46], p1: [0.9, 0.17] }, // above the title
  narrow: { s0: 64, n: 7, r: 0.78, p0: [0.2, 0.4], p1: [0.9, 0.16] }, // above the title, phone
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
