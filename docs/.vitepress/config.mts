import { defineConfig } from 'vitepress'
import { createSidebars } from './navigation.mjs'
import { SITE_FONT_HEAD, withPortfolioHead } from './portfolioHead.mjs'
import { APPEARANCE_SCRIPT, THEME_COLORS } from './theme/appearance'

export default defineConfig({
  lang: 'ko-KR',
  title: 'Develop Footprint',
  titleTemplate: ':title | Develop Footprint',
  description: '백엔드 개발과 관련된 지식을 기록하는 공간',
  lastUpdated: true,
  // `_` project files are list-only cards (see theme/portfolio/projects.data.ts)
  srcExclude: ['projects/_*.md'],
  // One site-wide mode that starts dark and keeps the visitor's pick; VitePress's own switch would store
  // "auto" and follow the device (user, 2026-12-21). See theme/appearance.ts.
  appearance: false,
  head: [
    ['meta', { property: 'og:locale', content: 'ko_KR' }],
    // Site-level head is rendered once and left alone on client navigation (a page's own head is diffed and
    // re-created), so the tags every page shares live here. theme-color comes first: the mode script below
    // retints it at once for a light visitor, and the toggle's retint survives navigation.
    ['meta', { name: 'theme-color', content: THEME_COLORS.dark }],
    ['script', {}, APPEARANCE_SCRIPT],
    // A white paw on black (design/favicon/render.mjs makes the ICO and the touch icon from the SVG)
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ...SITE_FONT_HEAD
  ],
  // Bodoni and the og tags are added to portfolio pages in portfolioHead.mts
  transformPageData: withPortfolioHead,
  // Every page ships dark, so it matches the dark theme-color even without JavaScript;
  // the mode script takes the class off for a light visitor before the first paint.
  transformHtml: (html) => html.replace(/<html(?![^>]*\bclass=)/, '<html class="dark"'),
  markdown: {
    lineNumbers: true
  },
  themeConfig: {
    // The header follows the portfolio's (user, 2026-12-21): the title, search, then the mode toggle and a
    // "Minkyeong Kim →" pill from FootprintLayout's nav-bar-content-after slot. No nav items or social icons.
    siteTitle: 'Footprint',
    logoLink: '/docs/',
    sidebar: createSidebars(),
    outline: {
      level: [2, 3],
      label: '이 페이지에서'
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '문서 검색',
            buttonAriaLabel: '문서 검색'
          },
          modal: {
            noResultsText: '검색 결과가 없습니다.',
            resetButtonTitle: '검색 초기화',
            footer: {
              selectText: '선택',
              navigateText: '이동',
              closeText: '닫기'
            }
          }
        }
      }
    },
    lastUpdated: {
      text: '마지막 수정'
    },
    docFooter: {
      prev: '이전 문서',
      next: '다음 문서'
    },
    returnToTopLabel: '맨 위로',
    sidebarMenuLabel: '메뉴'
  }
})
