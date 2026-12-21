import { expect, it } from 'vitest'
import { withPortfolioHead } from './portfolioHead.mjs'

const metas = (head: any[], name: string) => head.filter(([t, a]) => t === 'meta' && a.name === name)

it('gives portfolio pages a dark theme-color, fonts and og tags', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 'Minkyeong Kim — Server Engineer', description: 'd' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  expect(metas(head, 'theme-color')).toEqual([['meta', { name: 'theme-color', content: '#090909' }]]) // polar.sh black (2026-12-20)
  expect(head.some(([t, a]: any) => t === 'link' && a.rel === 'stylesheet' && a.href.startsWith('https://fonts.googleapis.com/css2?family=Geist'))).toBe(true)
  expect(JSON.stringify(head)).toContain('Geist+Mono')
  // Bodoni Moda 400 in two cuts: italic for the hero's "Server Engineer", upright for the other titles (user, 2026-12-21).
  expect(JSON.stringify(head)).toContain('Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400')
  expect(JSON.stringify(head)).not.toMatch(/Inter/)
  expect(head).toContainEqual(['meta', { property: 'og:title', content: 'Minkyeong Kim — Server Engineer' }])
  expect(head).toContainEqual(['meta', { property: 'og:type', content: 'website' }])
})

it('loads Wanted Sans for Hangul and no Noto face on portfolio pages', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  const sheets = head.filter(([t, a]: any) => t === 'link' && a.rel === 'stylesheet').map(([, a]: any) => a.href)
  expect(sheets).toContain('https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.css')
  expect(sheets.join(' ')).not.toMatch(/Noto/)
  expect(head).toContainEqual(['link', { rel: 'preconnect', href: 'https://cdn.jsdelivr.net', crossorigin: '' }])
})

it('gives docs pages the same dark theme-color as the portfolio, which the mode script retints in light', () => {
  const pd: any = { frontmatter: {} }
  withPortfolioHead(pd)
  expect(metas(pd.frontmatter.head, 'theme-color')).toEqual([['meta', { name: 'theme-color', content: '#090909' }]])
})

it('gives docs pages the portfolio fonts too: Geist to 600 for bold, Geist Mono and Wanted Sans, but no Bodoni (2026-12-21)', () => {
  const pd: any = { frontmatter: {} }
  withPortfolioHead(pd)
  const sheets = pd.frontmatter.head.filter(([t, a]: any) => t === 'link' && a.rel === 'stylesheet').map(([, a]: any) => a.href)
  const geist = sheets.find((h: string) => h.startsWith('https://fonts.googleapis.com/css2?family=Geist'))
  expect(geist).toContain('family=Geist:wght@300..600')
  expect(geist).toContain('Geist+Mono')
  expect(geist).not.toContain('Bodoni')
  expect(sheets).toContain('https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.css')
  expect(JSON.stringify(pd.frontmatter.head)).not.toContain('og:type') // og tags stay portfolio-only
})

it('still gives the portfolio Bodoni, with Geist to 600', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd' } }
  withPortfolioHead(pd)
  const s = JSON.stringify(pd.frontmatter.head)
  expect(s).toContain('family=Geist:wght@300..600')
  expect(s).toContain('Bodoni+Moda')
})

it('is idempotent', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd' } }
  withPortfolioHead(pd); const once = JSON.stringify(pd.frontmatter.head)
  withPortfolioHead(pd)
  expect(JSON.stringify(pd.frontmatter.head)).toBe(once)
  const doc: any = { frontmatter: {} }
  withPortfolioHead(doc); const docOnce = JSON.stringify(doc.frontmatter.head)
  withPortfolioHead(doc)
  expect(JSON.stringify(doc.frontmatter.head)).toBe(docOnce)
})
