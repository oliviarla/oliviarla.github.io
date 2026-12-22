import type { HeadConfig, PageData } from 'vitepress'

/** Latin faces on every page (after polar.sh): Geist for everything, to 600 for the docs' bold text
 *  (user, 2026-12-21: the docs follow the portfolio), and Geist Mono for labels, numbers and code. */
export const SITE_FONTS = 'https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=Geist+Mono:wght@400&display=swap'
/** Hangul face: Wanted Sans (OFL), split by unicode-range so a page fetches only the glyphs it shows. */
export const KOREAN_FONT = 'https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.css'
/** Portfolio pages add Bodoni Moda for titles: italic for the hero's "Server Engineer" only, upright elsewhere (user, 2026-12-21).
 *  The docs' titles are mostly Hangul, so they never fetch it. Its own stylesheet, so moving between portfolio and docs
 *  adds or drops Bodoni alone and never swaps the Geist sheet out from under the text (final review, 2026-12-22). */
export const BODONI_FONT = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=swap'
const JSDELIVR = 'https://cdn.jsdelivr.net'

/** The font tags every page shares, for config.head. Site-level head is server-rendered once and never touched by
 *  VitePress on client navigation, unlike a page's frontmatter head, which it diffs on every route change. */
export const SITE_FONT_HEAD: HeadConfig[] = [
  ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
  ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
  ['link', { rel: 'stylesheet', href: SITE_FONTS }],
  ['link', { rel: 'preconnect', href: JSDELIVR, crossorigin: '' }],
  ['link', { rel: 'stylesheet', href: KOREAN_FONT }]
]

/** og:image must be an absolute URL. */
const SITE_URL = 'https://oliviarla.github.io'
/** design/og/render.mjs draws the link-preview pictures at this size, the 1.91:1 that messengers show uncropped. */
const OG_IMAGE_SIZE = { width: 1200, height: 630 }

const OWNED_OG = new Set(['og:title', 'og:description', 'og:type', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'])

/** True for tags this hook adds or the site head owns, so a page cannot duplicate them and a second run replaces them. */
function isOwned([tag, attrs]: HeadConfig): boolean {
  if (tag === 'meta') return attrs.name === 'theme-color' || attrs.name === 'twitter:card' || OWNED_OG.has(attrs.property ?? '')
  if (tag === 'link') {
    const href = attrs.href ?? ''
    return /^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(href) || href === JSDELIVR || href === KOREAN_FONT
  }
  return false
}

/** VitePress transformPageData hook: Bodoni and og tags on portfolio pages. theme-color, the mode script and the
 *  shared fonts live in config.head (see config.mts). */
export function withPortfolioHead(pageData: PageData): void {
  const fm = pageData.frontmatter
  const head: HeadConfig[] = ((fm.head ?? []) as HeadConfig[]).filter((h) => !isOwned(h))
  if (fm.layout === 'portfolio') {
    head.push(
      ['link', { rel: 'stylesheet', href: BODONI_FONT }],
      ['meta', { property: 'og:title', content: String(fm.title ?? '') }],
      ['meta', { property: 'og:description', content: String(fm.description ?? '') }],
      ['meta', { property: 'og:type', content: 'website' }]
    )
    // A page that names ogImage gets it as its link preview. Without one, messengers took the first big picture on the
    // page: on the home page, the SaaS diagram (user, 2026-12-22).
    if (typeof fm.ogImage === 'string' && fm.ogImage.startsWith('/')) {
      head.push(
        ['meta', { property: 'og:image', content: SITE_URL + fm.ogImage }],
        ['meta', { property: 'og:image:width', content: String(OG_IMAGE_SIZE.width) }],
        ['meta', { property: 'og:image:height', content: String(OG_IMAGE_SIZE.height) }],
        ['meta', { property: 'og:image:alt', content: String(fm.title ?? '') }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
      )
    }
  }
  fm.head = head
}
