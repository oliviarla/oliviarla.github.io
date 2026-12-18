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
  it('has its own title and a single light theme-color', () => {
    expect(h()).toContain('<title>Minkyeong Kim — Server Engineer</title>')
    expect(h().match(/name="theme-color"/g)).toHaveLength(1)
    expect(h()).toContain('content="#f6f4f0"')
  })
  it('renders the portfolio header, not the docs chrome', () => {
    expect(h()).toContain('class="pf"')
    expect(linkTo(h(), '/docs/', 'DOCS')).toBe(true)
    expect(linkTo(h(), '/', 'MINKYEONG KIM')).toBe(true)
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
      expect(html, route).toContain('MINKYEONG KIM')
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
    expect(builtCss()).toMatch(/\.dark \.pf \.vp-code span\{color:var\(--shiki-light/)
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
        'OpenTofu를 활용하고 작업 큐와 스레드를 직접 구현했습니다', 'Next.js 기반 프론트엔드', '클러스터 생성 시간을 5분 이상 줄였습니다'],
      'spring-session-data-arcus': ['Server · 2023/10 — Present', '설계 및 개발', 'Spring Session · Spring Boot · Java',
        'Arcus를 세션 저장소로 사용하는 Spring Session 라이브러리', '인덱스 데이터를 조회할 때 실제 없는 세션은 제거하도록 했습니다',
        '어노테이션 기반 세션 활성화, AutoConfiguration', 'Lazy-Consistent', 'stale data가 남지 않도록'],
      'monitoring-system': ['네이버, 라인플러스의 대규모 데이터도 안정적으로 수집', 'Prometheus에서 VictoriaMetrics 기반으로 옮겼', '디스크 사용량을 기존 대비 70% 감소'],
    }
    for (const [slug, lines] of Object.entries(facts)) {
      const t = visibleText(readPage(`/projects/${slug}`))
      for (const s of lines) expect(t, slug).toContain(s)
    }
    expect(linkTo(readPage('/projects/spring-session-data-arcus'), 'https://github.com/jam2in/spring-session-arcus', 'GitHub')).toBe(true)
    expect(visibleText(readPage('/projects/arcus-saas'))).not.toMatch(/Opentofu|Terraform/)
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

describe('forest palette', () => {
  // Linen background, Pastel Earth surfaces, Green Kelp text, Olive Green decoration, Dark Burgundy accent.
  const HEX = ['#f6f4f0', '#e6dfd4', '#d7cab7', '#383c23', '#55593f', '#71774b', '#3e0911']
  const RGBA = [/^rgba\(56, 60, 35, 0?\.\d+\)$/, /^rgba\(246, 244, 240, 0?\.\d+\)$/] // Kelp and Linen with alpha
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
  it('paints the footer name and the chosen filter in Dark Burgundy', () => {
    const css = builtCss()
    expect(css).toMatch(/--pf-accent:\s*#3e0911/i)
    for (const sel of ['\\.pf-ftr__mark', "\\.pf-pl__filters button\\[aria-pressed=(?:'|\")?true(?:'|\")?\\]"]) {
      const rule = css.match(new RegExp(`${sel}\\[data-v-\\w+\\](?:\\[[^\\]]*\\])*\\{([^}]*)\\}`))?.[1] ?? ''
      expect(rule, sel).toContain('var(--pf-accent)')
    }
  })
})
