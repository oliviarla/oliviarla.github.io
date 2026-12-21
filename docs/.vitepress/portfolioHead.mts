import type { HeadConfig, PageData } from 'vitepress'

const DOCS_THEME_COLOR = '#438bffff'
const PORTFOLIO_THEME_COLOR = '#090909' // polar.sh black
/** Latin faces (after polar.sh): Geist for everything, Geist Mono for labels and numbers,
 *  and Bodoni Moda for titles: italic for the hero's "Server Engineer" only, upright elsewhere (user, 2026-12-21). */
export const PORTFOLIO_FONTS =
  'https://fonts.googleapis.com/css2?family=Geist:wght@300..500&family=Geist+Mono:wght@400&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=swap'
/** Hangul face: Wanted Sans (OFL), split by unicode-range so a page fetches only the glyphs it shows. */
export const KOREAN_FONT = 'https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.css'
const JSDELIVR = 'https://cdn.jsdelivr.net'

const OWNED_OG = new Set(['og:title', 'og:description', 'og:type'])

/** True for head tags this hook adds, so a second run can replace them instead of duplicating them. */
function isOwned([tag, attrs]: HeadConfig): boolean {
  if (tag === 'meta') return attrs.name === 'theme-color' || OWNED_OG.has(attrs.property ?? '')
  if (tag === 'link') {
    const href = attrs.href ?? ''
    return /^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(href) || href === JSDELIVR || href === KOREAN_FONT
  }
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
      ['link', { rel: 'preconnect', href: JSDELIVR, crossorigin: '' }],
      ['link', { rel: 'stylesheet', href: KOREAN_FONT }],
      ['meta', { property: 'og:title', content: String(fm.title ?? '') }],
      ['meta', { property: 'og:description', content: String(fm.description ?? '') }],
      ['meta', { property: 'og:type', content: 'website' }]
    )
  }
  fm.head = head
}
