import { expect, it } from 'vitest'
import { KOREAN_FONT, SITE_FONT_HEAD, withPortfolioHead } from './portfolioHead.mjs'

const metas = (head: any[], name: string) => head.filter(([t, a]) => t === 'meta' && a.name === name)

it('gives portfolio pages Bodoni and og tags, and leaves theme-color and the shared fonts to the site head', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 'Minkyeong Kim — Server Engineer', description: 'd' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  expect(metas(head, 'theme-color')).toEqual([]) // in config.head, above the mode script (final review, 2026-12-22)
  const sheets = head.filter(([t, a]: any) => t === 'link' && a.rel === 'stylesheet').map(([, a]: any) => a.href)
  // Bodoni Moda 400 in two cuts: italic for the hero's "Server Engineer", upright for the other titles (user, 2026-12-21).
  expect(sheets).toEqual(['https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=swap'])
  expect(head).toContainEqual(['meta', { property: 'og:title', content: 'Minkyeong Kim — Server Engineer' }])
  expect(head).toContainEqual(['meta', { property: 'og:type', content: 'website' }])
})

it('gives a portfolio page that names ogImage a link-preview picture: absolute URL, its size and alt, and a large card', () => {
  // Without og:image, messengers took the first big picture on the home page, the SaaS diagram (user, 2026-12-22).
  const pd: any = { frontmatter: { layout: 'portfolio', title: 'Minkyeong Kim — Server Engineer', description: 'd', ogImage: '/images/og/home.jpg' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  expect(head).toContainEqual(['meta', { property: 'og:image', content: 'https://oliviarla.github.io/images/og/home.jpg' }])
  expect(head).toContainEqual(['meta', { property: 'og:image:width', content: '1200' }])
  expect(head).toContainEqual(['meta', { property: 'og:image:height', content: '630' }])
  expect(head).toContainEqual(['meta', { property: 'og:image:alt', content: 'Minkyeong Kim — Server Engineer' }])
  expect(head).toContainEqual(['meta', { name: 'twitter:card', content: 'summary_large_image' }])
})

it('gives no og:image to a portfolio page without ogImage, or to a docs page', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd' } }
  withPortfolioHead(pd)
  expect(JSON.stringify(pd.frontmatter.head)).not.toMatch(/og:image|twitter:card/)
  const doc: any = { frontmatter: { ogImage: '/images/og/home.jpg' } }
  withPortfolioHead(doc)
  expect(doc.frontmatter.head).toEqual([])
})

it('adds nothing to docs pages: they get everything from the site head', () => {
  const pd: any = { frontmatter: {} }
  withPortfolioHead(pd)
  expect(pd.frontmatter.head).toEqual([])
})

it('drops stray copies of the shared tags from a page\'s own head', () => {
  const pd: any = { frontmatter: { head: [['meta', { name: 'theme-color', content: '#123456' }], ['link', { rel: 'stylesheet', href: KOREAN_FONT }]] } }
  withPortfolioHead(pd)
  expect(pd.frontmatter.head).toEqual([])
})

it('gives every page one shared font head: Geist to 600, Geist Mono and Wanted Sans, but no Bodoni and no Noto', () => {
  const sheets = SITE_FONT_HEAD.filter(([t, a]: any) => t === 'link' && a.rel === 'stylesheet').map(([, a]: any) => a.href)
  expect(sheets).toEqual([
    'https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=Geist+Mono:wght@400&display=swap',
    'https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.css',
  ])
  expect(SITE_FONT_HEAD).toContainEqual(['link', { rel: 'preconnect', href: 'https://cdn.jsdelivr.net', crossorigin: '' }])
  expect(JSON.stringify(SITE_FONT_HEAD)).not.toMatch(/Bodoni|Noto|Inter/)
})

it('is idempotent', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd', ogImage: '/images/og/home.jpg' } }
  withPortfolioHead(pd); const once = JSON.stringify(pd.frontmatter.head)
  withPortfolioHead(pd)
  expect(JSON.stringify(pd.frontmatter.head)).toBe(once)
  const doc: any = { frontmatter: {} }
  withPortfolioHead(doc); const docOnce = JSON.stringify(doc.frontmatter.head)
  withPortfolioHead(doc)
  expect(JSON.stringify(doc.frontmatter.head)).toBe(docOnce)
})
