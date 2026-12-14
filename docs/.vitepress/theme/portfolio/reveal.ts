// Pure formulas behind the title rise and the scroll reveal (ported from the prototype).

export const TITLE_STEP = 0.032 // s per character
export const REVEAL_SOFT = 6
export const REVEAL_FLOOR = 0.16

/** Words of a title, each character with its stagger delay counted across the whole title. */
export function splitTitle(text: string, step = TITLE_STEP): { chars: { ch: string; delay: string }[] }[] {
  let ci = 0
  return text.split(' ').map((w) => ({
    chars: Array.from(w).map((ch) => ({ ch, delay: (ci++ * step).toFixed(3) + 's' })),
  }))
}

/** A title counts as seen once its top passes the bottom 10% of the viewport while still on screen. */
export function isTitleInView(top: number, bottom: number, vh: number): boolean {
  return top < vh * 0.9 && bottom > 0
}

/** How far the reader has scrolled through the statement, 0 → 1. */
export function statementProgress(top: number, height: number, vh: number): number {
  return Math.max(0, Math.min(1, (vh * 0.82 - top) / (height + vh * 0.25)))
}

/** Per-character opacity at progress p: characters darken in reading order, never below the floor. */
export function charOpacities(text: string, p: number): { ch: string; o: number }[][] {
  const words = text.split(' ')
  const total = Array.from(text.replace(/ /g, '')).length
  const reveal = p * (total + REVEAL_SOFT)
  let idx = 0
  return words.map((w) =>
    Array.from(w).map((ch) => ({ ch, o: Math.max(REVEAL_FLOOR, Math.min(1, (reveal - idx++) / REVEAL_SOFT)) }))
  )
}
