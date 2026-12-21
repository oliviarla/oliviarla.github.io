<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { data as projects } from './projects.data'
import RevealTitle from './RevealTitle.vue'

const { page } = useData()
const slug = computed(() => page.value.relativePath.replace(/^projects\//, '').replace(/\.md$/, ''))
const meta = computed(() => {
  const m = projects.find((p) => p.slug === slug.value && !p.external)
  // Throws during SSR, so a case-study file the loader rejected or skipped fails the build.
  if (!m) throw new Error(`No project meta for ${page.value.relativePath}`)
  return m
})
</script>

<template>
  <article class="pf-cs">
    <div class="pf-wrap pf-cs__in">
      <header class="pf-cs__head">
        <p class="pf-label">{{ meta.category }} · {{ meta.period }}</p>
        <RevealTitle tag="h1" class="pf-cs__title" :text="meta.title" />
      </header>
      <figure v-if="meta.screenshot" class="pf-cs__shot">
        <a :href="meta.screenshot.src" target="_blank" rel="noopener"><img :src="meta.screenshot.src" :alt="meta.screenshot.alt" /></a>
      </figure>
      <!-- Or the card's diagram drawn wide, in the mode's colours (user, 2026-12-22). Both imgs carry the
           description; CSS on html.dark shows one (portfolio.css). -->
      <figure v-else-if="meta.diagram" class="pf-cs__figure">
        <img :class="{ 'pf-cover-dark': meta.diagram.srcLight }" :src="meta.diagram.src" :alt="meta.diagram.alt" width="2400" height="1200" />
        <img v-if="meta.diagram.srcLight" class="pf-cover-light" :src="meta.diagram.srcLight" :alt="meta.diagram.alt" width="2400" height="1200" />
      </figure>
      <div class="pf-cs__grid">
        <dl class="pf-cs__meta">
          <div><dt>Period</dt><dd>{{ meta.period }}</dd></div>
          <div><dt>Role</dt><dd>{{ meta.role }}</dd></div>
          <div><dt>Stack</dt><dd>{{ meta.stack.join(' · ') }}</dd></div>
          <div>
            <dt>Links</dt>
            <dd>
              <template v-if="meta.links.length">
                <a v-for="l in meta.links" :key="l.href" class="u pf-cs__link" :href="l.href">{{ l.label }}</a>
              </template>
              <template v-else>—</template>
            </dd>
          </div>
        </dl>
        <Content class="pf-case" />
      </div>
      <nav class="pf-cs__back" aria-label="프로젝트 이동">
        <a class="u" href="/projects/">← All projects</a>
      </nav>
    </div>
  </article>
</template>

<style scoped>
.pf-cs__in { padding-top: 140px; padding-bottom: 140px; display: flex; flex-direction: column; gap: 64px }
.pf-cs__head { display: flex; flex-direction: column; gap: 24px }
.pf-cs__head .pf-label { margin: 0 }
.pf-cs__title { margin: 0; font-family: var(--pf-serif); font-weight: 400; font-size: clamp(44px, 5.6vw, 84px); line-height: 1.05; letter-spacing: -0.02em }
/* After polar.sh: the screen rises out of a framed near-black panel and sits on its bottom edge, shown whole. */
.pf-cs__shot {
  margin: 0;
  padding: clamp(20px, 4.5vw, 64px) clamp(16px, 4.5vw, 64px) 0;
  background: var(--pf-panel);
  border: 1px solid var(--pf-line);
  border-radius: 12px;
  overflow: hidden;
}
.pf-cs__shot a { display: block }
/* The drawn diagram, 2:1, fills a panel as wide as the dashboard's and about as tall. A grid lays the imgs out as
   blocks without a display rule of its own, which would tie with portfolio.css's .pf img.pf-cover-light { display: none }. */
.pf-cs__figure { margin: 0; display: grid; background: var(--pf-panel); border: 1px solid var(--pf-line); border-radius: 12px; overflow: hidden }
.pf-cs__figure img { width: 100%; max-width: none; height: auto }
.pf-cs__shot img { display: block; width: 100%; max-width: none; height: auto; border-radius: 8px 8px 0 0; box-shadow: var(--pf-shot-shadow), 0 0 0 1px var(--pf-line-strong) }
.pf-cs__grid { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 48px 64px; align-items: start }
.pf-cs__meta { margin: 0; display: flex; flex-direction: column; border-top: 1px solid var(--pf-line-strong) }
.pf-cs__meta div { padding: 18px 0; border-bottom: 1px solid var(--pf-line) }
.pf-cs__meta dt { font-family: var(--pf-mono); font-size: 13px; color: var(--pf-muted) }
.pf-cs__meta dd { margin: 6px 0 0; font-size: 16px; display: flex; flex-wrap: wrap; gap: 4px 16px }
/* Markdown body: each "## Heading" (Context, Challenges) sits in the left column, its text in the right. */
.pf-case { display: grid; grid-template-columns: 200px minmax(0, 1fr); border-top: 1px solid var(--pf-line-strong); counter-reset: pf-challenge }
/* <Content> wraps the markdown in its own <div>; let its children join this grid. */
.pf-case :deep(> div) { display: contents }
.pf-case :deep(h2) {
  grid-column: 1;
  margin: 0;
  padding: 30px 40px 30px 0;
  border-top: 1px solid var(--pf-line);
  font-family: var(--pf-serif);
  font-weight: 400;
  font-size: 26px;
  line-height: 1.2;
  letter-spacing: -0.01em;
}
.pf-case :deep(h2:first-child), .pf-case :deep(h2:first-child + *) { border-top: 0 }
.pf-case :deep(> div > :not(h2)) { grid-column: 2; margin: 0; padding-bottom: 16px; font-size: 17px; line-height: 1.8; color: var(--pf-body) }
.pf-case :deep(h2 + *) { padding-top: 32px; border-top: 1px solid var(--pf-line) }
/* Challenges: a project has several problems, each with its own answer (user, 2026-12-20). Each "### title"
   is one problem, numbered 01, 02…, with "#### Problem", "#### Approach" and an optional "#### Result" under it. */
.pf-case :deep(> div > h3) {
  counter-increment: pf-challenge;
  margin: 0;
  padding: 40px 0 0;
  border-top: 1px solid var(--pf-line);
  font-family: var(--pf-sans);
  font-weight: 400;
  font-size: 21px;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: var(--pf-ink);
}
.pf-case :deep(> div > h2 + h3) { padding-top: 32px }
.pf-case :deep(> div > h3)::before {
  content: counter(pf-challenge, decimal-leading-zero);
  display: block;
  margin-bottom: 10px;
  font-family: var(--pf-mono);
  font-size: 13px;
  letter-spacing: 0;
  color: var(--pf-muted);
}
.pf-case :deep(> div > h4) {
  margin: 0;
  padding: 22px 0 6px;
  font-family: var(--pf-mono);
  font-weight: 400;
  font-size: 13px;
  line-height: 1.4;
  letter-spacing: 0;
  color: var(--pf-muted);
}
.pf-case :deep(.header-anchor) { display: none }
/* Ordinary markdown inside a section: lists, links, code, images, tables, quotes. */
.pf-case :deep(ul), .pf-case :deep(ol) { padding-left: 1.25em }
.pf-case :deep(ul) { list-style: disc }
.pf-case :deep(ol) { list-style: decimal }
.pf-case :deep(li + li) { margin-top: 4px }
.pf-case :deep(li::marker) { color: var(--pf-muted) }
.pf-case :deep(a) { color: var(--pf-ink); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px }
.pf-case :deep(strong) { color: var(--pf-ink); font-weight: 500 }
.pf-case :deep(code) {
  font-family: var(--pf-mono);
  font-size: 0.86em;
  padding: 0.12em 0.38em;
  border-radius: 4px;
  background: var(--pf-raise);
  color: var(--pf-dot);
}
.pf-case :deep(div[class*='language-']) { position: relative; background: var(--pf-panel); border: 1px solid var(--pf-line); border-radius: var(--pf-radius) }
/* Space below a code block goes outside its background. */
.pf-case :deep(> div > div[class*='language-']) { padding-bottom: 0; margin-bottom: 16px }
.pf-case :deep(pre) { margin: 0; padding: 18px 22px; overflow-x: auto; font-size: 13px; line-height: 1.7 }
.pf-case :deep(pre code) { padding: 0; background: none; font-size: inherit; color: inherit }
.pf-case :deep(.line-numbers-wrapper), .pf-case :deep(.lang), .pf-case :deep(button.copy) { display: none }
.pf-case :deep(img) { display: block; max-width: 100%; height: auto; border-radius: var(--pf-radius) }
.pf-case :deep(table) { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse }
.pf-case :deep(th), .pf-case :deep(td) { padding: 8px 16px 8px 0; border-bottom: 1px solid var(--pf-line); text-align: left }
.pf-case :deep(th) { color: var(--pf-ink); font-weight: 500 }
.pf-case :deep(blockquote) { border-left: 1px solid var(--pf-line-strong); padding-left: 18px; color: var(--pf-sub) }
.pf-cs__back { display: flex; flex-wrap: wrap; gap: 8px 32px; font-family: var(--pf-sans); font-size: 16px }
.pf-cs__back a { padding: 12px 0; color: var(--pf-ink) }
@media (max-width: 860px) {
  .pf-cs__grid, .pf-case { grid-template-columns: minmax(0, 1fr) }
  .pf-case :deep(> div > :not(h2)) { grid-column: 1 }
  .pf-case :deep(h2) { padding-bottom: 8px }
  .pf-case :deep(h2 + *) { padding-top: 0; border-top: 0 }
  .pf-case :deep(> div > h2 + h3) { padding-top: 8px; border-top: 0 }
}
@media (max-width: 640px) {
  .pf-cs__in { padding-top: 96px; padding-bottom: 96px }
  /* The drawing fills the middle ~58% of the 2:1 picture; cut the empty sides so its text stays readable. */
  .pf-cs__figure img { aspect-ratio: 4 / 3; object-fit: cover }
}
</style>
