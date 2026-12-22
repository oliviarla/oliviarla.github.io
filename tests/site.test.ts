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

/** Width × height from a JPEG's start-of-frame marker. */
function jpegSize(b: Buffer): [number, number] {
  for (let i = 2; i + 9 < b.length; ) {
    if (b[i] !== 0xff) { i++; continue }
    const m = b[i + 1]
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
    i += 2 + b.readUInt16BE(i + 2)
  }
  return [0, 0]
}
/** Card <img> tags whose class list starts with `cls`. */
const cardImgs = (route: string, cls: string) => readPage(route).match(new RegExp(`<img[^>]*class="${cls}(?: [^"]*)?"[^>]*>`, 'g')) ?? []
const srcOf = (tag: string) => tag.match(/src="([^"]+)"/)?.[1]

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

type Heading = { level: number; title: string; text: string }

/** A case-study body as its h2–h4 headings in page order, each with the text up to the next heading. */
function caseOutline(html: string): Heading[] {
  const start = html.indexOf('class="pf-case')
  const body = html.slice(start, html.indexOf('pf-cs__back', start))
  const heads = [...body.matchAll(/<h([234])\b[^>]*>([\s\S]*?)<\/h\1>/g)]
  return heads.map((m, i) => ({
    level: Number(m[1]),
    title: visibleText(m[2]).replace(/\u200b/g, '').trim(), // the hidden header anchor holds a zero-width space
    text: visibleText(body.slice(m.index! + m[0].length, heads[i + 1]?.index ?? body.length)),
  }))
}

/** The challenges of a case study: each h3 under "Challenges", its h4 labels and all of its text. */
function challenges(outline: Heading[]) {
  const from = outline.findIndex((h) => h.level === 2 && h.title === 'Challenges')
  const out: { title: string; labels: string[]; text: string }[] = []
  for (const h of outline.slice(from + 1)) {
    if (h.level === 2) break
    if (h.level === 3) out.push({ title: h.title, labels: [], text: h.text })
    else if (out.length) { out.at(-1)!.labels.push(h.title); out.at(-1)!.text += ` ${h.text}` }
  }
  return out
}

const CASE_STUDIES = ['arcus-saas', 'spring-session-data-arcus', 'monitoring-system']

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

describe('docs on the portfolio design (2026-12-21)', () => {
  const nav = () => readPage('/backend/').match(/<header class="VPNav"[\s\S]*?<\/header>/)?.[0] ?? ''
  it('puts the mode toggle and a "Minkyeong Kim" pill in the docs header', () => {
    expect(nav()).toContain('class="mk-toggle"')
    expect(linkTo(nav(), '/', 'Minkyeong Kim')).toBe(true)
  })
  it('titles the docs "Footprint" with no emoji', () => {
    const title = nav().match(/<span[^>]*>([^<]*Footprint[^<]*)<\/span>/)?.[1]
    expect(title?.trim()).toBe('Footprint')
    expect(readPage('/backend/')).not.toContain('🐾')
  })
  it('drops the social icons and VitePress\'s own mode switch', () => {
    const h = readPage('/backend/')
    for (const c of ['VPSocialLink', 'VPNavBarAppearance', 'VPSwitchAppearance']) expect(h, c).not.toContain(c)
  })
  it('leaves none of the old green and orange, and no Noto face, in the built CSS', () => {
    const css = builtCss().toLowerCase()
    const old = ['#176b5b', '#23816f', '#0f584b', '#62c5af', '#82d7c4', '#45a993', '#e56b36', '#c9572e', '#f19a71', '#438bff', '#fbfaf6', '#111916']
    expect(old.filter((c) => css.includes(c))).toEqual([])
    // The dropped face was Noto Sans KR. VitePress's own default stack (overridden by --pf-sans) still names "Noto Color Emoji".
    expect(css.includes('noto sans')).toBe(false)
  })
  it('maps VitePress\'s colours and fonts onto the portfolio tokens', () => {
    const css = builtCss()
    expect(css).toMatch(/--vp-c-brand-1:\s*var\(--pf-ink\)/) // the minifier keeps the space in custom properties
    expect(css).toMatch(/--vp-font-family-base:\s*var\(--pf-sans\)/)
  })
  it('draws labels on a panel grey in --pf-sub, the grey that keeps 4.5:1 there in both modes (2026-12-22)', () => {
    // --pf-muted is 4.5:1 on the page but drops to about 4.46:1 on the dark panel and 4.2:1 on its hover grey.
    const tokens = readFileSync('docs/.vitepress/theme/tokens.css', 'utf8')
    const block = (sel: string) => tokens.match(new RegExp(`${sel}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
    const hex = (b: string, n: string) => b.match(new RegExp(`--pf-${n}:\\s*(#[0-9a-f]{6})`))?.[1] ?? ''
    const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
    const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
    for (const mode of [':root', 'html\\.dark']) for (const bg of ['panel', 'raise']) {
      expect(ratio(hex(block(mode), 'sub'), hex(block(mode), bg)), `${mode} sub on ${bg}`).toBeGreaterThanOrEqual(4.5)
    }
    const css = builtCss()
    const rule = (sel: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => s.split(',').some((x) => x.trim() === sel)).map(([, , b]) => b).join(';')
    for (const sel of ['.vp-doc th', '.vp-doc .custom-block .custom-block-title', '.vp-doc .doc-directory span']) expect(rule(sel), sel).toMatch(/(^|;)color:var\(--pf-sub\)/)
    for (const v of ['line-number', 'lang', 'tab-text']) expect(css, v).toMatch(new RegExp(`--vp-code-${v}-color:\\s*var\\(--pf-sub\\)`))
  })
  it('always underlines links in doc text and sets bold at 600', () => {
    const css = builtCss()
    const rule = (sel: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => s.split(',').some((x) => x.trim() === sel)).map(([, , b]) => b).join(';')
    expect(rule('.vp-doc a')).toMatch(/text-decoration(?:-line)?:underline/)
    expect(rule('.vp-doc strong')).toContain('font-weight:600')
  })
})

describe('one site-wide head, the same on every page (final review, 2026-12-22)', () => {
  const ROUTES = ['/', '/backend/', '/projects/arcus-saas', '/404']
  const geist = (h: string) => [...h.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="(https:\/\/fonts\.googleapis\.com\/css2\?family=Geist[^"]*)"/g)].map((m) => m[1])
  it('puts theme-color above the mode script, so the script can retint it before the first paint', () => {
    for (const route of ROUTES) {
      const h = readPage(route)
      const meta = h.search(/<meta[^>]*name="theme-color"/), script = h.indexOf('mk-appearance') // VitePress minifies the inline script, so match the key alone
      expect(meta, route).toBeGreaterThan(-1)
      expect(script, route).toBeGreaterThan(meta)
    }
  })
  it('links the same Geist stylesheet everywhere, so moving between portfolio and docs never swaps it', () => {
    const links = ROUTES.map((r) => geist(readPage(r)))
    for (const [i, l] of links.entries()) expect(l, ROUTES[i]).toHaveLength(1)
    expect(new Set(links.flat()).size).toBe(1)
    for (const r of ROUTES) expect(readPage(r), r).toContain('WantedSansVariable.css')
  })
  it('ships every page dark, so a visitor without JavaScript gets the dark site its browser bar promises (2026-12-22)', () => {
    for (const route of ROUTES) expect(readPage(route).match(/<html[^>]*>/)?.[0], route).toMatch(/\bclass="dark"/)
  })
  it('adds Bodoni as its own stylesheet on portfolio pages only', () => {
    expect(readPage('/')).toMatch(/<link[^>]*rel="stylesheet"[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?family=Bodoni\+Moda/)
    expect(readPage('/backend/')).not.toContain('Bodoni')
  })
  it('shows the top of the home page as the link preview of the home and projects pages (user, 2026-12-22)', () => {
    // Before, messengers took the first big picture on the page, the SaaS diagram. Case studies keep their own pictures.
    const og = (route: string) => readPage(route).match(/<meta property="og:image" content="([^"]+)"/)?.[1]
    for (const route of ['/', '/projects/']) {
      expect(og(route), route).toBe('https://oliviarla.github.io/images/og/home.jpg')
      expect(readPage(route), route).toContain('<meta name="twitter:card" content="summary_large_image"')
    }
    for (const s of CASE_STUDIES) expect(og(`/projects/${s}`), s).toBeUndefined()
    const file = join(DIST, 'images/og/home.jpg')
    expect(existsSync(file)).toBe(true)
    const jpg = readFileSync(file)
    expect(jpegSize(jpg)).toEqual([1200, 630])
    // WhatsApp drops previews over about 300 KB.
    expect(jpg.length).toBeLessThan(300_000)
  })
})

describe('a paw favicon on every page (2026-12-21)', () => {
  it('links the SVG, the ICO and the Apple touch icon from the portfolio and the docs', () => {
    for (const route of ['/', '/backend/']) {
      const h = readPage(route)
      expect(h, route).toMatch(/<link[^>]*rel="icon"[^>]*href="\/favicon\.svg"[^>]*type="image\/svg\+xml"/)
      expect(h, route).toMatch(/<link[^>]*rel="icon"[^>]*href="\/favicon\.ico"[^>]*sizes="32x32"/)
      expect(h, route).toMatch(/<link[^>]*rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/)
    }
  })
  it('draws the SVG on the black of the dark page', () => {
    const svg = readFileSync(join(DIST, 'favicon.svg'), 'utf8')
    expect(svg.trimStart().startsWith('<svg')).toBe(true)
    expect(svg).toContain('fill="#090909"')
  })
  it('packs a 16 and a 32 px picture into the ICO', () => {
    const ico = readFileSync(join(DIST, 'favicon.ico'))
    expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 2]) // reserved, type icon, two images
    expect([ico[6], ico[6 + 16]]).toEqual([16, 32])
  })
  it('makes the Apple touch icon 180×180', () => {
    const png = readFileSync(join(DIST, 'apple-touch-icon.png'))
    expect(png.subarray(12, 16).toString('latin1')).toBe('IHDR')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180])
  })
  it('drops the old green logo', () => {
    expect(existsSync(join(DIST, 'logo.svg'))).toBe(false)
  })
})

describe('one remembered mode for the whole site (2026-12-21)', () => {
  const hex = (v: string) => { const m = v.trim().toLowerCase(); return /^#[0-9a-f]{3}$/.test(m) ? '#' + [...m.slice(1)].map((c) => c + c).join('') : m }
  const tokens = (selector: string) => {
    const rules = [...builtCss().matchAll(/([^{}]+)\{([^{}]*--pf-bg:[^{}]*)\}/g)].filter((m) => m[1].trim() === selector)
    expect(rules, selector).toHaveLength(1)
    return Object.fromEntries([...rules[0][2].matchAll(/--pf-([\w-]+):([^;]+)/g)].map((m) => [m[1], hex(m[2])]))
  }
  it('starts every page dark from its own head script, not VitePress\'s', () => {
    for (const route of ['/', '/backend/', '/projects/arcus-saas']) {
      const html = readPage(route)
      expect(html, route).toContain('mk-appearance')
      expect(html, route).not.toContain('id="check-dark-mode"')
      expect(html.match(/<meta[^>]*name="theme-color"/g), route).toHaveLength(1) // the head script names it too, so count tags
      expect(html, route).toContain('content="#090909"')
    }
  })
  it('defines the light palette on :root and the dark palette on html.dark', () => {
    expect(tokens(':root')).toMatchObject({ bg: '#ffffff', panel: '#f5f5f5', raise: '#eeeeee', line: '#e8e8e8', 'line-strong': '#dddddd',
      ink: '#090909', sub: '#6b6b6b', body: '#575757', muted: '#707070', dot: '#2a2a2a' })
    expect(tokens('html.dark')).toMatchObject({ bg: '#090909', panel: '#111111', raise: '#181818', line: '#212121', 'line-strong': '#2a2a2a',
      ink: '#ffffff', sub: '#858585', body: '#9e9e9e', muted: '#7b7b7b', dot: '#d8d8d8' })
  })
})

describe('the light/dark toggle and the portfolio in both modes (2026-12-21)', () => {
  it('puts a round toggle before the Docs pill, labelled for both directions', () => {
    const hdr = readPage('/').match(/<header class="pf-hdr"[\s\S]*?<\/header>/)?.[0] ?? ''
    const toggle = hdr.indexOf('class="mk-toggle"'), docs = hdr.indexOf('href="/docs/"')
    expect(toggle).toBeGreaterThan(-1)
    expect(toggle).toBeLessThan(docs)
    expect(visibleText(hdr)).toContain('라이트 모드로 전환')
    expect(visibleText(hdr)).toContain('다크 모드로 전환')
    const rule = builtCss().match(/\.mk-toggle\[data-v-\w+\]\{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('width:34px')
    expect(rule).toContain('border-radius:50%')
  })
  it('never hides the page itself (a scoped :global() once compiled to html.dark{display:none})', () => {
    const hiding = [...builtCss().matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, sel, body]) => /display:none/.test(body) && sel.split(',').some((s) => /^\s*(html|:root|body)(\.dark|:not\(\.dark\))?\s*$/.test(s)))
      .map(([, sel]) => sel.trim())
    expect(hiding).toEqual([])
  })
  it('leaves no dark-only colour in the portfolio styles', () => {
    const css = builtCss()
    expect(css).not.toContain('#090909cc') // the header's black bar, now from --pf-bg
    expect(css).not.toContain('#ffffff1a') // the white ring around screenshots, now --pf-line-strong
  })
  it('asks the point clouds to repaint on a mode change', () => {
    const js = walk(join(DIST, 'assets'), '.js').map((f) => readFileSync(f, 'utf8')).join('\n')
    expect(js.includes('mk-appearance-change')).toBe(true) // booleans: a failing toContain would print the whole bundle
    expect(js.includes('#d8d8d8')).toBe(false) // the dot colour comes from --pf-dot
  })
})

describe('portfolio shell at /', () => {
  const h = () => readPage('/')
  it('has its own title and a single dark theme-color', () => {
    expect(h()).toContain('<title>Minkyeong Kim — Server Engineer</title>')
    expect(h().match(/<meta[^>]*name="theme-color"/g)).toHaveLength(1) // the mode script names it too, so count tags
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
    for (const s of ['( Portfolio )', '( 01 ) Manifesto', '( 02 ) About', '( 04 ) Career', '( 05 ) Projects', '서버 개발자 김민경입니다'])
      expect(t()).toContain(s)
    expect(h()).toContain('aria-label="Server Engineer"')
  })
  it('ends with the projects: no copyright line and no footer on the home page (user, 2026-12-22)', () => {
    expect(h()).not.toContain('<footer')
    expect(t()).not.toContain('©')
    expect(t()).not.toContain('Designed & built')
  })
  it('drops the "notes are in the Docs" line from the interests intro (user, 2026-12-22)', () => {
    expect(t()).not.toContain('공부한 내용은 Docs에 정리해 두었습니다')
    expect(t()).toContain('요즘 가장 오래 붙잡고 있는 주제들입니다.')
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
    for (const s of ['운영체제, 자료구조 등 컴퓨터공학의 기초 과목을 공부했습니다', '졸업 프로젝트에서는 OpenCV와 Kinfu로', '멀리서 찍어도 표면 디테일이 유지되도록 하는 방법을 연구했습니다'])
      expect(visibleText(career)).toContain(s)
    expect(linkTo(career, 'https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu', 'GitHub')).toBe(true)
  })
  it('uses the user\'s About text, stack facts and interest wording', () => {
    // Polished for interviewers on 2026-12-20: who, where and what first, the same facts as the user's sentences.
    for (const s of ['2022년부터 JaM2in에서 분산 캐시 Arcus를 다루며', '캐시 클러스터를 운영하는 시스템과 개발자가 Arcus를 쉽게 쓰도록 돕는 라이브러리를 만들어 왔습니다',
      '프레임워크 아래 동작 원리까지 내려가 근본 원인을 찾습니다', '해 보지 않은 일에도 먼저 부딪쳐 보는 편이라',
      'Java · Kotlin · Go · Spring', 'Kubernetes · AWS · Kafka', 'DDD와 클린 아키텍처, 확장에 강한 구조 설계', '캐시 클러스터를 직접 운영하며 마주한 장애 복구, 지표 관측, 데이터 정합성'])
      expect(t()).toContain(s)
    for (const s of ['트래픽이 몰리는 서비스', '변경에 강한 설계', 'Kafka · Kubernetes · AWS', '세뇌', '볼 수 있어요', 'Kafka로 흐르는']) expect(t()).not.toContain(s)
  })
  it('says who the owner is and what they built before the first scroll, and puts results on the cards', () => {
    const hero = visibleText(h().match(/<section id="top"[\s\S]*?<\/section>/)![0])
    expect(hero).toContain('분산 캐시 Arcus의 모니터링 시스템, 세션 라이브러리, SaaS를 만들어 온 서버 개발자입니다')
    const work = visibleText(h().match(/<section id="work"[\s\S]*?<\/section>/)![0])
    for (const s of ['설계부터 구현까지 이끌고 있습니다', '세션 인덱스 불일치를 조회 시점에 바로잡도록 설계했습니다', '디스크 사용량을 70% 줄였습니다']) expect(work).toContain(s)
    const career = visibleText(h().match(/<section id="career"[\s\S]*?<\/section>/)![0])
    expect(career).toContain('대규모 모니터링 시스템, Spring Session 라이브러리, AWS 기반 SaaS를 설계하고 개발했습니다')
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
      const footer = route === '/' ? ['<footer></footer>'] : html.match(/<footer[\s\S]*?<\/footer>/) // the home page has none (2026-12-22)
      expect(footer, route).toBeTruthy()
      expect(visibleText(footer![0]), route).not.toMatch(/\b20\d\d\b/)
      expect(html, route).not.toContain('Olivia Kim')
      expect(html, route).not.toMatch(/OLIVIA KIM/i)
      expect(html, route).toContain('Minkyeong Kim')
    }
  })
  it('leaves the owner\'s name out of the footer; the header already shows it on every page', () => {
    // The user dropped the large footer name (2026-12-21), then the small copyright line (2026-12-22).
    for (const route of ['/projects/', '/projects/arcus-saas']) {
      const footer = readPage(route).match(/<footer[\s\S]*?<\/footer>/)![0]
      expect(footer, route).not.toContain('pf-ftr__mark')
      expect(visibleText(footer), route).not.toContain('Minkyeong Kim')
    }
  })
  it('keeps the manifesto readable without JS and exposes it once to screen readers', () => {
    // Plan ruling (Task 3): the sentence is exposed through one visually hidden span, not aria-label on <p>.
    const sentence = '보이지 않는 곳에서 오래 버티는 시스템부터 고객이 직접 쓰는 제품까지 만듭니다.'
    expect(h().split(sentence).length - 1).toBe(1)
    expect(h()).not.toMatch(/style="[^"]*opacity:\s*0\.16/)
    expect(h()).not.toMatch(/translateY\(\d+%\)/)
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
    // Sustainable DB Operations replaced Event Streaming (user, 2026-12-21): it carries the cache-operations experience.
    for (const s of ['Distributed Systems', 'JVM & Concurrency', 'Sustainable DB Operations', 'Software Architecture']) expect(t()).toContain(s)
    expect(t()).not.toContain('Event Streaming')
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
  it('lists the three core projects, with a filter only for categories that have one', () => {
    // Footprint was taken off the project list (user, 2026-12-21); with it went the only Side project.
    const h = readPage('/projects/'), t = visibleText(h)
    for (const s of ['SaaS for Arcus Cache with AWS', 'Spring Session Data Arcus', 'Monitoring System']) expect(t).toContain(s)
    for (const s of ['주문 파이프라인', '캐시 클러스터 무중단', 'Netty 기반 커넥션', 'Footprint', '기술 문서 공간', 'Visit site']) expect(t).not.toContain(s)
    expect(h.match(/class="pf-pl__card"/g)).toHaveLength(3)
    expect(t).toContain('( Index ) Projects — 3')
    expect([...h.matchAll(/<button[^>]*aria-pressed="[^"]*"[^>]*>([^<]*)<\/button>/g)].map((m) => m[1])).toEqual(['All', 'Server', 'Web Service', 'Infra'])
    expect(linkTo(h, '/projects/monitoring-system.html', 'Read case study')).toBe(true)
    expect(existsSync(join(DIST, 'images/projects/footprint'))).toBe(false)
    expect(existsSync('docs/projects/_footprint.md')).toBe(false)
  })
  it('describes the list as work projects told as context and challenges', () => {
    const t = visibleText(readPage('/projects/'))
    expect(t).toContain('실무에서 맡았던 프로젝트입니다')
    expect(t).toContain('과제마다 문제, 접근, 결과를 정리했습니다')
    expect(t).not.toMatch(/개인 작업|배운 점/)
  })
  it('links back home once at the end of a case study and of the list', () => {
    // The case study's own row kept "← All projects"; the footer carries "← Back to home" (user, 2026-12-21).
    const homeLinks = (html: string) => [...html.matchAll(/<a\b[^>]*\bhref="\/"[^>]*>([\s\S]*?)<\/a>/g)].filter((m) => visibleText(m[1]).includes('Back to home'))
    for (const route of ['/projects/', ...CASE_STUDIES.map((s) => `/projects/${s}`)]) expect(homeLinks(readPage(route)), route).toHaveLength(1)
    expect(linkTo(readPage('/projects/arcus-saas'), '/projects/', '← All projects')).toBe(true)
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
  it('lists the projects one per row, picture left and text right from 1100px (2026-12-22)', () => {
    // Three cards in a two-column grid left the last one alone; one per row has no orphan, filtered or not.
    const css = builtCss()
    expect(css.match(/\.pf-pl__grid\[[^{]*\{([^}]*)\}/)?.[1]).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/)
    const wide = [...css.matchAll(/@media \(min-width:\s*1100px\)\{((?:[^{}]*\{[^}]*\})*)\}/g)].map((m) => m[1]).join('')
    const rule = (cls: string) => wide.match(new RegExp(`\\.${cls}\\[[^{]*\\{([^}]*)\\}`))?.[1] ?? ''
    expect(rule('pf-pl__card')).toContain('flex-direction:row')
    expect(rule('pf-pl__img')).toContain('border-right:1px solid')
    expect(rule('pf-pl__img')).toContain('border-bottom:0')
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
    // Since light mode (2026-12-21) code follows html.dark like the docs, so the old always-dark override is gone.
    expect(builtCss()).not.toMatch(/\.pf \.vp-code span\{color:var\(--shiki-dark/)
  })
  it('lets route changes jump to the top instead of animating the scroll', () => {
    expect(builtCss()).not.toMatch(/html:has\(\.pf\)\{[^}]*scroll-behavior:smooth/)
  })
  it('renders a case study with meta, links back and no team size', () => {
    const t = visibleText(readPage('/projects/arcus-saas'))
    for (const s of ['Period', 'Role', 'Stack', '← All projects']) expect(t).toContain(s)
    expect(t).not.toMatch(/\bTeam\b|팀 구성/) // team size was dropped on 2026-12-18; Role carries "1인 개발" or "리드" when it matters
  })
  it('tells every case study as Context and Challenges, with no placeholder left', () => {
    // A project holds several problems, each with its own approach (user, 2026-12-20), so one
    // Problem section and one Approach section could not show which answer went with which problem.
    // Outcome and Learnings were dropped (user, 2026-12-21): the challenges already carry them.
    for (const slug of CASE_STUDIES) {
      const html = readPage(`/projects/${slug}`)
      const o = caseOutline(html)
      expect(o.filter((h) => h.level === 2).map((h) => h.title), slug).toEqual(['Context', 'Challenges'])
      expect(visibleText(html), slug).not.toMatch(/\[[^\]\n]{4,}\]/)
      const cs = challenges(o)
      expect(cs.length, slug).toBeGreaterThan(0)
      for (const c of cs) expect(['Problem,Approach', 'Problem,Approach,Result'], `${slug}: ${c.title}`).toContain(c.labels.join(','))
      // Headings below Challenges belong to it: no h3 or h4 anywhere else.
      const from = o.findIndex((h) => h.title === 'Challenges')
      expect(o.filter((h, i) => h.level > 2 && i < from), slug).toEqual([])
    }
  })
  it('puts each approach under the problem it answers', () => {
    // [a line of the problem, lines of the approach that answers it]
    const pairs: Record<string, string[][]> = {
      'arcus-saas': [
        ['스스로 복구되는 구조가 필요했습니다', 'Systemd(enable)로 띄워', '리전 단위로 EC2 인스턴스 목록을 짧은 주기로 조회해'],
        ['사람 손을 거치지 않고', 'OpenTofu로 AWS 리소스와 캐시 프로세스 배치를 코드로 관리해', '작업 큐와 스레드를 직접 구현했습니다'],
        ['고객마다 VPC를 따로 두면', '사용자끼리 VPC를 공유하는 플랜을 만들어, 소규모 고객이 많을 때 인프라 비용을 줄일 수 있게 했습니다'],
      ],
      'spring-session-data-arcus': [
        ['세션 데이터와 인덱스 데이터 중 하나만 지워지면 둘이 어긋납니다', '인덱스를 조회하면서 실제로 없는 세션은 인덱스에서 지웁니다', 'stale data가 남지 않게 했습니다'],
        ['저장소만 Arcus로 바꿀 수 있어야 했습니다', 'Spring Boot AutoConfiguration으로 설정을 자동화했습니다'],
      ],
      'monitoring-system': [
        ['Prometheus 단일 서버', '여러 시계열 DB를 직접 비교한 뒤', '저장소를 Prometheus에서 VictoriaMetrics로 옮겼습니다',
          '많은 기업이 쓰는 기술보다 지금 구조와 요구에 맞는 기술을 기준으로 골랐습니다',
          '디스크 사용량을 기존 대비 70% 줄였습니다', 'timeout 오류를 해결했습니다', '네이버, 라인플러스 규모의 데이터도 문제없이 수집되는 것을 직접 운영하며 확인했습니다'],
      ],
    }
    for (const [slug, list] of Object.entries(pairs)) {
      const cs = challenges(caseOutline(readPage(`/projects/${slug}`)))
      for (const [problem, ...rest] of list) {
        const c = cs.filter((x) => x.text.includes(problem))
        expect(c, `${slug}: ${problem}`).toHaveLength(1)
        for (const s of rest) expect(c[0].text, `${slug}: ${problem}`).toContain(s)
      }
    }
  })
  it('numbers the challenges and sets Problem, Approach and Result as mono labels', () => {
    const css = builtCss()
    expect(css).toMatch(/\.pf-case\[data-v-\w+\][^{]*h3:{1,2}before\{[^}]*content:counter\(pf-challenge,\s*decimal-leading-zero\)/)
    expect(css).toMatch(/\.pf-case\[data-v-\w+\][^{]*h3\{[^}]*counter-increment:pf-challenge/)
    expect(css.match(/\.pf-case\[data-v-\w+\][^{,]*h4\{([^}]*)\}/)?.[1]).toContain('font-family:var(--pf-mono)')
  })
  it('tells each core project in the user\'s own words', () => {
    // Polished for interviewers on 2026-12-20, then regrouped into challenges the same day.
    const facts: Record<string, string[]> = {
      'arcus-saas': ['Web Service · 2026/02 — Present', '설계 · 구현 리드', 'Spring Boot · Kotlin · OpenTofu · Next.js · AWS Lambda',
        '사용자가 웹에서 직접 Arcus 캐시 클러스터를 만들고 관리하는 SaaS입니다', '필요한 만큼 작게 시작해 자유롭게 쓸 수 있습니다',
        '사람이 매번 개입하지 않아도 스스로 복구되는 구조가 필요했습니다', 'OpenTofu로 AWS 리소스와 캐시 프로세스 배치를 코드로 관리해',
        '작업 큐와 스레드를 직접 구현했습니다', 'Systemd(enable)로 띄워', '리전 단위로 EC2 인스턴스 목록을 짧은 주기로 조회해',
        'Orca와 Claude Code를 활용해', '사용자끼리 VPC를 공유하는 플랜을 만들어, 소규모 고객이 많을 때 인프라 비용을 줄일 수 있게 했습니다'],
      'spring-session-data-arcus': ['Server · 2023/10 — Present', '설계 및 개발', 'Spring Session · Spring Boot · Java',
        'Arcus를 Spring Session의 세션 저장소로 쓸 수 있게 해 주는 라이브러리를 설계하고 개발했습니다',
        '세션 데이터와 인덱스 데이터 중 하나만 지워지면 둘이 어긋납니다', '어노테이션으로 세션 저장소를 켜고, Spring Boot AutoConfiguration으로 설정을 자동화했습니다',
        '인덱스를 조회하면서 실제로 없는 세션은 인덱스에서 지웁니다', 'stale data가 남지 않게 했습니다'],
      'monitoring-system': ['Infra · 2022/07 — Present', '기능 설계 · 구현',
        '디스크 사용량이 빠르게 늘어나 장기 데이터를 보관하기 어려웠고', '저장소를 Prometheus에서 VictoriaMetrics로 옮겼습니다',
        '여러 VictoriaMetrics를 하나처럼 조회합니다', '샘플당 저장 용량도 줄였습니다',
        '네이버, 라인플러스 규모의 데이터도 문제없이 수집되는 것을 직접 운영하며 확인했습니다', '디스크 사용량을 기존 대비 70% 줄였습니다',
        'timeout 오류를 해결했습니다', '많은 기업이 쓰는 기술보다 지금 구조와 요구에 맞는 기술을 기준으로 골랐습니다'],
    }
    for (const [slug, lines] of Object.entries(facts)) {
      const t = visibleText(readPage(`/projects/${slug}`))
      for (const s of lines) expect(t, slug).toContain(s)
    }
    // The card summary shows on the list, not on the case study.
    expect(visibleText(readPage('/projects/'))).toContain('Arcus 고객사인 네이버, 라인플러스의 대규모 캐시 지표를 수집하는 모니터링 시스템입니다')
    expect(linkTo(readPage('/projects/spring-session-data-arcus'), 'https://github.com/jam2in/spring-session-arcus', 'GitHub')).toBe(true)
    expect(visibleText(readPage('/projects/arcus-saas'))).not.toMatch(/Opentofu|Terraform|5분 이상/)
  })
  it('shows the monitoring dashboard whole on its case study', () => {
    const SRC = '/images/projects/monitoring-system/dashboard.png'
    expect(existsSync(join(DIST, SRC))).toBe(true)
    // Case study: an informative image with alt text, linked to the full-size file.
    const cs = readPage('/projects/monitoring-system').match(/<figure class="pf-cs__shot"[\s\S]*?<\/figure>/)?.[0] ?? ''
    expect(cs).toMatch(new RegExp(`<a[^>]*href="${SRC}"`))
    expect(cs).toMatch(new RegExp(`<img[^>]*src="${SRC}"[^>]*alt="[^"]*Grafana[^"]*"`))
    expect(readPage('/projects/arcus-saas')).not.toContain('pf-cs__shot')
    // Cards show the laptop picture instead of the bare screen (2026-12-20).
    for (const cls of ['pf-work__shot', 'pf-pl__shot']) expect(readPage('/') + readPage('/projects/')).not.toContain(cls)
  })
  it('gives every card a 1600×1200 picture of its own, made for the site (2026-12-20)', () => {
    // The dark (default) picture of each card; a light twin, if any, is checked in the next test.
    const covers = (route: string, cls: string) => cardImgs(route, cls).filter((t) => !t.includes('pf-cover-light')).map(srcOf)
    const home = ['arcus-saas', 'spring-session-data-arcus', 'monitoring-system'].map((s) => `/images/projects/${s}/cover.jpg`)
    expect(covers('/', 'pf-work__cover')).toEqual(home)
    expect(covers('/projects/', 'pf-pl__cover')).toEqual(home)
    for (const src of home) {
      const file = join(DIST, src)
      expect(existsSync(file), src).toBe(true)
      expect(jpegSize(readFileSync(file)), src).toEqual([1600, 1200])
      expect(statSync(file).size, src).toBeLessThan(400 * 1024)
    }
  })
  it('swaps in light pictures for every card in light mode (2026-12-21, monitoring 2026-12-22)', () => {
    // Monitoring's light twin is a silver laptop on a light panel; its screen stays the real (dark) dashboard.
    const lightSrc = CASE_STUDIES.map((s) => `/images/projects/${s}/cover-light.jpg`)
    for (const [route, cls] of [['/', 'pf-work__cover'], ['/projects/', 'pf-pl__cover']]) {
      const imgs = cardImgs(route, cls)
      expect(imgs.filter((t) => t.includes('pf-cover-light')).map(srcOf), route).toEqual(lightSrc)
      expect(imgs.filter((t) => t.includes('pf-cover-dark')).map(srcOf), route).toEqual(lightSrc.map((s) => s.replace('-light', '')))
      for (const t of imgs.filter((x) => x.includes('pf-cover-light'))) expect(t, route).toContain('loading="lazy"')
    }
    for (const src of lightSrc) {
      const file = join(DIST, src)
      expect(existsSync(file), src).toBe(true)
      expect(jpegSize(readFileSync(file)), src).toEqual([1600, 1200])
      expect(statSync(file).size, src).toBeLessThan(400 * 1024)
    }
    // img in the selectors outranks the cards' scoped display:block.
    const css = builtCss()
    expect(css).toMatch(/(?:^|[},])\.pf img\.pf-cover-light\{display:none\}/)
    expect(css).toMatch(/html:not\(\.dark\) \.pf img\.pf-cover-light\{display:block\}/)
    expect(css).toMatch(/html:not\(\.dark\) \.pf img\.pf-cover-dark\{display:none\}/)
  })
  it('puts a wide drawing of the diagram under the SaaS and Spring titles in the mode\'s colours; monitoring keeps its dashboard (user, 2026-12-22)', () => {
    for (const slug of ['arcus-saas', 'spring-session-data-arcus']) {
      const fig = readPage(`/projects/${slug}`).match(/<figure class="pf-cs__figure"[\s\S]*?<\/figure>/)?.[0] ?? ''
      const imgs = fig.match(/<img[^>]*>/g) ?? []
      const srcs = [`/images/projects/${slug}/diagram.jpg`, `/images/projects/${slug}/diagram-light.jpg`]
      expect(imgs.map(srcOf), slug).toEqual(srcs)
      expect(imgs[0], slug).toContain('pf-cover-dark')
      expect(imgs[1], slug).toContain('pf-cover-light')
      for (const t of imgs) expect(t, slug).toMatch(/alt="[^"]{10,}"/) // both carry the description; only one is shown
      expect(readPage(`/projects/${slug}`), slug).not.toContain('pf-cs__shot')
      for (const src of srcs) {
        const file = join(DIST, src)
        expect(jpegSize(readFileSync(file)), src).toEqual([2400, 1200]) // 2:1, about as tall as the dashboard panel
        expect(statSync(file).size, src).toBeLessThan(400 * 1024)
      }
    }
    expect(readPage('/projects/monitoring-system')).not.toContain('pf-cs__figure')
  })
  it('crops the empty sides of the diagram on a phone so its text stays readable (2026-12-22)', () => {
    // The drawing sits in the middle ~58% of the 2:1 picture; 4:3 keeps all of it.
    const phone = [...builtCss().matchAll(/@media \(max-width:\s*640px\)\{((?:[^{}]*\{[^}]*\})*)\}/g)].map((m) => m[1]).join('')
    const rule = phone.match(/\.pf-cs__figure img\[[^{]*\{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toMatch(/aspect-ratio:\s*4\s*\/\s*3/)
    expect(rule).toContain('object-fit:cover')
  })
  it('numbers a card without a picture 01, 02… (a Roman "I" is a bare bar in Geist)', () => {
    const nums = (route: string, cls: string) => [...readPage(route).matchAll(new RegExp(`<span class="${cls}"[^>]*>([^<]*)</span>`, 'g'))].map((m) => m[1])
    // Every card has a picture since 2026-12-20, so no number shows; cardNumber's own test covers the fallback.
    expect(nums('/', 'pf-work__num')).toEqual([])
    expect(nums('/projects/', 'pf-pl__num')).toEqual([])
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
      expect(js).not.toContain('인스턴스 교체 감지')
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
    expect(css).toMatch(/html:has\(\.pf\) body\{[^}]*background:var\(--pf-bg\)/) // #090909 in dark, see the token test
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
  it('sets the hero, section and page titles in Bodoni Moda, italic only for the hero, and everything else in Geist, with Geist Mono for labels', () => {
    // The user kept the magazine-like hero face of the first design, then asked for it on section titles too (2026-12-20),
    // then kept the italic for "Server Engineer" alone (2026-12-21). Names of things (cards, challenges, career) stay in Geist / Wanted Sans.
    const css = builtCss()
    expect(css).toMatch(/--pf-sans:\s*"?Geist"?,/)
    expect(css).toMatch(/--pf-mono:\s*"?Geist Mono"?,/)
    expect(css).toMatch(/--pf-serif:\s*"?Bodoni Moda"?,/)
    const serif = [...css.matchAll(/([^{}]+)\{([^}]*var\(--pf-serif\)[^}]*)\}/g)]
    // The header name joined them, upright (user, 2026-12-22).
    expect(serif.map((m) => m[1].replace(/\[data-v-\w+\]/g, '').trim()).sort()).toEqual(
      ['.pf-case h2', '.pf-cs__title', '.pf-hdr__logo', '.pf-hero__title', '.pf-pl__title', '.pf-sh__title'])
    const italic = serif.filter((m) => m[2].includes('font-style:italic')).map((m) => m[1].replace(/\[data-v-\w+\]/g, '').trim())
    expect(italic).toEqual(['.pf-hero__title'])
    // Bodoni is loaded at 400 only; a heavier weight would be faked by the browser.
    const logo = serif.find((m) => m[1].includes('.pf-hdr__logo'))?.[2] ?? ''
    expect(logo).toContain('font-weight:400')
    const label = css.match(/\.pf \.pf-label\{([^}]*)\}/)?.[1] ?? ''
    expect(label).toContain('var(--pf-mono)')
    expect(label).not.toContain('uppercase')
  })
  it('keeps Hangul out of the Bodoni titles, which have no Hangul and would switch face mid-title', () => {
    const titles = (html: string, cls: string) =>
      [...html.matchAll(new RegExp(`<(h[1-3])\\b[^>]*class="[^"]*${cls}[^"]*"[^>]*>([\\s\\S]*?)</\\1>`, 'g'))].map((m) => visibleText(m[2]))
    const found = [
      ...titles(readPage('/'), 'pf-hero__title'), ...titles(readPage('/'), 'pf-sh__title'),
      ...titles(readPage('/projects/'), 'pf-pl__title'),
      ...CASE_STUDIES.flatMap((s) => [...titles(readPage(`/projects/${s}`), 'pf-cs__title'),
        ...caseOutline(readPage(`/projects/${s}`)).filter((h) => h.level === 2).map((h) => h.title)]),
    ]
    expect(found.length).toBeGreaterThanOrEqual(5 + 1 + 3 * 3)
    expect(found.filter((t) => /[가-힣]/.test(t))).toEqual([])
  })
})
