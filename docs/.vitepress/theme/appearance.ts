/** One dark/light mode for the whole site (portfolio and docs), on <html class="dark">.
 *  It starts dark and remembers exactly what the visitor picked: never the device setting, and not
 *  VitePress's own key, which stores "auto" and would follow the device (user, 2026-12-21). */
export const APPEARANCE_KEY = 'mk-appearance'
export const THEME_COLORS = { dark: '#090909', light: '#ffffff' } as const
export const APPEARANCE_EVENT = 'mk-appearance-change'

const THEME_COLOR_META = 'meta[name="theme-color"]'

/** Runs in <head> before the first paint. Everything is in try/catch: blocked storage still means dark.
 *  config.head puts the theme-color meta just above it, so a light visitor's browser bar turns white at once.
 *  Pages ship with <html class="dark"> (config.transformHtml) so they are dark without JavaScript too;
 *  this takes it off for a light visitor. */
export const APPEARANCE_SCRIPT = `;(() => {
  var light = false
  try { light = localStorage.getItem('${APPEARANCE_KEY}') === 'light' } catch (e) {}
  if (light) {
    document.documentElement.classList.remove('dark')
    var m = document.querySelector('${THEME_COLOR_META}')
    if (m) m.content = '${THEME_COLORS.light}'
  } else document.documentElement.classList.add('dark')
})()`

export function isDark(doc: Document = document): boolean {
  return doc.documentElement.classList.contains('dark')
}

/** Applies a mode now and remembers it. Storage errors are ignored, so the switch still works for the session. */
export function setAppearance(dark: boolean, win: Window & typeof globalThis = window): void {
  const doc = win.document
  doc.documentElement.classList.toggle('dark', dark)
  try { win.localStorage.setItem(APPEARANCE_KEY, dark ? 'dark' : 'light') } catch {}
  const meta = doc.querySelector<HTMLMetaElement>(THEME_COLOR_META)
  if (meta) meta.content = dark ? THEME_COLORS.dark : THEME_COLORS.light
  win.dispatchEvent(new win.CustomEvent(APPEARANCE_EVENT, { detail: { dark } }))
}
