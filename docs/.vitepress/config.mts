import { defineConfig } from 'vitepress'
import { createSidebars } from './navigation.mjs'
import { withPortfolioHead } from './portfolioHead.mjs'
import { APPEARANCE_SCRIPT } from './theme/appearance'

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
    ['script', {}, APPEARANCE_SCRIPT]
  ],
  // theme-color and the portfolio's fonts and og tags are added per page in portfolioHead.mts
  transformPageData: withPortfolioHead,
  markdown: {
    lineNumbers: true
  },
  themeConfig: {
    siteTitle: '🐾 Footprint',
    logoLink: '/docs/',
    nav: [{ text: 'Minkyeong Kim', link: '/' }],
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
    socialLinks: [
      { icon: 'github', link: 'https://github.com/oliviarla' },
      { icon: 'linkedin', link: 'https://www.linkedin.com/in/imoliviarla/' }
    ],
    lastUpdated: {
      text: '마지막 수정'
    },
    docFooter: {
      prev: '이전 문서',
      next: '다음 문서'
    },
    returnToTopLabel: '맨 위로',
    sidebarMenuLabel: '메뉴',
    darkModeSwitchLabel: '테마',
    lightModeSwitchTitle: '라이트 모드로 전환',
    darkModeSwitchTitle: '다크 모드로 전환'
  }
})
