import { describe, expect, it, vi } from 'vitest'
import { APPEARANCE_KEY, APPEARANCE_SCRIPT, THEME_COLORS, isDark, setAppearance } from './appearance'

// The site starts dark and remembers exactly what the visitor picked (user, 2026-12-21).
function fakeDoc() {
  const classes = new Set<string>()
  const meta = { content: THEME_COLORS.dark }
  const listeners: Record<string, (() => void)[]> = {}
  const doc: any = {
    documentElement: {
      classList: {
        add: (c: string) => void classes.add(c),
        remove: (c: string) => void classes.delete(c),
        toggle: (c: string, force?: boolean) => ((force ?? !classes.has(c)) ? classes.add(c) : classes.delete(c), classes.has(c)),
        contains: (c: string) => classes.has(c),
      },
    },
    querySelector: (sel: string) => (sel.includes('theme-color') ? meta : null),
    addEventListener: (type: string, fn: () => void) => void (listeners[type] ??= []).push(fn),
  }
  return { doc, classes, meta, fire: (type: string) => listeners[type]?.forEach((f) => f()) }
}
function fakeStorage(init: Record<string, string> = {}, throws = false) {
  const map = new Map(Object.entries(init))
  return {
    map,
    getItem: (k: string) => { if (throws) throw new Error('blocked'); return map.get(k) ?? null },
    setItem: (k: string, v: string) => { if (throws) throw new Error('blocked'); map.set(k, v) },
  }
}
const runScript = (doc: unknown, storage: unknown) => new Function('document', 'localStorage', APPEARANCE_SCRIPT)(doc, storage)

describe('the head script', () => {
  it('starts dark with nothing stored', () => {
    const d = fakeDoc()
    runScript(d.doc, fakeStorage())
    expect(d.classes.has('dark')).toBe(true)
  })
  it("stays light only for 'light', and retints the browser bar at once (the meta sits above the script)", () => {
    const d = fakeDoc()
    runScript(d.doc, fakeStorage({ [APPEARANCE_KEY]: 'light' }))
    expect(d.classes.has('dark')).toBe(false)
    expect(d.meta.content).toBe('#ffffff') // no DOMContentLoaded: that waits for every module script, a black bar until then
  })
  it('ignores the old VitePress setting', () => {
    for (const old of ['light', 'auto']) {
      const d = fakeDoc()
      runScript(d.doc, fakeStorage({ 'vitepress-theme-appearance': old }))
      expect(d.classes.has('dark'), old).toBe(true)
    }
  })
  it('takes off the dark class the page ships with for a light visitor (2026-12-22)', () => {
    const d = fakeDoc()
    d.classes.add('dark') // every built page has <html class="dark">
    runScript(d.doc, fakeStorage({ [APPEARANCE_KEY]: 'light' }))
    expect(d.classes.has('dark')).toBe(false)
  })
  it('never asks the device for its colour scheme (user, 2026-12-21: always starts dark)', () => {
    expect(APPEARANCE_SCRIPT).not.toMatch(/matchMedia|prefers-color-scheme/)
  })
  it('survives storage that throws', () => {
    const d = fakeDoc()
    expect(() => runScript(d.doc, fakeStorage({}, true))).not.toThrow()
    expect(d.classes.has('dark')).toBe(true)
  })
})

describe('setAppearance', () => {
  const fakeWin = (throws = false) => {
    const d = fakeDoc()
    d.classes.add('dark')
    const storage = fakeStorage({}, throws)
    const dispatchEvent = vi.fn()
    class CustomEvent { constructor(public type: string, init?: { detail?: unknown }) { (this as any).detail = init?.detail } }
    return { d, storage, dispatchEvent, win: { document: d.doc, localStorage: storage, dispatchEvent, CustomEvent } as any }
  }
  it('switches to light: class, storage, theme-color and one event', () => {
    const w = fakeWin()
    setAppearance(false, w.win)
    expect(w.d.classes.has('dark')).toBe(false)
    expect(isDark(w.d.doc)).toBe(false)
    expect(w.storage.map.get(APPEARANCE_KEY)).toBe('light')
    expect(w.d.meta.content).toBe('#ffffff')
    expect(w.dispatchEvent).toHaveBeenCalledTimes(1)
    expect(w.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: 'mk-appearance-change', detail: { dark: false } })
  })
  it('switches back to dark', () => {
    const w = fakeWin()
    setAppearance(false, w.win)
    setAppearance(true, w.win)
    expect(isDark(w.d.doc)).toBe(true)
    expect(w.storage.map.get(APPEARANCE_KEY)).toBe('dark')
    expect(w.d.meta.content).toBe('#090909')
  })
  it('still switches for the session when storage throws', () => {
    const w = fakeWin(true)
    expect(() => setAppearance(false, w.win)).not.toThrow()
    expect(w.d.classes.has('dark')).toBe(false)
    expect(w.d.meta.content).toBe('#ffffff')
  })
})
