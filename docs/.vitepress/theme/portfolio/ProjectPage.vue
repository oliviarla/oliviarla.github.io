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
      <div class="pf-cs__grid">
        <dl class="pf-cs__meta">
          <div><dt>Period</dt><dd>{{ meta.period }}</dd></div>
          <div><dt>Role</dt><dd>{{ meta.role }}</dd></div>
          <div><dt>Team</dt><dd>{{ meta.team }}</dd></div>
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
      <nav class="pf-label pf-cs__back" aria-label="프로젝트 이동">
        <a class="u" href="/projects/">← All projects</a>
        <a class="u" href="/">← Back to home</a>
      </nav>
    </div>
  </article>
</template>

<style scoped>
.pf-cs { background: var(--pf-stone) }
.pf-cs__in { padding-top: 140px; padding-bottom: 140px; display: flex; flex-direction: column; gap: 64px }
.pf-cs__head { display: flex; flex-direction: column; gap: 28px }
.pf-cs__head .pf-label { margin: 0 }
.pf-cs__title {
  margin: 0;
  font-family: var(--pf-serif), var(--pf-serif-kr);
  font-weight: 400;
  font-size: clamp(40px, 5.2vw, 80px);
  line-height: 1.15;
  letter-spacing: -0.01em;
}
.pf-cs__grid { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 48px 64px; align-items: start }
.pf-cs__meta { margin: 0; display: flex; flex-direction: column; border-top: 1px solid var(--pf-ink) }
.pf-cs__meta div { padding: 18px 0; border-bottom: 1px solid rgba(26, 26, 26, 0.14) }
.pf-cs__meta dt { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--pf-muted) }
.pf-cs__meta dd { margin: 6px 0 0; font-size: 15px; display: flex; flex-wrap: wrap; gap: 4px 16px }
/* Markdown body: each "## 0N Heading" sits in the left column, its text in the right. */
.pf-case { display: grid; grid-template-columns: 200px minmax(0, 1fr); border-top: 1px solid var(--pf-ink) }
/* <Content> wraps the markdown in its own <div>; let its children join this grid. */
.pf-case :deep(> div) { display: contents }
.pf-case :deep(h2) {
  grid-column: 1;
  margin: 0;
  padding: 32px 40px 32px 0;
  border-top: 1px solid rgba(26, 26, 26, 0.14);
  font-family: var(--pf-serif);
  font-weight: 400;
  font-size: 26px;
  line-height: 1.2;
}
.pf-case :deep(h2:first-child), .pf-case :deep(h2:first-child + *) { border-top: 0 }
.pf-case :deep(> div > :not(h2)) { grid-column: 2; margin: 0; padding-bottom: 16px; font-size: 15px; line-height: 1.85; color: var(--pf-body) }
.pf-case :deep(h2 + *) { padding-top: 32px; border-top: 1px solid rgba(26, 26, 26, 0.14) }
.pf-case :deep(.header-anchor) { display: none }
.pf-cs__back { display: flex; flex-wrap: wrap; gap: 8px 32px }
.pf-cs__back a { padding: 15px 0; color: var(--pf-ink) }
@media (max-width: 860px) {
  .pf-cs__grid, .pf-case { grid-template-columns: 1fr }
  .pf-case :deep(> div > :not(h2)) { grid-column: 1 }
  .pf-case :deep(h2) { padding-bottom: 8px }
  .pf-case :deep(h2 + *) { padding-top: 0; border-top: 0 }
}
@media (max-width: 640px) { .pf-cs__in { padding-top: 96px; padding-bottom: 96px } }
</style>
