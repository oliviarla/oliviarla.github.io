import { expect, it } from 'vitest'
import { withPortfolioHead } from './portfolioHead.mjs'

const metas = (head: any[], name: string) => head.filter(([t, a]) => t === 'meta' && a.name === name)

it('gives portfolio pages a light theme-color, fonts and og tags', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 'Minkyeong Kim — Server Engineer', description: 'd' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  expect(metas(head, 'theme-color')).toEqual([['meta', { name: 'theme-color', content: '#f6f4f0' }]])
  expect(head.some(([t, a]: any) => t === 'link' && a.rel === 'stylesheet' && a.href.startsWith('https://fonts.googleapis.com/css2?family=Bodoni+Moda'))).toBe(true)
  expect(head).toContainEqual(['meta', { property: 'og:title', content: 'Minkyeong Kim — Server Engineer' }])
  expect(head).toContainEqual(['meta', { property: 'og:type', content: 'website' }])
})

it('keeps docs pages on the docs theme-color with no extra tags', () => {
  const pd: any = { frontmatter: {} }
  withPortfolioHead(pd)
  expect(pd.frontmatter.head).toEqual([['meta', { name: 'theme-color', content: '#438bffff' }]])
})

it('is idempotent', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 't', description: 'd' } }
  withPortfolioHead(pd); const once = JSON.stringify(pd.frontmatter.head)
  withPortfolioHead(pd)
  expect(JSON.stringify(pd.frontmatter.head)).toBe(once)
})
