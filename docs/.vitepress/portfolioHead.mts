import type { HeadConfig, PageData } from 'vitepress'

const DOCS_THEME_COLOR = '#438bffff'
const PORTFOLIO_THEME_COLOR = '#f6f4f0'
export const PORTFOLIO_FONTS =
  'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Inter:wght@300;400;500&family=Noto+Sans+KR:wght@300;400;500&family=Noto+Serif+KR:wght@300;400&display=swap'

const OWNED_OG = new Set(['og:title', 'og:description', 'og:type'])

/** True for head tags this hook adds, so a second run can replace them instead of duplicating them. */
function isOwned([tag, attrs]: HeadConfig): boolean {
  if (tag === 'meta') return attrs.name === 'theme-color' || OWNED_OG.has(attrs.property ?? '')
  if (tag === 'link') return /^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(attrs.href ?? '')
  return false
}

/** VitePress transformPageData hook: per-page theme-color, and fonts + og tags on portfolio pages. */
export function withPortfolioHead(pageData: PageData): void {
  const fm = pageData.frontmatter
  const head: HeadConfig[] = ((fm.head ?? []) as HeadConfig[]).filter((h) => !isOwned(h))
  const portfolio = fm.layout === 'portfolio'
  head.push(['meta', { name: 'theme-color', content: portfolio ? PORTFOLIO_THEME_COLOR : DOCS_THEME_COLOR }])
  if (portfolio) {
    head.push(
      ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
      ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
      ['link', { rel: 'stylesheet', href: PORTFOLIO_FONTS }],
      ['meta', { property: 'og:title', content: String(fm.title ?? '') }],
      ['meta', { property: 'og:description', content: String(fm.description ?? '') }],
      ['meta', { property: 'og:type', content: 'website' }]
    )
  }
  fm.head = head
}
