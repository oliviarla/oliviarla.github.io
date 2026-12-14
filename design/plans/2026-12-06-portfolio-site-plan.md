# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/` into the Olivia Kim portfolio home and add `/projects/` and one case-study page per project. Move the docs home to `/docs/`. Do all of it inside the existing VitePress site. The hero has a cat paw-print trail that stamps one print at a time and recedes toward the upper right, shrinking as it goes (Task 7).

**Architecture:**
- `FootprintLayout.vue` sends pages whose frontmatter has `layout: portfolio` to a self-contained `PortfolioLayout.vue`. That layout has its own header and footer, and its tokens are scoped under `.pf` so it is always light. Every other page keeps the default docs theme.
- All copy lives in frontmatter: `docs/index.md` for the home page and `docs/projects/*.md` for projects. A VitePress data loader turns the project files into a typed list.
- Motion is plain Vue, `requestAnimationFrame`, Canvas 2D and, for the hero paw trail, inline SVG with the Web Animations API. It only runs while the element is on screen and the tab is visible, and never under `prefers-reduced-motion`.

**Tech Stack:**
- VitePress 1.6.4, Vue 3.5, TypeScript, Canvas 2D.
- New dev dependency: Vitest 5.1.1.
- Playwright 1.65.1, installed in the scratchpad only and used for visual checks.

**Spec:** `design/2026-12-05-portfolio-site-design.md`
- Copy and visual source: `design/prototype/Main.dc.html` and `design/prototype/Projects.dc.html`.
- The prototypes use a template format and cannot be opened in a browser. Read their markup, inline styles and script as the reference. Line numbers below point into them.
- Ignore the cat code in `Main.dc.html:489-790`. The cat was dropped; the hero has a paw trail instead.
- Paw-trail source: `design/prototype/paw-trail.html`. This one opens in a browser.

## Global Constraints

- **Doc URLs:** Every existing `docs/<category>/**/*.md` page keeps its URL. Category names stay as they are ("Backend" included).
- **Copy:** Components contain no copy. All portfolio text comes from frontmatter. The only exceptions are these fixed UI labels:
  - `DOCS`
  - `Scroll`
  - `Read case study →`
  - `Visit site →`
  - `View all projects →`
  - `All` / `Server` / `Infra` / `Side`
  - `← Back to home`
  - `← All projects`
  - `Docs →`
  - `Period` / `Role` / `Team` / `Stack` / `Links`
  - `Download Résumé (PDF) ↓`
- **Public contacts only:** `https://github.com/oliviarla`, `https://www.linkedin.com/in/imoliviarla/` and `imoliviarla@gmail.com`. The string `jam2in` must never appear in the built site.
- **Wording:** Use "Server Engineer" or "Server" on portfolio pages. Never "Backend".
- **Colors:** Use only these.
  - Background `#f6f4f0`
  - Stone `#ebe6de`
  - Sand `#e4ded4` and `#dfd8cc`
  - Ink `#1a1a1a`
  - Body text `#3c3832`
  - Secondary text `#5f5a52`
  - Lines `rgba(26,26,26,0.12)`
  - Point-cloud dots `#24211d`
  - Paw prints use Ink `#1a1a1a`.
- **Fonts:** Bodoni Moda (logo and titles; the hero title is italic), Inter and Noto Sans KR (UI and body), Noto Serif KR 300 (manifesto). Load them on portfolio pages only. The stylesheet URL is the one at `Main.dc.html:11`.
- **Small labels:** 11.5px, uppercase, `letter-spacing: 0.14em`.
- **Logo:** `OLIVIA KIM`, Bodoni Moda 30px, `letter-spacing: 0.34em`.
- **Layout:** Max width 1440px. Side padding 40px, or 20px at widths of 640px and below. The hero is 615px tall on desktop and at least 680px on phones.
- **Always light:** Portfolio pages stay light even when docs dark mode is on.
- **No-JS:** All text must be readable with JavaScript off. Motion may hide text only after the client marks the element ready.
- **Reduced motion:** Under `prefers-reduced-motion: reduce` there is no motion and all text is fully shown.
- **Pausing:** Animations pause when offscreen or when the tab is hidden.
- **Dependencies:** This plan adds no runtime dependencies. The only dev dependency it adds is `vitest`, pinned to exactly `5.1.1`.
- **Git:** Commit on the current branch only. Never push, and never merge to `main`: merging deploys the placeholder copy to the live site.
- **`$PW`:** In this plan, `$PW` means `/private/tmp/claude-501/-Users-oliviarla-orca-workspaces-oliviarla-github-io-lanternfish/b998c813-1ba2-46c4-a758-9f790f5095a4/scratchpad/pw`.

## Review Focus

1. **Client-side navigation between docs and portfolio.** Example: from dark-mode `/docs/`, click `Olivia Kim`, then `DOCS`. The title, theme-color and fonts must switch without a reload, and the portfolio must stay light. Checked in Task 1 Step 10 and Task 8.
2. **Phone width (390px).** The header, the two-line hero title, the paw trail, career rows and filter buttons cause no horizontal scroll, and the paw trail does not cover the title. Checked in Tasks 7 and 8 with `overflow=0`.
3. **Korean text in per-character reveal.** Hangul, spaces and punctuation split correctly, and a screen reader reads the sentence once. Covered by the Korean `splitTitle` and `charOpacities` tests in Task 3, and by the single `aria-label` site test in Task 4.
4. **Mistakes the user makes later in a project file.** A missing `title` or an unknown category like `Backend` fails the build with a message naming the file and field, instead of rendering a blank card. Covered by the `toProjects` tests in Task 2.
5. **Fast scroll and resize.** Scroll progress stays within [0,1] for any rect. Tile canvases resize with the DPR cap and are not blurry or stretched. The paw trail rebuilds for the new hero size. Covered by the `statementProgress` clamp test in Task 3, the `pawLayout` tests in Task 7 and the Task 8 screenshots at 390 and 1440.

---

### Task 1: Site skeleton (test harness, docs home at `/docs/`, portfolio shell)

**Files:**
- Modify: `package.json`
  - Add devDependency `vitest` `5.1.1`.
  - Add script `"test": "vitest run"`.
- Create: `vitest.config.ts`
  - `environment: 'node'`.
  - Include `docs/.vitepress/**/*.test.ts`, `scripts/**/*.test.ts` and `tests/**/*.test.ts`.
  - Exclude `docs/.vitepress/cache/**` and `docs/.vitepress/dist/**`.
- Modify: `.github/workflows/deploy.yml`. Add a step named `Test` that runs `npm test`, right after `Build with VitePress`.
- Create: `docs/docs/index.md`. Copy the current `docs/index.md` byte for byte.
- Modify: `docs/index.md`. Replace it with frontmatter only:
  - `layout: portfolio`
  - `page: home`
  - `title: Olivia Kim — Server Engineer`
  - `titleTemplate: false`
  - `description: 동작 원리를 끝까지 파고들어, 오래 버티는 시스템을 만드는 서버 개발자 Olivia Kim의 포트폴리오`
  - `search: false`
- Modify: `docs/.vitepress/navigation.mts:105`. Change the `문서 홈` link from `/` to `/docs/`.
- Modify: `docs/.vitepress/config.mts`.
  - Remove the global `theme-color` meta from `head`.
  - Add `themeConfig.logoLink: '/docs/'`.
  - Add `themeConfig.nav: [{ text: 'Olivia Kim', link: '/' }]`.
  - Add `transformPageData: withPortfolioHead`.
- Create: `docs/.vitepress/portfolioHead.mts`.
- Modify: `docs/.vitepress/theme/FootprintLayout.vue`.
- Create: `docs/.vitepress/theme/portfolio/PortfolioLayout.vue`, `PortfolioHeader.vue`, `PortfolioFooter.vue` and `portfolio.css`.
- Test: `docs/.vitepress/portfolioHead.test.ts` and `tests/site.test.ts`.

**Interfaces:**

Produces `withPortfolioHead(pageData: PageData): void` in `docs/.vitepress/portfolioHead.mts`:
- It sets `pageData.frontmatter.head`.
- Every page gets exactly one `theme-color` meta: `#f6f4f0` when `frontmatter.layout === 'portfolio'`, otherwise `#438bffff`.
- Portfolio pages also get:
  - Google Fonts `preconnect` links to `https://fonts.googleapis.com` and to `https://fonts.gstatic.com` (`crossorigin`).
  - The font stylesheet link.
  - `og:title` (from `frontmatter.title`), `og:description` (from `frontmatter.description`) and `og:type` = `website`.
- It is idempotent, because the dev server can call it more than once for the same page.

Produces `PortfolioLayout.vue`:
- Its root is `<div class="pf">`.
- It renders `<PortfolioHeader/>`, then `<main>` with the page component chosen by `frontmatter.page` (`'home' | 'projects' | 'project'`), then `<PortfolioFooter :variant/>`.
- In this task the `<main>` is empty. Tasks 4 and 6 fill it.

Produces `PortfolioFooter.vue` with prop `variant: 'home' | 'sub'`:
- `home` follows `Main.dc.html:254-264`: stone background, a large `aria-hidden` wordmark `OLIVIA KIM`, and a bar with `© 2026 Olivia Kim` and `Designed & built by Olivia Kim`.
- `sub` follows `Projects.dc.html:174-180`: page background with a top line, a row of `← Back to home` (→ `/`) and `Docs →` (→ `/docs/`), then the wordmark.

Produces `tests/site.test.ts` helpers. Later tasks reuse them:
- `readPage(route: string): string`:
  - It reads the built HTML from `docs/.vitepress/dist`.
  - Route mapping: `/` → `index.html`; a route ending in `/` → `<route>index.html`; anything else → `<route>.html`.
  - If `dist` is missing, it throws `Run npm run docs:build first`.
- `visibleText(html: string): string`: removes `<script>…</script>` and `<style>…</style>`, strips tags, decodes `&amp;`, and collapses whitespace.
- `linkTo(html: string, href: string, text: string): boolean`: true when an `<a …href="<href>"…>` element contains `<text>` before its `</a>`.

**Steps:**

- [ ] **Step 1: Install Vitest**

  Run: `npm i -D --save-exact vitest@5.1.1`

  Expected: `package.json` devDependencies contains `"vitest": "5.1.1"`.

- [ ] **Step 2: Write the failing unit tests in `docs/.vitepress/portfolioHead.test.ts`**

```ts
const metas = (head: any[], name: string) => head.filter(([t, a]) => t === 'meta' && a.name === name)

it('gives portfolio pages a light theme-color, fonts and og tags', () => {
  const pd: any = { frontmatter: { layout: 'portfolio', title: 'Olivia Kim — Server Engineer', description: 'd' } }
  withPortfolioHead(pd)
  const head = pd.frontmatter.head
  expect(metas(head, 'theme-color')).toEqual([['meta', { name: 'theme-color', content: '#f6f4f0' }]])
  expect(head.some(([t, a]: any) => t === 'link' && a.rel === 'stylesheet' && a.href.startsWith('https://fonts.googleapis.com/css2?family=Bodoni+Moda'))).toBe(true)
  expect(head).toContainEqual(['meta', { property: 'og:title', content: 'Olivia Kim — Server Engineer' }])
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
```

- [ ] **Step 3: Run the tests and confirm they fail**

  Run: `npx vitest run docs/.vitepress/portfolioHead.test.ts`

  Expected: FAIL. The module `./portfolioHead.mjs` cannot be resolved.

- [ ] **Step 4: Implement `withPortfolioHead` in `docs/.vitepress/portfolioHead.mts` and wire it into `config.mts`**

  Copy the font URL from `Main.dc.html:11`, decoding `&amp;` to `&`.

- [ ] **Step 5: Run the tests and confirm they pass**

  Run: `npx vitest run docs/.vitepress/portfolioHead.test.ts`

  Expected: 3 passed.

- [ ] **Step 6: Write the failing site tests in `tests/site.test.ts`**

```ts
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
  it('adds an "Olivia Kim" link back to the portfolio', () => {
    expect(linkTo(readPage('/backend/'), '/', 'Olivia Kim')).toBe(true)
  })
  it('keeps every existing doc URL', () => {
    // walk docs/**/*.md, skipping docs/index.md, docs/docs/** and docs/projects/**;
    // for each file docs/<p>.md expect dist/<p>.html to exist (index.md → index.html)
  })
})

describe('portfolio shell at /', () => {
  const h = () => readPage('/')
  it('has its own title and a single light theme-color', () => {
    expect(h()).toContain('<title>Olivia Kim — Server Engineer</title>')
    expect(h().match(/name="theme-color"/g)).toHaveLength(1)
    expect(h()).toContain('content="#f6f4f0"')
  })
  it('renders the portfolio header, not the docs chrome', () => {
    expect(h()).toContain('class="pf"')
    expect(linkTo(h(), '/docs/', 'DOCS')).toBe(true)
    expect(linkTo(h(), '/', 'OLIVIA KIM')).toBe(true)
    expect(h()).not.toContain('rag-chat')
    expect(h()).not.toContain('VPNav')
  })
  it('never leaks the company account', () => {
    // every *.html under dist: expect(html).not.toContain('jam2in')
  })
})
```

- [ ] **Step 7: Build and confirm the site tests fail**

  Run: `npm run docs:build && npx vitest run tests/site.test.ts`

  Expected: FAIL. `/docs/` is missing and `/` has no `class="pf"`.

- [ ] **Step 8: Implement the docs move, the config changes and the portfolio shell**

  - **`FootprintLayout.vue`:** Read `frontmatter` with `useData()`. Render `<PortfolioLayout v-if="frontmatter.layout === 'portfolio'"/>`. Otherwise render the current markup unchanged: `Layout`, `SidebarFoldButton` and `ChatbotLauncher`.
  - **`PortfolioHeader.vue`:** Follow `Main.dc.html:35-46`. Leave out the section links, because the spec allows only the logo and DOCS.
    - Sticky.
    - Grid `1fr auto 1fr`.
    - Background `rgba(246,244,240,0.9)` with `backdrop-filter: blur(14px)`.
    - Bottom border `rgba(26,26,26,0.08)`.
    - Logo centered, linking to `/`.
    - `DOCS` at the far right, linking to `/docs/`, with the inline SVG arrow path `M1 5h14M10 1l4 4-4 4`. On hover the arrow moves 4px to the right.
  - **`portfolio.css`:**
    - Put the color tokens on `.pf`.
    - Add `html:has(.pf) body { background:#f6f4f0; background-image:none; color-scheme: light }` to cancel the docs dot pattern in `custom.css:45-47`.
    - Nothing under `.pf` may read `--vp-*` variables. That is what keeps docs dark mode out.
    - Import it from `PortfolioLayout.vue`.

- [ ] **Step 9: Run all tests and confirm they pass**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 10: Set up Playwright in the scratchpad and check navigation visually**

  1. Install Playwright and Chromium:

     ```bash
     mkdir -p $PW && cd $PW && npm init -y >/dev/null && npm i --save-exact playwright@1.65.1 && npx playwright install chromium
     ```

  2. Write `$PW/shoot.mjs`. Usage:

     ```
     node shoot.mjs <url> <out.png> [--w=1440] [--h=900] [--full] [--reduced] [--dark] [--nojs] [--click=<link text>] [--scroll=<px>] [--wait=<ms>]
     ```

     Behavior:
     - Launch headless Chromium with default flags.
     - `--reduced` sets `reducedMotion: 'reduce'`.
     - `--dark` adds an init script that sets `localStorage['vitepress-theme-appearance']='dark'`.
     - `--nojs` sets `javaScriptEnabled: false`.
     - Wait for `networkidle`, then `--wait` ms (default 1500).
     - `--click` clicks the first link with that exact text and waits 1500ms.
     - `--scroll` scrolls to that y and waits 800ms.
     - Take the screenshot, then print:
       - `overflow=<scrollWidth-innerWidth>`
       - `title=<document.title>`
       - `themeColor=<all theme-color meta contents joined by ,>`
       - `bodoni=<document.fonts.check('30px "Bodoni Moda"')>`
       - `errors=<count of console errors>`

  3. Start the preview server in the background: `npx vitepress preview docs --port 4173`.

  4. Run these shots:
     - `/` at 1440×900
     - `/` at 390×844
     - `/docs/` at 1440×900
     - `/backend/` at 1440×900
     - `/docs/` with `--dark --click="Olivia Kim"`

  Expected:
  - Logo centered and `DOCS →` at the right on `/`.
  - Docs pages look as before, apart from the `Olivia Kim` nav link.
  - The click run ends on a light page with `title=Olivia Kim — Server Engineer`, `themeColor=#f6f4f0`, `bodoni=true` and `errors=0`.
  - `overflow=0` in every run.

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json vitest.config.ts .github/workflows/deploy.yml docs/index.md docs/docs/index.md docs/.vitepress tests design
git commit -m "feat: add portfolio shell and move docs home to /docs/"
```

---

### Task 2: Content model (home frontmatter and project files)

**Files:**
- Create: `docs/.vitepress/theme/portfolio/content.ts` and `docs/.vitepress/theme/portfolio/projects.data.ts`.
- Modify: `docs/.vitepress/config.mts`. Add `srcExclude: ['projects/_*.md']`.
  - VitePress's `createContentLoader` ignores `srcExclude` (checked in `vitepress/dist/node/index.js:42-110`). So `_` files still appear in the list but get no page.
- Modify: `docs/index.md`. Add the full home frontmatter: `hero`, `manifesto`, `about`, `interests`, `career` and `work`.
- Create: `docs/projects/index.md`
  - `layout: portfolio`
  - `page: projects`
  - `title: Projects — Olivia Kim`
  - `titleTemplate: false`
  - `description: …`
  - `search: false`
- Create: `docs/projects/order-pipeline.md`, `docs/projects/cache-cluster.md`, `docs/projects/netty-connection.md` and `docs/projects/_footprint.md`.
- Test: `docs/.vitepress/theme/portfolio/content.test.ts`, and extend `tests/site.test.ts`.

**Interfaces:**

Produces in `content.ts`:

```ts
export type ProjectCategory = 'Server' | 'Infra' | 'Side'
export const CATEGORIES: readonly ProjectCategory[] = ['Server', 'Infra', 'Side']
export interface Link { label: string; href: string }
export interface ProjectMeta {
  slug: string; title: string; category: ProjectCategory; period: string
  role: string; team: string; stack: string[]; summary: string; links: Link[]
  order: number
  href: string      // case-study URL from the loader, or frontmatter `link` for `_` files
  external: boolean // true for `_`-prefixed list-only files
}
export interface HomeContent {
  hero: { eyebrow: string; kicker: string; title: string; lead: string }
  manifesto: { label: string; text: string }
  about: { label: string; title: string; paragraphs: string[]; facts: { label: string; value: string }[]; links: Link[]; portrait?: string; portraitAlt: string }
  interests: { label: string; title: string; intro: string; items: { name: string; desc: string; shape: 'sphere' | 'torus' | 'wave' | 'lattice' }[] }
  career: { label: string; title: string; rows: { period: string; org: string; role: string; desc: string; stack: string }[]; resumeUrl?: string }
  work: { label: string; title: string; slugs: string[] }
}
export function toProjects(raw: ContentData[]): ProjectMeta[]
export function normalizeHome(fm: Record<string, unknown>): HomeContent
export function filterProjects(list: ProjectMeta[], f: ProjectCategory | 'All'): ProjectMeta[]
export function pickProjects(list: ProjectMeta[], slugs: string[]): ProjectMeta[]
export function toRoman(n: number): string
```

Produces `projects.data.ts`:
- `export default createContentLoader('projects/*.md', { transform: toProjects })`
- `export declare const data: ProjectMeta[]`

Project frontmatter keys: `title`, `category`, `period`, `role`, `team`, `stack` (a YAML list), `summary`, `links` (a list of `{label, href}`) and `order`. Only `_` files also have `link`.

Case-study files also set:
- `layout: portfolio`
- `page: project`
- `titleTemplate: ':title — Olivia Kim'`
- `search: false`

**Copy source:**

| Content | Source |
|---|---|
| Hero | `Main.dc.html:47-69` |
| Manifesto | `Main.dc.html:73-77`, and the statement string at `Main.dc.html:796` |
| About | `Main.dc.html:80-109` |
| Interests | `Main.dc.html:110-165` |
| Career | `Main.dc.html:166-208` |
| Work section labels | `Main.dc.html:209-253` |
| Project cards | `Projects.dc.html:56-129` |
| Case-study body headings and placeholder text | `Projects.dc.html:130-173` |

- Every case-study body has the same five headings: `## 01 Context`, `## 02 Problem`, `## 03 Approach`, `## 04 Outcome`, `## 05 Learnings`.

| File | Category | Order | Title |
|---|---|---|---|
| `order-pipeline` | `Server` | 1 | 이벤트 기반 주문 파이프라인 전환 |
| `cache-cluster` | `Infra` | 2 | 캐시 클러스터 무중단 확장 |
| `netty-connection` | `Server` | 3 | Netty 기반 커넥션 관리 개선 |
| `_footprint` | `Side` | 4 | Footprint — 기술 문서 공간 |

- `_footprint` has `link: /docs/`.
- The home page's `work.slugs` is `[order-pipeline, cache-cluster, footprint]`.

**Steps:**

- [ ] **Step 1: Write the failing tests in `content.test.ts`**

```ts
const raw = (url: string, fm: Record<string, unknown>) => ({ url, frontmatter: fm } as any)
const base = { title: 'T', category: 'Server', period: 'P', role: 'R', team: 'Tm', stack: ['Java'], summary: 'S', links: [], order: 1 }

it('builds a sorted list, skips the index and maps _ files to their link', () => {
  const list = toProjects([
    raw('/projects/', { layout: 'portfolio' }),
    raw('/projects/_footprint.html', { ...base, category: 'Side', order: 3, link: '/docs/' }),
    raw('/projects/b.html', { ...base, order: 2 }),
    raw('/projects/a.html', { ...base, order: 1 }),
  ])
  expect(list.map((p) => p.slug)).toEqual(['a', 'b', 'footprint'])
  expect(list[0]).toMatchObject({ href: '/projects/a.html', external: false })
  expect(list[2]).toMatchObject({ href: '/docs/', external: true })
})
it('names the file and field when a required field is missing', () => {
  const { title, ...noTitle } = base
  expect(() => toProjects([raw('/projects/x.html', noTitle)])).toThrow(/projects\/x\.html.*title/)
})
it('rejects unknown categories and lists the allowed ones', () => {
  expect(() => toProjects([raw('/projects/x.html', { ...base, category: 'Backend' })])).toThrow(/Backend.*Server, Infra, Side/)
})
it('requires link on _ files and forbids it elsewhere', () => {
  expect(() => toProjects([raw('/projects/_x.html', base)])).toThrow(/link/)
  expect(() => toProjects([raw('/projects/x.html', { ...base, link: '/docs/' })])).toThrow(/link/)
})
it('filters by category', () => { /* 'All' → all; 'Infra' → only Infra items */ })
it('picks projects by slug in the given order and rejects unknown slugs', () => {
  // pickProjects(list, ['b','a']) → slugs ['b','a']; pickProjects(list, ['zzz']) throws /zzz/
})
it('normalizeHome names the missing key', () => {
  expect(() => normalizeHome({ hero: {} })).toThrow(/hero\.eyebrow/)
})
it('toRoman', () => expect([1, 2, 3, 4].map(toRoman)).toEqual(['I', 'II', 'III', 'IV']))
```

- [ ] **Step 2: Run the tests and confirm they fail**

  Run: `npx vitest run docs/.vitepress/theme/portfolio/content.test.ts`

  Expected: FAIL. The module is not found.

- [ ] **Step 3: Implement `content.ts` and `projects.data.ts`**

  - `normalizeHome` checks every key in `HomeContent` that is not optional. Error messages use dotted paths such as `about.links`.
  - `toProjects` treats a URL ending in `/projects/` as the index and skips it. The slug is the file name without `.html` and without a leading `_`.

- [ ] **Step 4: Run the tests and confirm they pass**

  Run: `npx vitest run docs/.vitepress/theme/portfolio/content.test.ts`

  Expected: all passed.

- [ ] **Step 5: Write the content files**

  Write `docs/index.md` frontmatter, `docs/projects/index.md` and the four project files, using the copy sources above.
  - Leave `career.resumeUrl` unset.
  - Leave `about.portrait` unset, so the sand-colored placeholder box is used.

- [ ] **Step 6: Add site tests**

```ts
it('builds case-study pages but not list-only ones', () => {
  expect(() => readPage('/projects/order-pipeline')).not.toThrow()
  expect(() => readPage('/projects/')).not.toThrow()
  expect(existsSync('docs/.vitepress/dist/projects/_footprint.html')).toBe(false)
})
```

- [ ] **Step 7: Build and run all tests**

  Run: `npm run docs:build && npm test`

  Expected: all passed. A malformed project file now fails `docs:build` with the `toProjects` message.

- [ ] **Step 8: Commit**

  Commit `docs/index.md`, `docs/projects`, `docs/.vitepress` and `tests` with the message `feat: add portfolio content model and project files`.

---

### Task 3: Motion primitives (title rise, scroll reveal, visibility helpers)

**Files:**
- Create: `docs/.vitepress/theme/portfolio/reveal.ts`, `motion.ts`, `RevealTitle.vue` and `ScrollRevealText.vue`.
- Test: `docs/.vitepress/theme/portfolio/reveal.test.ts`.

**Interfaces:**

Produces in `reveal.ts`. These formulas are ported from `Main.dc.html:354-399` and `:791-812`.

```ts
export const TITLE_STEP = 0.032  // s per character
export const REVEAL_SOFT = 6, REVEAL_FLOOR = 0.16
export function splitTitle(text: string, step?: number): { chars: { ch: string; delay: string }[] }[]
  // words split on ' ', chars via Array.from, delay = (globalCharIndex*step).toFixed(3)+'s'
export function isTitleInView(top: number, bottom: number, vh: number): boolean
  // top < vh*0.9 && bottom > 0
export function statementProgress(top: number, height: number, vh: number): number
  // clamp((vh*0.82 - top) / (height + vh*0.25), 0, 1)
export function charOpacities(text: string, p: number): { ch: string; o: number }[][]
  // words split on ' '; idx counts non-space chars; reveal = p*(total+REVEAL_SOFT);
  // o = clamp((reveal - idx)/REVEAL_SOFT, REVEAL_FLOOR, 1)
```

Produces in `motion.ts`:

```ts
export function useClientReady(): Ref<boolean>            // false in SSR and before mount
export function usePrefersReducedMotion(): Ref<boolean>
export function useOnceInView(el: Ref<HTMLElement | null>): Ref<boolean>
  // true once isTitleInView holds (checked on scroll/resize via rAF), or immediately under reduced motion
export function useVisibleRaf(el: Ref<HTMLElement | null>, tick: (now: number) => void): void
  // runs tick each frame only while el intersects the viewport and document.visibilityState === 'visible'; cleans up on unmount
```

Produces `RevealTitle.vue`, with props `text: string` and `tag?: 'h1' | 'h2'` (default `'h2'`):
- It renders `<component :is="tag" :aria-label="text">`. Its word and character spans are `aria-hidden`, and each character sits inside an `overflow: hidden` mask.
- The hidden state (`translateY(112%)`) applies only when the client is ready and the title is not yet in view.
- The transition is `transform 0.9s cubic-bezier(0.2,0.7,0.1,1)`, delayed by `var(--d)`.

Produces `ScrollRevealText.vue`, with prop `text: string`:
- It renders `<p :aria-label="text">` with `aria-hidden` character spans.
- Inline opacities apply only once the client is ready.
- It updates `p` through `useVisibleRaf` only when the change is greater than 0.004 or `p` reaches 1.
- Under reduced motion, `p` is 1.

**Steps:**

- [ ] **Step 1: Write the failing tests in `reveal.test.ts`**

```ts
it('splits titles into words and staggers characters', () => {
  const w = splitTitle('Server Engineer')
  expect(w).toHaveLength(2)
  expect(w[0].chars[0]).toEqual({ ch: 'S', delay: '0.000s' })
  expect(w[1].chars[0]).toEqual({ ch: 'E', delay: '0.192s' })
})
it('splits Korean by syllable', () => {
  expect(splitTitle('오래 버티는').map((x) => x.chars.map((c) => c.ch))).toEqual([['오', '래'], ['버', '티', '는']])
})
it('detects titles entering the bottom 10% of the viewport', () => {
  expect(isTitleInView(899, 1000, 1000)).toBe(true)
  expect(isTitleInView(900, 1000, 1000)).toBe(false)
  expect(isTitleInView(-500, 0, 1000)).toBe(false)
})
it('clamps statement progress to [0,1]', () => {
  expect(statementProgress(5000, 750, 1000)).toBe(0)
  expect(statementProgress(-5000, 750, 1000)).toBe(1)
  expect(statementProgress(320, 750, 1000)).toBeCloseTo(0.5)
})
it('reveals characters in order, with a floor', () => {
  const text = '보이지 않는 곳에서, 오래.'
  expect(charOpacities(text, 0).flat().every((c) => c.o === 0.16)).toBe(true)
  expect(charOpacities(text, 1).flat().every((c) => c.o === 1)).toBe(true)
  for (const p of [0.2, 0.5, 0.8]) {
    const o = charOpacities(text, p).flat().map((c) => c.o)
    expect(o.every((v, i) => i === 0 || v <= o[i - 1])).toBe(true)
  }
  expect(charOpacities(text, 0.5).flat().map((c) => c.ch).join('')).toBe(text.replace(/ /g, ''))
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

  Run: `npx vitest run docs/.vitepress/theme/portfolio/reveal.test.ts`

  Expected: FAIL. The module is not found.

- [ ] **Step 3: Implement `reveal.ts`, `motion.ts`, `RevealTitle.vue` and `ScrollRevealText.vue`**

- [ ] **Step 4: Run all tests and confirm they pass**

  Run: `npm test`

  Expected: all passed.

- [ ] **Step 5: Commit**

  Message: `feat: add title rise and scroll reveal motion`.

---

### Task 4: Home page sections (hero, manifesto, about, career, work)

**Files:**
- Create in `docs/.vitepress/theme/portfolio/`: `HomePage.vue`.
- Create in `docs/.vitepress/theme/portfolio/sections/`: `SectionHead.vue`, `HeroSection.vue`, `ManifestoSection.vue`, `AboutSection.vue`, `CareerSection.vue` and `WorkSection.vue`.
- Modify: `PortfolioLayout.vue`. When `page === 'home'`, render `HomePage` with footer variant `home`.
- Test: extend `tests/site.test.ts`.

**Interfaces:**

Consumes from Tasks 2 and 3:
- `normalizeHome`, `pickProjects`, `toRoman`
- `data` from `projects.data.ts`
- `RevealTitle` and `ScrollRevealText`

Produces `HeroSection.vue`:
- Prop: `hero: HomeContent['hero']`.
- It has a named slot `art`, rendered in an absolutely positioned layer (`position:absolute; inset:0; pointer-events:none`) behind the text. Task 7 fills this slot with `<PawTrail/>`.
- Its root has `id="top"` and `class="pf-hero"`.

Produces `SectionHead.vue`:
- Props: `label: string`, `title: string` and `intro?: string`.
- It renders the `( 0N ) Name` label, a `RevealTitle` (`h2`) and the optional intro paragraph.

Other sections take their slice of `HomeContent` as a prop with the same name, for example `<AboutSection :about="home.about"/>`. `WorkSection` takes `projects: ProjectMeta[]`, which is `pickProjects(data, home.work.slugs)`.

**Layout source:**

| Section | Prototype lines |
|---|---|
| Hero | `Main.dc.html:47-69`. Height 615px; at 640px and below, `auto` with `min-height: 680px` (room for the paw trail above the title, spec §9.1). Two labels, italic `h1` in a 600px max-width container, lead paragraph, `Scroll` indicator. |
| Manifesto | `Main.dc.html:70-79` |
| About | `Main.dc.html:80-109`. 4:5 sand placeholder box when there is no portrait; `dl` of facts; links. |
| Career | `Main.dc.html:166-208`. The `.crow` grid is 4 columns on desktop and stacks on phones. The responsive rules are in the prototype `<style>` block at the top of the file. |
| Work | `Main.dc.html:209-253`. Stone background; roman numerals via `toRoman(index+1)`; external cards say `Visit site →`; `View all projects →` links to `/projects/`. |

- The career résumé link is rendered only when `resumeUrl` is set.

**Steps:**

- [ ] **Step 1: Add failing site tests for `/`**

```ts
describe('home page', () => {
  const h = () => readPage('/'); const t = () => visibleText(h())
  it('renders every section from frontmatter', () => {
    for (const s of ['( Portfolio — 2026 )', '( 01 ) Manifesto', '( 02 ) About', '( 04 ) Career', '( 05 ) Projects', '[회사명 A]', '[학교명]', '© 2026 Olivia Kim'])
      expect(t()).toContain(s)
    expect(h()).toContain('aria-label="Server Engineer"')
  })
  it('keeps the manifesto readable without JS and exposes it once to screen readers', () => {
    const sentence = '보이지 않는 곳에서 오래 버티는 시스템을 만드는 일을 좋아합니다.'
    expect(h().split(`aria-label="${sentence}`).length - 1).toBe(1)
    expect(h()).not.toMatch(/style="[^"]*opacity:\s*0\.16/)
    expect(h()).not.toMatch(/translateY\(112%\)/)
  })
  it('links contacts, projects and docs correctly', () => {
    expect(linkTo(h(), 'https://github.com/oliviarla', 'GitHub')).toBe(true)
    expect(linkTo(h(), 'https://www.linkedin.com/in/imoliviarla/', 'LinkedIn')).toBe(true)
    expect(linkTo(h(), 'mailto:imoliviarla@gmail.com', 'Email')).toBe(true)
    expect(linkTo(h(), '/projects/order-pipeline.html', '이벤트 기반 주문 파이프라인 전환')).toBe(true)
    expect(linkTo(h(), '/docs/', 'Visit site')).toBe(true)
    expect(linkTo(h(), '/projects/', 'View all projects')).toBe(true)
  })
  it('hides the résumé link until a PDF is set, and never says Backend', () => {
    expect(t()).not.toContain('Download Résumé')
    expect(t()).not.toMatch(/backend/i)
  })
})
```

  The exact sentence in the second test must match the first sentence of the manifesto frontmatter. Adjust it if the copy in Task 2 differs.

- [ ] **Step 2: Build and confirm the tests fail**

  Run: `npm run docs:build && npx vitest run tests/site.test.ts`

  Expected: FAIL. The home page `<main>` is empty.

- [ ] **Step 3: Implement `HomePage.vue` and the five sections, and wire up `PortfolioLayout.vue`**

  Leave `( 03 ) Interests` out of `HomePage` for now. Task 5 adds it between About and Career.

- [ ] **Step 4: Build and run all tests**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 5: Commit**

  Message: `feat: add home page sections`.

---

### Task 5: Interests section with point-cloud tiles

**Files:**
- Create: `docs/.vitepress/theme/portfolio/pointClouds.ts`, `PointCloudTile.vue` and `sections/InterestsSection.vue`.
- Modify: `HomePage.vue`. Insert the section between About and Career.
- Test: `docs/.vitepress/theme/portfolio/pointClouds.test.ts`, and extend `tests/site.test.ts`.

**Interfaces:**

Produces in `pointClouds.ts`. The shapes are ported from `_shape` at `Main.dc.html:298-353`. The rotation, projection, wave motion and depth shading are ported from `_draw` at `Main.dc.html:400-488`, minus the hero coupling.

```ts
export type ShapeKind = 'sphere' | 'torus' | 'wave' | 'lattice'
export const POINT_COUNTS: Record<ShapeKind, number> = { sphere: 1100, torus: 1100, wave: 1156, lattice: 729 }
export function makeShape(kind: ShapeKind): Float32Array          // xyz triples, deterministic (prototype _rnd seeding)
export function projectPoints(base: Float32Array, kind: ShapeKind, t: number, out: Float32Array): void
  // out = [x, y, depth] per point; x,y in [-1.6, 1.6], depth in [0,1]
```

Produces `PointCloudTile.vue`, with prop `kind: ShapeKind`:
- A square `aria-hidden` canvas filling the tile.
- The backing store is sized to `clientWidth × min(devicePixelRatio, 2)` and updated with a `ResizeObserver`.
- It draws dots in `#24211d` with alpha set by depth.
- It animates with `useVisibleRaf`. Under reduced motion it draws a single frame at `t = 0`.

**Steps:**

- [ ] **Step 1: Write the failing tests**

```ts
it('makes the prototype point counts deterministically', () => {
  for (const k of ['sphere', 'torus', 'wave', 'lattice'] as const) {
    const a = makeShape(k), b = makeShape(k)
    expect(a.length).toBe(POINT_COUNTS[k] * 3)
    expect(Array.from(a)).toEqual(Array.from(b))
  }
})
it('projects into bounds with normalized depth', () => {
  const base = makeShape('torus'), out = new Float32Array(base.length)
  projectPoints(base, 'torus', 1.7, out)
  for (let i = 0; i < out.length; i += 3) {
    expect(Math.abs(out[i])).toBeLessThanOrEqual(1.6); expect(Math.abs(out[i + 1])).toBeLessThanOrEqual(1.6)
    expect(out[i + 2]).toBeGreaterThanOrEqual(0); expect(out[i + 2]).toBeLessThanOrEqual(1)
  }
})
```

  Site test: `/` contains the four interest names and exactly four `<canvas` elements carrying `aria-hidden="true"`.

- [ ] **Step 2: Run the tests and confirm they fail**

  Run: `npx vitest run docs/.vitepress/theme/portfolio/pointClouds.test.ts`

  Expected: FAIL. The module is not found.

- [ ] **Step 3: Implement `pointClouds.ts`, `PointCloudTile.vue` and `InterestsSection.vue`**

  `InterestsSection.vue` follows the four-tile grid at `Main.dc.html:110-165`.

- [ ] **Step 4: Build and run all tests**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 5: Commit**

  Message: `feat: add interests section with point-cloud tiles`.

---

### Task 6: Projects list and case-study pages

**Files:**
- Create: `docs/.vitepress/theme/portfolio/ProjectsPage.vue` and `ProjectPage.vue`.
- Modify: `PortfolioLayout.vue`.
  - `page === 'projects'` renders `ProjectsPage`.
  - `page === 'project'` renders `ProjectPage`.
  - Both use footer variant `sub`.
- Test: extend `tests/site.test.ts`.

**Interfaces:**

Consumes `data`, `filterProjects`, `toRoman`, `RevealTitle` and `CATEGORIES`.

Produces `ProjectsPage.vue`, following `Projects.dc.html:43-129`:
- An `h1` `RevealTitle` reading `Selected Projects`.
- Filter buttons `All`, `Server`, `Infra` and `Side`, each with `aria-pressed`. Selecting one filters the cards on the client.
- Cards show the roman numeral, `category · period`, the `h2` title (Noto Serif KR 28px), summary and stack.
- The CTA reads `Read case study →`, or `Visit site →` for external projects. It links to `href`.

Produces `ProjectPage.vue`, following `Projects.dc.html:130-173`:
- It finds its meta in `data` using the slug from `useData().page.relativePath`.
- Elements:
  - An `h1` `RevealTitle` of `meta.title`.
  - A `dl` with `Period`, `Role`, `Team`, `Stack` (joined with ` · `) and `Links`.
  - `<Content class="pf-case"/>`. Its `h2` headings get the prototype's Bodoni 26px style and two-column grid.
  - Links `← All projects` (→ `/projects/`) and `← Back to home` (→ `/`).
- If the slug is not found, the build should fail. Throw during setup in SSR.

**Steps:**

- [ ] **Step 1: Add failing site tests**

```ts
describe('projects', () => {
  it('lists every project with filters', () => {
    const h = readPage('/projects/'), t = visibleText(h)
    for (const s of ['이벤트 기반 주문 파이프라인 전환', '캐시 클러스터 무중단 확장', 'Netty 기반 커넥션 관리 개선', 'Footprint — 기술 문서 공간']) expect(t).toContain(s)
    expect(h.match(/aria-pressed="/g)).toHaveLength(4)
    expect(linkTo(h, '/docs/', 'Visit site')).toBe(true)
    expect(linkTo(h, '/projects/cache-cluster.html', 'Read case study')).toBe(true)
  })
  it('renders a case study with meta and the five headings', () => {
    const t = visibleText(readPage('/projects/order-pipeline'))
    for (const s of ['Period', 'Role', 'Team', 'Stack', '01 Context', '02 Problem', '03 Approach', '04 Outcome', '05 Learnings', '← All projects']) expect(t).toContain(s)
  })
  it('keeps portfolio pages out of docs search', () => {
    // read every file matching dist/assets/chunks/@localSearchIndex*.js
    // expect none to contain '이벤트 기반 주문 파이프라인' or '01 Context'
  })
})
```

- [ ] **Step 2: Build and confirm the tests fail**

  Run: `npm run docs:build && npx vitest run tests/site.test.ts`

  Expected: FAIL. The projects `<main>` is empty.

- [ ] **Step 3: Implement `ProjectsPage.vue` and `ProjectPage.vue`, and wire up the layout**

- [ ] **Step 4: Build and run all tests**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 5: Commit**

  Message: `feat: add projects list and case-study pages`.

---

### Task 7: Hero paw trail

Cat paw prints stamp one at a time. The first print is big and near; each later print is smaller and closer to the one before, so the trail walks away toward the upper right. The prints then fade and the walk repeats. Spec §9.

**Files:**
- Create: `docs/.vitepress/theme/portfolio/pawTrail.ts` and `docs/.vitepress/theme/portfolio/PawTrail.vue`.
- Modify: `HomePage.vue`. Put `<PawTrail/>` in `HeroSection`'s `art` slot.
- Test: `docs/.vitepress/theme/portfolio/pawTrail.test.ts`, and extend `tests/site.test.ts`.

**Visual source:** `design/prototype/paw-trail.html`. It opens directly in a browser. Its `MODES`, `layout()`, `build()` and `<template id="paw-svg">` are the reference. The numbers below come from its default settings.

**Interfaces:**

Produces in `pawTrail.ts`. These are pure functions with no DOM:

```ts
export interface PawOptions { size: number; step: number }   // size: scale (1 = normal); step: seconds between prints
export const PAW_DEFAULTS: PawOptions = { size: 1, step: 0.34 }
export const HOLD_STEPS = 7     // a print stays fully visible for 7 steps
export const FADE_STEPS = 2     // then fades out over 2 steps
export const PRESS_S = 0.16     // the press squash takes 0.16s
export const STILL_OPACITY = 0.9
export const PAW_PATH: string   // SVG markup for the 100×100 paw, copied from paw-trail.html <template id="paw-svg">

export type PawMode = 'wide' | 'mid' | 'narrow'
export interface PawModeSpec { s0: number; n: number; r: number; p0: [number, number]; p1: [number, number] }
export const PAW_MODES: Record<PawMode, PawModeSpec> = {
  wide:   { s0: 108, n: 8, r: 0.80, p0: [0.60, 0.80], p1: [0.92, 0.17] },  // beside the title, rising from the bottom
  mid:    { s0: 88,  n: 8, r: 0.80, p0: [0.30, 0.46], p1: [0.90, 0.17] },  // above the title
  narrow: { s0: 64,  n: 7, r: 0.78, p0: [0.20, 0.40], p1: [0.90, 0.16] },  // above the title, phone
}

export interface PawPrint { x: number; y: number; size: number; rot: number; delay: number }
export interface PawLayout { mode: PawMode; period: number; prints: PawPrint[] }
export function pawLayout(width: number, height: number, opts?: Partial<PawOptions>): PawLayout
export interface StampFrame { offset: number; opacity: number; scale: number }
export function stampFrames(period: number, step: number): StampFrame[]
```

**`pawLayout(width, height, opts)` rules:**

`width` and `height` are the hero's size. `x` and `y` are print centers in px from the hero's top-left corner.

1. **Content box.** `cw = min(width, 1440)` and `cx = (width - cw) / 2`. This matches the 1440px max content width.
2. **Mode.** `width <= 640` → `narrow`. Otherwise `cw < 1200` → `mid`. Otherwise `wide`. Let `m = PAW_MODES[mode]`.
3. **Sizes.** `size_i = m.s0 * opts.size * m.r ** i`, for `i = 0 … m.n - 1`.
4. **Path.** `start = (cx + m.p0[0] * cw, m.p0[1] * height)` and `end = (cx + m.p1[0] * cw, m.p1[1] * height)`. `L` is the distance between them and `(ux, uy)` is the unit direction from `start` to `end`.
5. **Spacing.** Spacing follows print size:
   - `g_i = (size_i + size_{i+1}) / 2`.
   - `k = L / Σ g_i`.
   - `d_0 = 0` and `d_{i+1} = d_i + g_i * k`.
   - The last trail point lands exactly on `end`.
6. **Feet.** Alternate the feet with `off_i = (i % 2 === 0 ? 1 : -1) * size_i * 0.5`. Even prints are left feet, offset to the left of the walking direction.
7. **Position.** `x_i = start.x + ux * d_i + uy * off_i` and `y_i = start.y + uy * d_i - ux * off_i`.
8. **Rotation.** `rot_i = atan2(uy, ux)` in degrees, `+ 90 + [3, -4, 2, -2, 4, -3][i % 6]`. The toes point along the path.
9. **Timing.**
   - `delay_i = i * step`, in seconds.
   - `period = m.n * step + HOLD_STEPS * step * 0.5 + 1.0`, in seconds.

**`stampFrames(period, step)`** returns these frames, with offsets as fractions of `period`:

| Offset | Opacity | Scale |
|---|---|---|
| `0` | 0 | 1.35 |
| `PRESS_S * 0.6 / period` | 0.92 | 0.86 |
| `PRESS_S / period` | 0.9 | 1 |
| `HOLD_STEPS * step / period` | 0.9 | 1 |
| `(HOLD_STEPS + FADE_STEPS) * step / period` | 0 | 1 |
| `1` | 0 | 1 |

**`PawTrail.vue`** takes no props.

- **Root.** `<div class="pf-paws" aria-hidden="true">`.
  - It is absolutely positioned with `inset: 0` and `pointer-events: none`.
  - It is empty in SSR.
  - Prints near the edges can extend past the hero, so the hero `art` layer clips with `overflow: hidden`. The trail must never cause horizontal scroll.
- **Building the trail.** On the client, the component measures the hero `art` layer, which spans the whole hero, and calls `pawLayout(width, height)`.
  - It renders one `<span class="pf-paw">` per print.
  - Each span is centered on `(x, y)`, sized `size × size`, and has `transform: rotate(rot)`.
  - Inside each span is an inline `<svg viewBox="0 0 100 100">` with `PAW_PATH`. Its color is Ink `#1a1a1a` via `currentColor`.
- **Animation.** The component animates each span's `svg` with `Element.animate`.
  - Frames are `stampFrames` mapped to `{ offset, opacity, transform: scale(s) }`.
  - Options are `{ duration: period * 1000, delay: delay * 1000, iterations: Infinity, easing: 'linear', fill: 'backwards' }`.
  - The `svg` starts at `opacity: 0`.
  - The press squash is on the inner `svg` and the rotation is on the outer span. The frames therefore need no per-print transforms.
- **Reduced motion.** Under reduced motion (`usePrefersReducedMotion`), there is no animation. Every `svg` gets `opacity: STILL_OPACITY`, which shows the whole trail standing still.
- **Pausing.** All animations pause while the hero is out of the viewport (`IntersectionObserver`) or while `document.visibilityState !== 'visible'`. They resume when it is visible again.
- **Resizing.** A `ResizeObserver` on the `art` layer rebuilds the trail when its width or height changes. Cancel the old animations first.
- **Cleanup.** Cancel the animations and disconnect the observers on unmount.

**Steps:**

- [ ] **Step 1: Write the failing tests**

```ts
// pawTrail.test.ts
import { pawLayout, stampFrames } from './pawTrail'

it('walks from beside the title toward the upper right on wide screens', () => {
  const l = pawLayout(1440, 615)
  expect(l.mode).toBe('wide'); expect(l.prints).toHaveLength(8); expect(l.period).toBeCloseTo(4.91)
  const [a, z] = [l.prints[0], l.prints[7]]
  expect(a.size).toBe(108); expect(a.x).toBeCloseTo(829.25, 1); expect(a.y).toBeCloseTo(450.67, 1)
  expect(z.size).toBeCloseTo(22.65, 1); expect(z.x).toBeCloseTo(1332.09, 1); expect(z.y).toBeCloseTo(113.22, 1)
})
it('keeps the trail inside the 1440 content box on very wide screens', () => {
  expect(pawLayout(1920, 615).prints[0].x).toBeCloseTo(1069.25, 1)   // 240px further right than at 1440
})
it('goes above the title below 1200px and on phones', () => {
  const mid = pawLayout(1024, 615)
  expect(mid.mode).toBe('mid'); expect(mid.prints[0].size).toBe(88); expect(mid.prints[0].y).toBeCloseTo(240.64, 1)
  const ph = pawLayout(390, 680)
  expect(ph.mode).toBe('narrow'); expect(ph.prints).toHaveLength(7); expect(ph.period).toBeCloseTo(4.57)
  expect(ph.prints[0].size).toBe(64); expect(ph.prints[6].size).toBeCloseTo(14.41, 1)
  expect(pawLayout(1199, 615).mode).toBe('mid'); expect(pawLayout(1200, 615).mode).toBe('wide')
})
it('shrinks and tightens every step, alternates feet and points up-right', () => {
  const p = pawLayout(1440, 615).prints
  for (let i = 1; i < p.length; i++) {
    expect(p[i].size).toBeLessThan(p[i - 1].size)
    expect(p[i].y).toBeLessThan(p[i - 1].y + p[i - 1].size)         // keeps climbing (allowing the foot offset)
    expect(p[i].delay).toBeCloseTo(i * 0.34)
  }
  for (const q of p) { expect(q.rot).toBeGreaterThan(40); expect(q.rot).toBeLessThan(60) }
})
it('keeps every print inside the hero at every width', () => {
  for (const [w, h] of [[360, 680], [390, 680], [640, 680], [641, 615], [768, 615], [1024, 615], [1199, 615], [1200, 615], [1440, 615], [1920, 615]])
    for (const q of pawLayout(w, h).prints) {
      expect(q.x).toBeGreaterThanOrEqual(q.size / 2); expect(q.x).toBeLessThanOrEqual(w - q.size / 2)
      expect(q.y).toBeGreaterThanOrEqual(q.size / 2); expect(q.y).toBeLessThanOrEqual(h - q.size / 2)
    }
})
it('scales with the size option', () => { expect(pawLayout(1440, 615, { size: 1.3 }).prints[0].size).toBeCloseTo(140.4) })
it('builds stamp frames with increasing offsets inside [0,1]', () => {
  for (const [w, h] of [[390, 680], [1024, 615], [1440, 615]]) for (const step of [0.24, 0.34, 0.46]) {
    const f = stampFrames(pawLayout(w, h, { step }).period, step)
    expect(f[0]).toEqual({ offset: 0, opacity: 0, scale: 1.35 })
    expect(f.at(-1)).toEqual({ offset: 1, opacity: 0, scale: 1 })
    for (let i = 1; i < f.length; i++) expect(f[i].offset).toBeGreaterThan(f[i - 1].offset)
    expect(f.find((x) => x.scale === 0.86)).toBeTruthy()
  }
})
```

```ts
// tests/site.test.ts, inside describe('home page')
it('renders an empty, hidden paw-trail layer in the hero', () => {
  const m = h().match(/<div[^>]*class="pf-paws"[^>]*>([\s\S]*?)<\/div>/)
  expect(m).toBeTruthy(); expect(m![0]).toContain('aria-hidden="true"')
  expect(m![1].replace(/<!--[\s\S]*?-->/g, '').trim()).toBe('')   // Vue leaves <!--[--><!--]--> for an empty v-for
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

  Run: `npm run docs:build && npm test`

  Expected: FAIL. `pawTrail.ts` does not exist, and the home page has no `pf-paws` layer.

- [ ] **Step 3: Implement `pawTrail.ts` and `PawTrail.vue`, and put `<PawTrail/>` in the hero `art` slot**

- [ ] **Step 4: Build and run all tests**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 5: Check it on screen**

  Start the preview server: `npx vitepress preview docs --port 4173`.

  Shoot `/` with `$PW/shoot.mjs` in these runs:
  - 1440×900, 1024×900 and 390×844, each with `--reduced`
  - 1440×900 with `--wait=1200` and with `--wait=2400`

  For each `--reduced` run, also check for overlap in a Playwright `evaluate`:
  - Shrink each `.pf-paw` box to 90% of its size.
  - Compare it with the client rects of the hero `h1`, the lead paragraph, the top labels and the `Scroll` indicator. Use a `Range` over each element's contents so the rects cover the text only.
  - Expect no intersections.

  Expected:
  - Every run prints `overflow=0` and `errors=0`.
  - The `--reduced` shots show the whole trail standing still. It gets smaller toward the upper right and touches no text.
  - At 1440 the trail rises from beside the title. At 1024 and 390 it passes above the title.
  - The 1200ms and 2400ms shots show a different number of prints, big ones first.

- [ ] **Step 6: Commit**

  Message: `feat: add paw-print trail to the hero`.

---

### Task 8: Visual and behavior pass

**Files:**
- Modify: whatever the checks below show is wrong. Expect mostly the `.vue` styles and `portfolio.css`.

**Steps:**

- [ ] **Step 1: Build, preview and shoot the matrix**

  Build and start the preview server: `npm run docs:build && npx vitepress preview docs --port 4173`.

  Shoot with `$PW/shoot.mjs`, `--full`:

  | Routes | Viewports |
  |---|---|
  | `/`, `/projects/`, `/projects/order-pipeline.html`, `/docs/`, `/backend/` | 1440×900 and 390×844 |

  Then shoot these extra runs:
  - `/` with `--reduced --scroll=900`
  - `/` with `--nojs`
  - `/projects/` with `--click=Infra`
  - `/docs/` with `--dark --click="Olivia Kim"`
  - `/` with `--click=DOCS`

- [ ] **Step 2: Check each shot against the spec and fix**

  Check against spec §6–§8 and the prototype styles.

  Expected:
  - Every run prints `overflow=0` and `errors=0`.
  - The hero title wraps to two lines at 1440, and the paw trail touches no hero text at 390 or 1440.
  - Interests tiles are sharp at 390 and 1440.
  - The `--reduced` and `--nojs` shots show the manifesto fully dark and all titles visible.
  - The `--reduced` shot shows a still paw trail. The `--nojs` shot shows no paws.
  - `--click=Infra` leaves exactly one card visible.
  - Docs-to-portfolio shows a light page with Bodoni loaded. Portfolio-to-docs shows the docs theme with its sidebar.
  - Colors appear only from the Global Constraints palette.

- [ ] **Step 3: Run the tests after fixes**

  Run: `npm run docs:build && npm test`

  Expected: all passed.

- [ ] **Step 4: Checkpoint with the user**

  Show the user the 1440 and 390 screenshots of `/` and `/projects/`. Apply their comments here.

- [ ] **Step 5: Commit**

  Message: `fix: polish portfolio layout after visual pass`.
