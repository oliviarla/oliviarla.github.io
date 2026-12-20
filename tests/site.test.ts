import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const DIST = 'docs/.vitepress/dist'

/** Built HTML for a route: '/' → index.html, '/x/' → x/index.html, '/x' → x.html. */
export function readPage(route: string): string {
  if (!existsSync(DIST)) throw new Error('Run npm run docs:build first')
  const file = route === '/' ? 'index.html' : route.endsWith('/') ? `${route.slice(1)}index.html` : `${route.slice(1)}.html`
  return readFileSync(join(DIST, file), 'utf8')
}

/** Text a reader sees: no scripts or styles, no tags, &amp; decoded, whitespace collapsed. */
export function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

/** True when some <a href="href"> contains text before its </a>. */
export function linkTo(html: string, href: string, text: string): boolean {
  const esc = href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`<a\\b[^>]*\\bhref="${esc}"[^>]*>([\\s\\S]*?)</a>`, 'g')
  for (const m of html.matchAll(re)) if (visibleText(m[1]).includes(text)) return true
  return false
}

function walk(dir: string, ext: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, ext, out)
    else if (name.endsWith(ext)) out.push(p)
  }
  return out
}

/** All built CSS, minified. */
function builtCss(): string {
  return walk(join(DIST, 'assets'), '.css').map((f) => readFileSync(f, 'utf8')).join('\n')
}

/** Declarations of the first scoped `.pf-case[data-v-…] <el>` rule (grouped selectors allowed). */
function caseRule(el: string): string {
  return builtCss().match(new RegExp(`\\.pf-case\\[data-v-\\w+\\] ${el}(?:[,:\\s][^{]*)?\\{([^}]*)\\}`))?.[1] ?? ''
}

/** Text of the first <h1> as the DOM holds it: tags dropped without adding spaces. */
function h1Text(html: string): string {
  return html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)![1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

describe('docs home moved to /docs/', () => {
  it('serves the old docs home at /docs/', () => {
    const t = visibleText(readPage('/docs/'))
    expect(t).toContain('기록의 방향')
    expect(t).toContain('imoliviarla@gmail.com')
  })
  it('points the sidebar "문서 홈" and the site title at /docs/', () => {
    const h = readPage('/backend/')
    expect(linkTo(h, '/docs/', '문서 홈')).toBe(true)
    expect(linkTo(h, '/docs/', 'Footprint')).toBe(true)
  })
  it('adds a "Minkyeong Kim" link back to the portfolio', () => {
    expect(linkTo(readPage('/backend/'), '/', 'Minkyeong Kim')).toBe(true)
  })
  it('keeps every existing doc URL', () => {
    const missing = walk('docs', '.md')
      .map((f) => relative('docs', f))
      .filter((f) => !f.startsWith('.vitepress') && f !== 'index.md' && !f.startsWith('docs/') && !f.startsWith('projects/'))
      .map((f) => f.replace(/\.md$/, '.html'))
      .filter((f) => !existsSync(join(DIST, f)))
    expect(missing).toEqual([])
  })
})

describe('portfolio shell at /', () => {
  const h = () => readPage('/')
  it('has its own title and a single dark theme-color', () => {
    expect(h()).toContain('<title>Minkyeong Kim — Server Engineer</title>')
    expect(h().match(/name="theme-color"/g)).toHaveLength(1)
    expect(h()).toContain('content="#090909"')
  })
  it('renders the portfolio header, not the docs chrome', () => {
    expect(h()).toContain('class="pf"')
    expect(linkTo(h(), '/docs/', 'Docs')).toBe(true)
    expect(linkTo(h(), '/', 'Minkyeong Kim')).toBe(true)
    expect(h()).not.toContain('rag-chat')
    expect(h()).not.toContain('VPNav')
  })
  it('never leaks a company mail address', () => {
    // No page may carry a company mail address (the shared account or a personal work address).
    // The company name itself is fine: the user listed it in Career on 2026-12-17.
    const html = walk(DIST, '.html')
    expect(html.filter((f) => /jam2in@|@jam2in/i.test(readFileSync(f, 'utf8')))).toEqual([])
  })
})

describe('project pages', () => {
  it('builds case-study pages but not list-only ones', () => {
    expect(() => readPage('/projects/arcus-saas')).not.toThrow()
    expect(() => readPage('/projects/')).not.toThrow()
    expect(existsSync('docs/.vitepress/dist/projects/_footprint.html')).toBe(false)
  })
})

describe('home page', () => {
  const h = () => readPage('/'); const t = () => visibleText(h())
  it('renders every section from frontmatter', () => {
    for (const s of ['( Portfolio )', '( 01 ) Manifesto', '( 02 ) About', '( 04 ) Career', '( 05 ) Projects', '© Minkyeong Kim', '서버 개발자 김민경입니다'])
      expect(t()).toContain(s)
    expect(h()).toContain('aria-label="Server Engineer"')
  })
  it('lists the real career: JaM2in and Kyung Hee University, with no placeholder rows', () => {
    const c = visibleText(h().match(/<section id="career"[\s\S]*?<\/section>/)![0])
    for (const s of ['2022/07 — Present', 'JaM2in', '응용 개발 팀', '2018/03 — 2022/02', '경희대학교', '컴퓨터공학부', '학점 3.75 / 4.5']) expect(c).toContain(s)
    expect(c).not.toMatch(/\[회사명|\[학교명|20XX/)
    expect(h().match(/class="pf-career__row"/g)).toHaveLength(2)
    expect(h().match(/class="pf-career__stack"/g)).toHaveLength(1) // the school row has no stack
  })
  it('shows the school row\'s courses, graduation project and its GitHub link', () => {
    const career = h().match(/<section id="career"[\s\S]*?<\/section>/)![0]
    for (const s of ['운영 체제, 자료 구조 등의 과목을 수강하였습니다', '졸업 프로젝트로 OpenCV와 Kinfu Camera 기반으로', '표면의 텍스처 디테일을 유지하도록 하는 방안을 연구했습니다'])
      expect(visibleText(career)).toContain(s)
    expect(linkTo(career, 'https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu', 'GitHub')).toBe(true)
  })
  it('uses the user\'s About text, stack facts and interest wording', () => {
    for (const s of ['분산 환경의 캐시 클러스터 운영을 위한 시스템 개발 및 사용성 증진을 위한 라이브러리 개발을 주로 해왔습니다',
      '근본 원인을 파악하곤 합니다', '불가능한 것은 없다고 세뇌하고', 'Java · Kotlin · Go · Spring', 'Kubernetes · AWS · Kafka', 'DDD와 클린 아키텍처, 확장에 강한 구조 설계'])
      expect(t()).toContain(s)
    for (const s of ['트래픽이 몰리는 서비스', '변경에 강한 설계', 'Kafka · Kubernetes · AWS']) expect(t()).not.toContain(s)
  })
  it('lays out About without a photo: text and links beside the title, the four facts in one row below', () => {
    // The photo area was dropped on 2026-12-20 at the user's request.
    const about = h().match(/<section id="about"[\s\S]*?<\/section>/)![0]
    expect(about).not.toContain('portrait')
    expect(about).not.toMatch(/<img\b/)
    const at = (cls: string) => about.search(new RegExp(`class="[^"]*\\b${cls}\\b`))
    for (const c of ['pf-about__head', 'pf-about__text', 'pf-about__links', 'pf-about__facts']) expect(at(c), c).toBeGreaterThan(-1)
    expect(at('pf-about__head')).toBeLessThan(at('pf-about__text'))
    expect(at('pf-about__text')).toBeLessThan(at('pf-about__links'))
    expect(at('pf-about__links')).toBeLessThan(at('pf-about__facts'))
    expect(about.match(/<dt\b/g)).toHaveLength(4)
    const facts = builtCss().match(/\.pf-about__facts\[data-v-\w+\]\{([^}]*)\}/)?.[1] ?? ''
    expect(facts).toMatch(/grid-column:1\s*\/\s*-1/) // spans both columns
    expect(facts).toContain('grid-template-columns:repeat(4,minmax(0,1fr))')
    expect(readFileSync('docs/index.md', 'utf8')).not.toContain('portrait')
  })
  it('keeps year labels out of the hero and footer, and shows only the new name on portfolio pages', () => {
    // Year labels ("Portfolio — 2026", "© 2026") were dropped on 2026-12-16. Career and project periods are dates, not labels.
    const pages = ['/', '/projects/', ...walk(join(DIST, 'projects'), '.html').map((f) => '/' + relative(DIST, f).replace(/\.html$/, '').replace(/index$/, ''))]
    const hero = h().match(/<section id="top"[\s\S]*?<\/section>/)
    expect(hero).toBeTruthy()
    expect(visibleText(hero![0])).not.toMatch(/\b20\d\d\b/)
    for (const route of pages) {
      const html = readPage(route)
      const footer = html.match(/<footer[\s\S]*?<\/footer>/)
      expect(footer, route).toBeTruthy()
      expect(visibleText(footer![0]), route).not.toMatch(/\b20\d\d\b/)
      expect(html, route).not.toContain('Olivia Kim')
      expect(html, route).not.toMatch(/OLIVIA KIM/i)
      expect(html, route).toContain('Minkyeong Kim')
    }
  })
  it('keeps the manifesto readable without JS and exposes it once to screen readers', () => {
    // Plan ruling (Task 3): the sentence is exposed through one visually hidden span, not aria-label on <p>.
    const sentence = '보이지 않는 곳에서 오래 버티는 시스템부터 고객이 직접 쓰는 제품까지 만듭니다.'
    expect(h().split(sentence).length - 1).toBe(1)
    expect(h()).not.toMatch(/style="[^"]*opacity:\s*0\.16/)
    expect(h()).not.toMatch(/translateY\(112%\)/)
  })
  it('links contacts, projects and docs correctly', () => {
    expect(linkTo(h(), 'https://github.com/oliviarla', 'GitHub')).toBe(true)
    expect(linkTo(h(), 'https://www.linkedin.com/in/imoliviarla/', 'LinkedIn')).toBe(true)
    expect(linkTo(h(), 'mailto:imoliviarla@gmail.com', 'Email')).toBe(true)
    // Selected Work shows the three core projects; side projects such as Footprint live on /projects/.
    expect(linkTo(h(), '/projects/arcus-saas.html', 'SaaS for Arcus Cache with AWS')).toBe(true)
    expect(linkTo(h(), '/projects/spring-session-data-arcus.html', 'Spring Session Data Arcus')).toBe(true)
    expect(linkTo(h(), '/projects/monitoring-system.html', 'Monitoring System')).toBe(true)
    expect(h().match(/class="pf-work__card"/g)).toHaveLength(3)
    expect(linkTo(h(), '/projects/', 'View all projects')).toBe(true)
  })
  it('shows the four interests, each with one hidden point-cloud canvas', () => {
    for (const s of ['Distributed Systems', 'JVM & Concurrency', 'Event Streaming', 'Software Architecture']) expect(t()).toContain(s)
    const canvases = h().match(/<canvas\b[^>]*>/g) ?? []
    expect(canvases).toHaveLength(4)
    for (const c of canvases) expect(c).toContain('aria-hidden="true"')
  })
  it('renders an empty, hidden paw-trail layer in the hero', () => {
    const m = h().match(/<div[^>]*class="pf-paws"[^>]*>([\s\S]*?)<\/div>/)
    expect(m).toBeTruthy(); expect(m![0]).toContain('aria-hidden="true"')
    expect(m![1].replace(/<!--[\s\S]*?-->/g, '').trim()).toBe('') // Vue leaves <!--[--><!--]--> for an empty v-for
  })
  it('hides the résumé link until a PDF is set, and never says Backend', () => {
    expect(t()).not.toContain('Download Résumé')
    expect(t()).not.toMatch(/backend/i)
  })
})

describe('projects', () => {
  it('lists every project with filters', () => {
    const h = readPage('/projects/'), t = visibleText(h)
    for (const s of ['SaaS for Arcus Cache with AWS', 'Spring Session Data Arcus', 'Monitoring System', 'Footprint — 기술 문서 공간']) expect(t).toContain(s)
    for (const s of ['주문 파이프라인', '캐시 클러스터 무중단', 'Netty 기반 커넥션']) expect(t).not.toContain(s)
    expect(h.match(/aria-pressed="/g)).toHaveLength(5) // All, Server, Web Service, Infra, Side
    expect(linkTo(h, '/docs/', 'Visit site')).toBe(true)
    expect(linkTo(h, '/projects/monitoring-system.html', 'Read case study')).toBe(true)
  })
  it('fits a card cover into the card box instead of letting the image set its height', () => {
    // An in-flow image would stretch a 16:10 list card to the photo's own ratio and break the row.
    for (const cls of ['pf-work__cover', 'pf-pl__cover']) {
      const rule = builtCss().match(new RegExp(`\\.${cls}\\[[^{]*\\{([^}]*)\\}`))?.[1] ?? ''
      expect(rule, cls).toContain('position:absolute')
      expect(rule, cls).toMatch(/inset:0|top:0;right:0;bottom:0;left:0/) // the build spells inset out
      expect(rule, cls).toContain('object-fit:cover')
    }
  })
  it('keeps a lone filtered card one column wide (grid keeps empty tracks)', () => {
    const rule = builtCss().match(/\.pf-pl__grid\[[^{]*\{([^}]*)\}/)
    expect(rule?.[1]).toContain('repeat(auto-fill,')
  })
  it('keeps real spaces between the words of split titles', () => {
    expect(h1Text(readPage('/'))).toBe('Server Engineer')
    expect(h1Text(readPage('/projects/arcus-saas'))).toBe('SaaS for Arcus Cache with AWS')
  })
  it('renders Hangul in Wanted Sans: every portfolio font stack reaches it before a generic family, and no Noto face remains', () => {
    const css = builtCss()
    const token = (n: string) => css.match(new RegExp(`--${n}:([^;}]*)`))?.[1] ?? ''
    // A generic family maps to the system's Korean face, so anything after it never draws Hangul.
    const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui)$/
    const stacks = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)]
      .filter(([, sel]) => /\.pf(?![\w-])|\.pf-/.test(sel))
      .flatMap(([, , body]) => body.match(/font-family:[^;}]*/g) ?? [])
      .map((d) => d.slice('font-family:'.length).replace(/var\(--(pf-[\w-]+)\)/g, (_, n) => token(n)))
    expect(stacks.length).toBeGreaterThan(5)
    for (const s of stacks) {
      const fams = s.split(',').map((f) => f.trim().replace(/['"]/g, ''))
      const kr = fams.indexOf('Wanted Sans Variable')
      expect(kr, s).toBeGreaterThanOrEqual(0)
      expect(fams.findIndex((f) => GENERIC.test(f)), s).toBeGreaterThan(kr)
      expect(s).not.toMatch(/Noto/)
    }
  })
  it('styles lists, links and code in case studies, and keeps code inside the page', () => {
    expect(readPage('/projects/monitoring-system')).toMatch(/<ul>\s*<li>/)
    expect(caseRule('ul')).toContain('padding-left')
    expect(caseRule('a')).toContain('underline')
    expect(caseRule('pre')).toContain('overflow-x:auto')
    expect(caseRule('\\.line-numbers-wrapper')).toContain('display:none')
    expect(builtCss()).toMatch(/\.pf \.vp-code span\{color:var\(--shiki-dark/) // the portfolio is always dark, so code uses Shiki's dark colours
  })
  it('lets route changes jump to the top instead of animating the scroll', () => {
    expect(builtCss()).not.toMatch(/html:has\(\.pf\)\{[^}]*scroll-behavior:smooth/)
  })
  it('renders a case study with meta and the five headings', () => {
    const t = visibleText(readPage('/projects/arcus-saas'))
    for (const s of ['Period', 'Role', 'Stack', '01 Context', '02 Problem', '03 Approach', '04 Outcome', '05 Learnings', '← All projects']) expect(t).toContain(s)
    expect(t).not.toMatch(/\bTeam\b|팀 구성/) // team size was dropped on 2026-12-18; Role carries "1인 개발" or "리드" when it matters
  })
  it('tells each core project in the user\'s own words', () => {
    const facts: Record<string, string[]> = {
      'arcus-saas': ['Web Service · 2026/02 — Present', '설계 · 구현 리드', 'Spring Boot · Kotlin · OpenTofu · Next.js · AWS Lambda',
        '사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다', 'Systemd enable로 구동하도록 했습니다',
        '온프레미스 계약 기반의 상품 제공보다 자유롭고 소규모로 사용할 수 있다는 장점이 있습니다', 'Orca, Claude Code 기반으로 전체적인 설계 및 코드 작성을 진행하였습니다',
        'OpenTofu를 활용하고 백엔드 서버에서 모든 요청 흐름을 담당하도록 작업 큐와 스레드를 직접 구현했습니다', '사용자 간 VPC를 공유하여 소규모 고객이 많을 때 비용 절감이 되는 플랜을 개발했습니다'],
      'spring-session-data-arcus': ['Server · 2023/10 — Present', '설계 및 개발', 'Spring Session · Spring Boot · Java',
        'Arcus를 세션 저장소로 사용할 수 있는 Spring Session 라이브러리를 개발했습니다', '이를 통해 Arcus 캐시 클러스터와 인증 시스템을 쉽게 통합할 수 있습니다',
        '인덱스 데이터를 조회할 때 실제 없는 세션은 제거하도록 했습니다', '어노테이션 기반 세션 활성화, AutoConfiguration',
        '세션 인덱스 기능을 구현하면서 데이터 불일치 상황을 Lazy-Consistent하게 처리했으며', 'stale data가 남지 않도록'],
      // Third round of the template (2026-12-20).
      'monitoring-system': ['Infra · 2022/07 — Present', '기능 설계 · 구현',
        '폭발적인 디스크 용량 증가로 인해 장기 데이터를 보관하는 것이 어려웠습니다', '샘플 당 용량을 줄이고 실제 운영에서 사용하며 부족한 부분들을 보완했습니다',
        'Prometheus에서 VictoriaMetrics 기반으로 옮겼', '네이버, 라인플러스의 대규모 데이터도 수집 가능한 것을 직접 운영하면서 확인했습니다',
        '디스크 사용량을 기존 대비 70% 감소', 'timeout 에러가 발생하던 현상을 해결했습니다',
        '상황에 맞는 기술을 선택해 시스템을 구성하는 것이 중요하다는 것을 배웠습니다'],
    }
    for (const [slug, lines] of Object.entries(facts)) {
      const t = visibleText(readPage(`/projects/${slug}`))
      for (const s of lines) expect(t, slug).toContain(s)
    }
    // The card summary shows on the list, not on the case study.
    expect(visibleText(readPage('/projects/'))).toContain('Arcus 캐시 시스템의 고객사인 네이버, 라인플러스의 대규모 데이터를 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다')
    expect(linkTo(readPage('/projects/spring-session-data-arcus'), 'https://github.com/jam2in/spring-session-arcus', 'GitHub')).toBe(true)
    expect(visibleText(readPage('/projects/arcus-saas'))).not.toMatch(/Opentofu|Terraform|5분 이상/)
  })
  it('shows the monitoring dashboard screenshot on its cards and case study', () => {
    const SRC = '/images/projects/monitoring-system/dashboard.png'
    expect(existsSync(join(DIST, SRC))).toBe(true)
    // Case study: an informative image with alt text, linked to the full-size file.
    const cs = readPage('/projects/monitoring-system').match(/<figure class="pf-cs__shot"[\s\S]*?<\/figure>/)?.[0] ?? ''
    expect(cs).toMatch(new RegExp(`<a[^>]*href="${SRC}"`))
    expect(cs).toMatch(new RegExp(`<img[^>]*src="${SRC}"[^>]*alt="[^"]*Grafana[^"]*"`))
    // Cards: decorative (the card already names the project), and only on the monitoring card.
    for (const [route, cls] of [['/', 'pf-work__shot'], ['/projects/', 'pf-pl__shot']]) {
      const imgs = readPage(route).match(new RegExp(`<img[^>]*class="${cls}"[^>]*>`, 'g')) ?? []
      expect(imgs, route).toHaveLength(1)
      expect(imgs[0], route).toContain(`src="${SRC}"`)
      expect(imgs[0], route).toContain('alt=""')
    }
    expect(readPage('/projects/arcus-saas')).not.toContain('pf-cs__shot')
  })
  it('numbers a card without a picture 01, 02… (a Roman "I" is a bare bar in Geist)', () => {
    const nums = (route: string, cls: string) => [...readPage(route).matchAll(new RegExp(`<span class="${cls}"[^>]*>([^<]*)</span>`, 'g'))].map((m) => m[1])
    expect(nums('/', 'pf-work__num')).toEqual(['01', '02'])
    expect(nums('/projects/', 'pf-pl__num')).toEqual(['01', '02', '04'])
  })
  it('lets a card screenshot bleed off the card edge without resizing the card', () => {
    const css = builtCss()
    for (const [box, shot] of [['pf-work__img', 'pf-work__shot'], ['pf-pl__img', 'pf-pl__shot']]) {
      expect(css.match(new RegExp(`\\.${box}\\[[^{]*\\{([^}]*)\\}`))?.[1], box).toContain('overflow:hidden')
      expect(css.match(new RegExp(`\\.${shot}\\[[^{]*\\{([^}]*)\\}`))?.[1], shot).toContain('position:absolute')
    }
    // The case-study panel clips the screen's shadow so it does not smudge the page below the panel.
    expect(css.match(/\.pf-cs__shot\[[^{]*\{([^}]*)\}/)?.[1]).toContain('overflow:hidden')
  })
  it('keeps portfolio pages out of docs search', () => {
    const chunks = readdirSync(join(DIST, 'assets/chunks')).filter((f) => f.startsWith('@localSearchIndex'))
    expect(chunks.length).toBeGreaterThan(0)
    for (const f of chunks) {
      const js = readFileSync(join(DIST, 'assets/chunks', f), 'utf8')
      expect(js).not.toContain('Lazy-Consistent')
      expect(js).not.toContain('01 Context')
    }
  })
})

describe('monochrome palette after polar.sh (2026-12-20)', () => {
  // Measured on polar.sh: page #090909, panels #111/#181818, hairlines #212121/#2a2a2a, white text,
  // greys #858585 (second lines, descriptions), #9e9e9e (long text), #7b7b7b (labels), #d8d8d8 (point clouds).
  const HEX = ['#090909', '#111111', '#181818', '#212121', '#2a2a2a', '#ffffff', '#858585', '#9e9e9e', '#7b7b7b', '#d8d8d8']
  const RGBA = [/^rgba\(255, 255, 255, 0?\.\d+\)$/, /^rgba\(9, 9, 9, 0?\.\d+\)$/, /^rgba\(0, 0, 0, 0?\.\d+\)$/] // white, page black and shadow with alpha
  it('uses only palette colours in portfolio code', () => {
    const files = [...walk('docs/.vitepress/theme/portfolio', '.vue'), ...walk('docs/.vitepress/theme/portfolio', '.css'),
      ...walk('docs/.vitepress/theme/portfolio', '.ts').filter((f) => !f.endsWith('.test.ts'))]
    const stray: string[] = []
    for (const f of files) {
      for (const c of readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g) ?? []) {
        if (!HEX.includes(c.toLowerCase()) && !RGBA.some((r) => r.test(c))) stray.push(`${f}: ${c}`)
      }
    }
    expect(stray).toEqual([])
  })
  it('paints the paws in the same colour as the "Server Engineer" title', () => {
    const css = builtCss()
    const colour = (body: string) => body.match(/(?:^|;)color:([^;]+)/)?.[1]
    const rule = (sel: string) => css.match(new RegExp(`${sel}\\{([^}]*)\\}`))?.[1] ?? ''
    // the title sets no colour of its own, so it shows the portfolio's text colour
    const title = colour(rule('\\.pf-hero__title\\[data-v-\\w+\\]')) ?? colour(rule('\\.pf'))
    expect(title).toBe('var(--pf-ink)')
    expect(colour(rule('\\.pf-paw\\[data-v-\\w+\\]'))).toBe(title)
  })
  it('is black with white ink, and the chosen filter is a white pill', () => {
    const css = builtCss()
    expect(css).toMatch(/--pf-bg:\s*#090909/i)
    expect(css).toMatch(/--pf-ink:\s*#f{3}(?:f{3})?\b/i)
    expect(css).toMatch(/html:has\(\.pf\) body\{[^}]*background:#090909/)
    const rule = css.match(/\.pf-pl__filters button\[aria-pressed=(?:'|")?true(?:'|")?\]\[data-v-\w+\]\{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('background:var(--pf-ink)')
    expect(rule).toContain('color:var(--pf-bg)')
  })
  it('keeps Korean words whole at line ends', () => {
    expect(builtCss().match(/\.pf\{([^}]*)\}/)?.[1]).toContain('word-break:keep-all')
  })
  it('always breaks the hero title after "Server", so the paws keep the upper right', () => {
    // In Geist "Server Engineer" is about 6.9em wide and "Engineer" 4.6em; at 1200px one line ran into the trail.
    expect(builtCss().match(/\.pf-hero__title\[data-v-\w+\]\{([^}]*)\}/)?.[1]).toContain('max-width:5.6em')
  })
  it('sets everything in Geist, with Geist Mono for labels and no serif face', () => {
    const css = builtCss()
    expect(css).toMatch(/--pf-sans:\s*"?Geist"?,/)
    expect(css).toMatch(/--pf-mono:\s*"?Geist Mono"?,/)
    expect(css).not.toMatch(/Bodoni|--pf-serif/)
    const label = css.match(/\.pf \.pf-label\{([^}]*)\}/)?.[1] ?? ''
    expect(label).toContain('var(--pf-mono)')
    expect(label).not.toContain('uppercase')
  })
})
