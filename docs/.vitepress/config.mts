import { defineConfig } from 'vitepress'
import { createSidebars } from './navigation.mjs'
import { withPortfolioHead } from './portfolioHead.mjs'

export default defineConfig({
  lang: 'ko-KR',
  title: 'Develop Footprint',
  titleTemplate: ':title | Develop Footprint',
  description: '백엔드 개발과 관련된 지식을 기록하는 공간',
  lastUpdated: true,
  // `_` project files are list-only cards (see theme/portfolio/projects.data.ts)
  srcExclude: ['projects/_*.md'],
  head: [
    ['meta', { property: 'og:locale', content: 'ko_KR' }]
  ],
  // theme-color differs per page (light on portfolio pages), so it lives in portfolioHead.mts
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
