# Light mode, Docs restyle and favicon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the portfolio and the docs one shared dark/light mode that starts dark and remembers exactly what the visitor picked. Restyle the docs with the portfolio's palette and fonts, and add a paw favicon.

**Architecture:**
- **Tokens:** the `--pf-*` palette moves from `.pf` to the root and has two value sets: `:root` (light) and `html.dark` (dark). The docs map VitePress's `--vp-*` variables onto these tokens.
- **Mode switching:** we turn VitePress's own appearance handling off (`appearance: false`). In its place, a small module (`appearance.ts`) supplies an inline `<head>` script that adds `html.dark` before paint, plus a `setAppearance()` function. A shared `ThemeToggle.vue` sits in both headers and calls it.

**Tech Stack:**
- VitePress 1.6.4 and Vue 3.5.
- vitest 5 (node environment) for tests.
- Playwright from the scratch folder: covers, favicon PNGs and screen checks only. It is not a site dependency.

**Spec:** `design/2026-12-21-light-mode-and-docs-design.md` (Korean). The earlier site spec, `design/2026-12-05-portfolio-site-design.md`, still governs everything this plan does not touch.

## Global Constraints

- **Mode rules:**
  - The first visit is dark.
  - The stored value is exactly `'light'` or `'dark'`, under the key `mk-appearance`.
  - Never read `prefers-color-scheme`, and ignore `vitepress-theme-appearance`.
  - Storage errors never throw.
- **Light tokens:** `--pf-bg #ffffff`, `--pf-panel #f5f5f5`, `--pf-raise #eeeeee`, `--pf-line #e8e8e8`, `--pf-line-strong #dddddd`, `--pf-ink #090909`, `--pf-sub #6b6b6b`, `--pf-body #575757`, `--pf-muted #707070`, `--pf-dot #2a2a2a`.
- **Dark tokens (unchanged):** `#090909 #111111 #181818 #212121 #2a2a2a #ffffff #858585 #9e9e9e #7b7b7b #d8d8d8`, in the same order.
- **`theme-color`:** `#090909` in dark and `#ffffff` in light. The static meta on every page is `#090909`.
- **Fonts:**
  - Every page: Geist `wght@300..600`, Geist Mono 400 and Wanted Sans (jsDelivr URL as today).
  - Portfolio pages only: Bodoni Moda.
  - No Noto anywhere.
- **Palette:** no colour outside white, grey and black. Code syntax colours (Shiki) and images in posts are the only exceptions.
- **Toggle button:**
  - A 34px circle, transparent, with a `--pf-line-strong` border.
  - The icon shows the mode it switches to: a sun in dark and a moon in light.
  - Accessible names: "라이트 모드로 전환" / "다크 모드로 전환".
- **Docs header:**
  - "Footprint" on the left, with no emoji and in the same face and size as the portfolio's "Minkyeong Kim" (Geist 18px, weight 500).
  - Search, then the toggle and a pill "Minkyeong Kim →" linking to `/`.
  - No GitHub or LinkedIn icons.
- **Unchanged:** browser titles, post content, sidebar order and doc URLs.
- **Dependencies and git:**
  - No new runtime dependency.
  - Commit on the branch only. Never push or merge.
  - Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Testing:**
  - `tests/site.test.ts` reads `docs/.vitepress/dist`, so run `npm run docs:build` before `npx vitest run`.
  - After each build, restart the preview on port 4173 for the screen checks.

## Review Focus

1. **Storage throws** (Safari private mode, blocked cookies): the page still starts dark with no error, and the toggle still switches for the session. → Task 1 test `survives storage that throws`.
2. **An old VitePress value is stored** (`vitepress-theme-appearance` = `light` or `auto`): the site still starts dark. → Task 1 test `ignores the old VitePress setting`.
3. **The mode changes while point clouds and covers are on screen:** they repaint in the new mode without a reload. → Task 2 test `asks the point clouds to repaint on a mode change` and the Task 3 screen check.
4. **Client-side navigation** from portfolio to docs and back: the chosen mode and the toggle icon stay right. → Task 4 screen check `nav-roundtrip`.
5. **A 320px phone on a docs page:** title, search, toggle, pill and hamburger fit with no horizontal scroll. → Task 4 screen check, using the `dark-shots.mjs` overflow sweep extended to docs pages.

---

### Task 1: Shared tokens and the mode switch

**Files:**
- Create: `docs/.vitepress/theme/appearance.ts`, `docs/.vitepress/theme/appearance.test.ts`, `docs/.vitepress/theme/tokens.css`
- Modify:
  - `docs/.vitepress/config.mts`: `appearance: false`, plus a head script.
  - `docs/.vitepress/theme/index.ts`: import `tokens.css` first.
  - `docs/.vitepress/theme/portfolio/portfolio.css`: remove the palette and font tokens from `.pf`, and drop `html:has(.pf){color-scheme:dark}` and the `--shiki-dark` override.
  - `docs/.vitepress/portfolioHead.mts`: theme-color `#090909` on every page.
  - `docs/.vitepress/portfolioHead.test.ts`
  - `tests/site.test.ts`

**Interfaces:**
- Produces, in `appearance.ts`:
  - `APPEARANCE_KEY = 'mk-appearance'`
  - `THEME_COLORS = { dark: '#090909', light: '#ffffff' } as const`
  - `APPEARANCE_SCRIPT: string`. It adds `dark` to `document.documentElement` unless `localStorage.getItem(APPEARANCE_KEY) === 'light'`. When the mode is light, it sets `meta[name=theme-color]` to `#ffffff` on `DOMContentLoaded`. Everything is wrapped in try/catch, and the catch path stays dark.
  - `isDark(doc: Document = document): boolean`
  - `setAppearance(dark: boolean, win: Window = window): void`. It toggles `html.dark`, stores the value and ignores storage errors. It sets the theme-color meta and dispatches `new CustomEvent('mk-appearance-change', { detail: { dark } })` on `win`.
- Produces, in `tokens.css`: every `--pf-*` palette token on `:root` (light) and `html.dark` (dark), and the font, ease and radius tokens on `:root`. `color-scheme: light` goes on `:root` and `color-scheme: dark` on `html.dark`.

- [ ] **Step 1: Write failing tests**
  - **In `appearance.test.ts`:** run `APPEARANCE_SCRIPT` through `new Function('document', 'localStorage', APPEARANCE_SCRIPT)` with stubs.
    - `starts dark with nothing stored`: a `dark` class is added.
    - `stays light only for 'light'`: no class.
    - `ignores the old VitePress setting`: with `vitepress-theme-appearance` = `light` or `auto` stored, the class is added.
    - `survives storage that throws`: a `getItem` that throws means no throw, and the class is added.
    - `setAppearance(false)`: the class is removed, `'light'` is stored, the meta is `#ffffff` and one event fires with `{ dark: false }`. A `setItem` that throws still applies the class and meta.
  - **In `site.test.ts`:**
    - `/` and `/backend/` contain the inline script text with `mk-appearance`, and no `id="check-dark-mode"` script.
    - The built CSS has a `:root{…}` rule containing `--pf-bg:#fff` (or `#ffffff`) and an `html.dark{…}` rule with `--pf-bg:#090909`. Assert every value from Global Constraints.
    - `/backend/` has a single `theme-color` with value `#090909`.
    - Change the existing `.pf .vp-code span{color:var(--shiki-dark` assertion to `not.toMatch`.
  - **In `portfolioHead.test.ts`:** the docs-page test expects `#090909`, not `#438bffff`.
- [ ] **Step 2: Watch the tests fail**
  - Run: `npx vitest run docs/.vitepress/theme/appearance.test.ts docs/.vitepress/portfolioHead.test.ts`. Expected: FAIL, module not found and `#438bffff`.
  - Run: `npm run docs:build && npx vitest run tests/site.test.ts`. Expected: the new assertions FAIL.
- [ ] **Step 3: Implement**
  - Write `appearance.ts` and `tokens.css`.
  - In config, push `['script', {}, APPEARANCE_SCRIPT]` to `head`.
  - Remove the moved tokens from `.pf`. The `.pf` block keeps `background:var(--pf-bg)`, its colour, its font and the rest.
  - `html:has(.pf) body` uses `background: var(--pf-bg)`.
- [ ] **Step 4: Watch the tests pass**
  - Run: `npm run docs:build && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Commit** with message `feat: share one remembered dark/light mode across the site, starting dark`.

### Task 2: The toggle and the portfolio in light

**Files:**
- Create: `docs/.vitepress/theme/components/ThemeToggle.vue`
- Modify:
  - `portfolio/PortfolioHeader.vue`: the toggle goes before the Docs pill, and the header background becomes `color-mix(in srgb, var(--pf-bg) 80%, transparent)`.
  - `portfolio/PointCloudTile.vue`: read `--pf-dot` from the computed style and redraw on `mk-appearance-change`.
  - `ProjectsPage.vue`, `ProjectPage.vue` and `sections/WorkSection.vue`: replace the screenshot ring `rgba(255,255,255,0.1)` with `var(--pf-line-strong)`. Light mode gets a softer shadow.
  - `tests/site.test.ts`

**Interfaces:**
- Consumes: `isDark` and `setAppearance` from Task 1.
- Produces: `<ThemeToggle />`, which takes no props.
  - **Markup:** one `<button class="mk-toggle" type="button">` with two SVGs (`.mk-toggle__sun` and `.mk-toggle__moon`) and two visually hidden labels (`.mk-toggle__to-light` "라이트 모드로 전환" and `.mk-toggle__to-dark` "다크 모드로 전환").
  - **Visibility:** CSS picks which icon and label show from `html.dark`. That avoids a server/client mismatch and a flash.
  - **Styles:** scoped, using `--pf-*` only.

- [ ] **Step 1: Write failing tests** in `site.test.ts`.
  - `/` has `class="mk-toggle"` with both labels, placed before the `href="/docs/"` pill inside `.pf-hdr`.
  - The built CSS has a `.mk-toggle` rule with `width:34px` and `border-radius:50%`.
  - There is no `rgba(9, 9, 9` or `rgba(9,9,9` and no `rgba(255,255,255,.1)` left in the CSS.
  - `asks the point clouds to repaint on a mode change`: the built client JS contains `mk-appearance-change` and no `#d8d8d8` literal.
- [ ] **Step 2: Watch them fail.** Run: `npm run docs:build && npx vitest run tests/site.test.ts`. Expected: the four new assertions FAIL.
- [ ] **Step 3: Implement** the component and the edits listed above.
- [ ] **Step 4: Watch them pass.** Run: `npm run docs:build && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Screen check.** Restart preview 4173, then run a new `$ORCA_CHAT_SCRATCH_DIR/pw-tools/light-shots.mjs`.
  - For `/`, `/projects/` and one case study, at 1440 and 390, in both modes: set `localStorage['mk-appearance']` before load, then take screenshots.
  - Click the toggle on `/` and check that `html.dark` flips. Check that the point-cloud canvases repaint with a different pixel hash and that `theme-color` changes.
  - Expected: dark matches the current site, and light shows black ink on white with no white-on-white parts.
- [ ] **Step 6: Commit** with message `feat: add the light/dark toggle and draw the portfolio in both modes`.

### Task 3: Light card pictures

**Files:**
- Modify:
  - `design/covers/base.css`: colours become `--c-*` variables on `:root` (dark), with a `:root.light` set.
  - `design/covers/arcus-saas.html` and `spring-session-data-arcus.html`: their literal colours become the same variables.
  - `design/covers/render.mjs`: render those two slugs a second time with `document.documentElement.classList.add('light')` into `cover-light.jpg`.
  - `docs/.vitepress/theme/portfolio/content.ts` and `content.test.ts`
  - `docs/projects/arcus-saas.md` and `spring-session-data-arcus.md`: add `coverLight`.
  - `sections/WorkSection.vue` and `ProjectsPage.vue`
  - `portfolio.css`
  - `tests/site.test.ts`
- Create: `docs/public/images/projects/arcus-saas/cover-light.jpg` and `.../spring-session-data-arcus/cover-light.jpg` (1600×1200 JPEG, quality 88, under 400 KB).

**Interfaces:**
- **Data:** `Project.coverLight?: string`, validated like `cover` (a site path starting with `/`). Monitoring has none.
- **Markup:** with `coverLight` set, cards render the `cover` img with an extra class `pf-cover-dark` and a second img (same card class plus `pf-cover-light`, `loading="lazy"`). In `portfolio.css`:
  - `.pf .pf-cover-light { display: none }`
  - `html:not(.dark) .pf .pf-cover-light { display: block }`
  - `html:not(.dark) .pf .pf-cover-dark { display: none }`

- [ ] **Step 1: Write failing tests**
  - **`content.test.ts`:** `coverLight` must be a site path. A bad value throws and names the field.
  - **`site.test.ts`:**
    - On `/` and `/projects/`, both cover-light srcs appear on cards with class `pf-cover-light`, and monitoring has none.
    - Each light JPEG is 1600×1200 and under 400 KB. Use the existing `jpegSize` helper.
    - The CSS has the three rules above.
- [ ] **Step 2: Watch them fail.** Run: `npx vitest run docs/.vitepress/theme/portfolio/content.test.ts && npm run docs:build && npx vitest run tests/site.test.ts`. Expected: FAIL on `coverLight`.
- [ ] **Step 3: Implement**
  - Choose the light cover colours inside the light tokens: white or `#f5f5f5` panels, `#dddddd` lines and `#090909` ink.
  - Render the covers with `PLAYWRIGHT=$ORCA_CHAT_SCRATCH_DIR/pw-tools/node_modules/playwright/index.mjs node design/covers/render.mjs`.
  - The two dark JPEGs must stay byte-identical (`git diff --stat` shows only the new files). If they change, keep the committed ones.
- [ ] **Step 4: Watch them pass.** Run: `npm run docs:build && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Screen check.** Run `light-shots.mjs` on `/` and `/projects/` in light mode, then toggle to dark.
  - Expected: the light pictures appear in light mode and the dark pictures in dark mode.
  - Monitoring keeps its dark laptop in both modes.
- [ ] **Step 6: Commit** with message `feat: draw light versions of the SaaS and Spring Session card pictures`.

### Task 4: Docs on the portfolio design

**Files:**
- Rewrite: `docs/.vitepress/theme/custom.css`. Drop all of it, the Noto import included, and replace it with:
  - the `--vp-*` mapping onto `--pf-*`, set on both `:root` and `.dark` so VitePress's `.dark` block cannot win;
  - styles for the nav, sidebar, doc text, links, code, containers, tables, `mark`, `.doc-directory`, `.doc-meta`, `.rag-chat` and `.sidebar-fold-button`.
- Modify:
  - `docs/.vitepress/config.mts`: `siteTitle: 'Footprint'`; remove `socialLinks` and the `nav` item.
  - `docs/.vitepress/theme/FootprintLayout.vue`: the `#nav-bar-content-after` slot gets `<ThemeToggle />` plus `<a class="mk-pill" href="/">Minkyeong Kim →</a>`.
  - `docs/.vitepress/portfolioHead.mts`: every page gets Geist `300..600`, Geist Mono and Wanted Sans. Portfolio pages also get Bodoni.
  - `components/ChatbotLauncher.vue` and `components/SidebarFoldButton.vue`: replace any literal colours with tokens.
  - `docs/.vitepress/portfolioHead.test.ts` and `tests/site.test.ts`
  - `design/2026-12-05-portfolio-site-design.md`: replace "포트폴리오는 늘 어두운 색" with the new mode rules and point to the new spec.

**Interfaces:**
- Consumes: `ThemeToggle` (Task 2) and the tokens (Task 1).
- Produces: the `.mk-pill` class, styled like `.pf-pill` but outside `.pf`.

**Values pinned by the spec:**

| Variable | Value |
| --- | --- |
| `--vp-c-brand-1/2/3` | `var(--pf-ink)` |
| `--vp-c-brand-soft` | `var(--pf-raise)` |
| `--vp-c-bg`, `--vp-c-bg-alt` | `var(--pf-bg)` |
| `--vp-c-bg-soft`, `--vp-code-block-bg` | `var(--pf-panel)` |
| `--vp-c-text-1` | `var(--pf-ink)` |
| `--vp-c-text-2` | `var(--pf-body)` |
| `--vp-c-text-3` | `var(--pf-muted)` |
| `--vp-c-divider` | `var(--pf-line)` |
| `--vp-font-family-base` | `var(--pf-sans)` |
| `--vp-font-family-mono` | `var(--pf-mono)` |

- `--vp-c-tip-*`, `--vp-c-warning-*`, `--vp-c-danger-*` and the matching custom-block variables all use greys from the tokens.
- `.vp-doc a`: `text-decoration: underline`, colour `var(--pf-ink)`, and `var(--pf-sub)` on hover.
- `.vp-doc strong`: `font-weight: 600`.

- [ ] **Step 1: Write failing tests**
  - **`portfolioHead.test.ts`:**
    - A docs page gets the Geist stylesheet with `wght@300..600` and the Wanted Sans sheet, and no `Bodoni`.
    - The portfolio still gets Bodoni.
  - **`site.test.ts`, `describe('docs on the portfolio design')`:**
    - `/backend/` nav contains `class="mk-toggle"` and `linkTo(…, '/', 'Minkyeong Kim')`.
    - The title text is exactly `Footprint`, with no `🐾`.
    - There is no `VPSocialLink`, and no `VPNavBarAppearance` or `VPSwitchAppearance` in the html.
    - The built CSS contains none of `#176b5b #23816f #0f584b #62c5af #82d7c4 #45a993 #e56b36 #c9572e #f19a71 #438bff #fbfaf6 #111916` and no `Noto`.
    - `--vp-c-brand-1:var(--pf-ink)` and `--vp-font-family-base:var(--pf-sans)` appear.
    - `.vp-doc a` has an underline, and `.vp-doc strong` has `font-weight:600`.
  - **Keep passing:** the old `points the sidebar "문서 홈" and the site title at /docs/` and `adds a "Minkyeong Kim" link` tests.
- [ ] **Step 2: Watch them fail.** Run: `npm run docs:build && npx vitest run`. Expected: the new docs assertions FAIL.
- [ ] **Step 3: Implement** the files above.
- [ ] **Step 4: Watch them pass.** Run: `npm run docs:build && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Screen check.** Extend `light-shots.mjs` to docs pages.
  - **Pages:** `/docs/`, `/backend/` and one long post with code, a table and a `::: tip` (find one with `grep -l ':::' docs/**/*.md`).
  - **Widths and modes:** 1440, 768 and 320, in both modes.
  - **`nav-roundtrip`:** from `/` (light), click Docs, then the pill back. `html.dark` stays off and the toggle shows the moon throughout.
  - **Overflow sweep:** run `dark-shots.mjs` with the docs routes added.
  - Expected: no horizontal overflow, and the toggle and pill are visible at 320.
- [ ] **Step 6: Commit** with message `feat: restyle the docs on the portfolio's palette, fonts and header`.

### Task 5: Favicon

**Files:**
- Create:
  - `docs/public/favicon.svg`: a 64×64 rounded square (`rx` 14) in `#090909` with one white paw. The paw comes from `PAW_RIGHT` in `portfolio/pawTrail.ts`, plain fill, no ink filter.
  - `docs/public/favicon.ico`: 16 and 32 px PNG entries.
  - `docs/public/apple-touch-icon.png`: 180×180.
  - `design/favicon/render.mjs`: Playwright rasterises the SVG to the PNGs and writes the ICO container (ICONDIR + two ICONDIRENTRY with PNG payloads).
- Delete: `docs/public/logo.svg`.
- Modify:
  - `docs/.vitepress/config.mts` head:
    - `['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }]`
    - `['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }]`
    - `['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }]`
  - `tests/site.test.ts`
  - `design/2026-12-05-portfolio-site-design.md`: one line on the favicon.

- [ ] **Step 1: Write failing tests** in `site.test.ts`.
  - `/` and `/backend/` carry the three links.
  - The dist has `favicon.svg`, with a `<svg` root and the `#090909` fill.
  - The ICO header is reserved 0, type 1 and count 2, with entry widths 16 and 32.
  - The apple PNG IHDR is 180×180.
  - The dist has no `logo.svg`.
- [ ] **Step 2: Watch them fail.** Run: `npm run docs:build && npx vitest run tests/site.test.ts`. Expected: FAIL on the missing files.
- [ ] **Step 3: Implement.** Draw the SVG, then run `PLAYWRIGHT=… node design/favicon/render.mjs`.
- [ ] **Step 4: Watch them pass.** Run: `npm run docs:build && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Screen check.** Screenshot the favicon at 16, 32 and 180 px on white and on black. Expected: the paw reads at 16 px.
- [ ] **Step 6: Commit** with message `feat: add a paw favicon and drop the old green logo`.
