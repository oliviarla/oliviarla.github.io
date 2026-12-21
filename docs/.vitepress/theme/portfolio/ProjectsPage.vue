<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { CATEGORIES, filterProjects, cardNumber, type ProjectCategory } from './content'
import { data as projects } from './projects.data'
import RevealTitle from './RevealTitle.vue'

const { frontmatter } = useData()
for (const k of ['label', 'heading', 'intro']) {
  if (!frontmatter.value[k]) throw new Error(`docs/projects/index.md: missing frontmatter "${k}"`)
}
// Only categories that have a project get a filter, so no button leads to an empty list.
const filters: (ProjectCategory | 'All')[] = ['All', ...CATEGORIES.filter((c) => projects.some((p) => p.category === c))]
const active = ref<ProjectCategory | 'All'>('All')
const shown = computed(() => filterProjects(projects, active.value))
// Numbers follow the full list, so a card keeps its number when filtered.
const numeral = (slug: string) => cardNumber(projects.findIndex((p) => p.slug === slug) + 1)
</script>

<template>
  <section class="pf-wrap pf-pl__top">
    <p class="pf-label">{{ frontmatter.label }} — {{ projects.length }}</p>
    <RevealTitle tag="h1" class="pf-pl__title" :text="frontmatter.heading" />
    <div class="pf-pl__row">
      <p class="pf-pl__intro">{{ frontmatter.intro }}</p>
      <div class="pf-pl__filters" role="group" aria-label="프로젝트 분류">
        <button v-for="f in filters" :key="f" type="button" :aria-pressed="String(active === f)" @click="active = f">{{ f }}</button>
      </div>
    </div>
  </section>

  <section class="pf-wrap pf-pl__list" aria-label="프로젝트 목록">
    <div class="pf-pl__grid">
      <article v-for="p in shown" :key="p.slug" class="pf-pl__card">
        <div class="pf-pl__img">
          <template v-if="p.cover">
            <img :class="['pf-pl__cover', { 'pf-cover-dark': p.coverLight }]" :src="p.cover" alt="" loading="lazy" />
            <img v-if="p.coverLight" class="pf-pl__cover pf-cover-light" :src="p.coverLight" alt="" loading="lazy" />
          </template>
          <img v-else-if="p.screenshot" class="pf-pl__shot" :src="p.screenshot.src" alt="" loading="lazy" />
          <span v-else class="pf-pl__num" aria-hidden="true">{{ numeral(p.slug) }}</span>
        </div>
        <div class="pf-pl__body">
          <div class="pf-label pf-pl__meta">{{ p.category }} · {{ p.period }}</div>
          <h2 class="pf-pl__name">{{ p.title }}</h2>
          <p class="pf-pl__summary">{{ p.summary }}</p>
          <dl class="pf-pl__facts">
            <div><dt>Role</dt><dd>{{ p.role }}</dd></div>
            <div><dt>Stack</dt><dd>{{ p.stack.join(', ') }}</dd></div>
          </dl>
          <a class="u pf-more pf-pl__cta" :href="p.href">{{ p.external ? 'Visit site →' : 'Read case study →' }}</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.pf-pl__top { padding-top: 140px; padding-bottom: 72px; display: flex; flex-direction: column; gap: 28px }
.pf-pl__top .pf-label { margin: 0 }
.pf-pl__title { margin: 0; font-family: var(--pf-serif); font-weight: 400; font-size: clamp(52px, 6.4vw, 96px); line-height: 1.05; letter-spacing: -0.02em }
.pf-pl__row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 24px 48px }
.pf-pl__intro { margin: 0; max-width: 520px; font-size: 18px; line-height: 1.6; color: var(--pf-sub) }
.pf-pl__filters { display: flex; flex-wrap: wrap; gap: 8px }
.pf-pl__filters button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--pf-line-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--pf-body);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}
.pf-pl__filters button:hover { color: var(--pf-ink); border-color: var(--pf-sub) }
/* The chosen filter is polar.sh's white pill. */
.pf-pl__filters button[aria-pressed='true'] { background: var(--pf-ink); border-color: var(--pf-ink); color: var(--pf-bg) }
.pf-pl__list { padding-bottom: 140px }
/* One card per row: three cards in two columns left the last one alone. */
.pf-pl__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px }
.pf-pl__card { display: flex; flex-direction: column; background: var(--pf-panel); border: 1px solid var(--pf-line); border-radius: 12px; overflow: hidden }
.pf-pl__img { position: relative; aspect-ratio: 16 / 10; display: flex; align-items: center; justify-content: center; overflow: hidden; border-bottom: 1px solid var(--pf-line) }
.pf-pl__cover { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover } /* out of flow: the box keeps its 16:10 */
/* Same window treatment as the home cards: inset top-left, running off the right and bottom edges. */
.pf-pl__shot { position: absolute; left: 8%; top: 12%; width: 140%; max-width: none; height: auto; border-radius: 8px 0 0 0; box-shadow: var(--pf-shot-shadow), 0 0 0 1px var(--pf-line-strong) }
.pf-pl__num { font-family: var(--pf-mono); font-size: 112px; letter-spacing: -0.06em; color: var(--pf-line-strong) }
.pf-pl__body { flex: 1; display: flex; flex-direction: column; gap: 14px; padding: 28px 28px 20px }
.pf-pl__name { margin: 4px 0 0; font-weight: 400; font-size: 24px; line-height: 1.3; letter-spacing: -0.02em }
.pf-pl__summary { margin: 0; font-size: 16px; line-height: 1.65; color: var(--pf-sub) }
.pf-pl__facts { margin: 0; display: flex; flex-wrap: wrap; gap: 8px 40px; font-size: 14px }
.pf-pl__facts div { display: flex; gap: 10px }
.pf-pl__facts dt { font-family: var(--pf-mono); font-size: 13px; color: var(--pf-muted) }
.pf-pl__facts dd { margin: 0; color: var(--pf-body) }
.pf-pl__cta { align-self: flex-start; margin-top: auto; padding: 12px 0 }
/* Wide screens: picture on the left, text on the right. Below 1100px the text runs taller than the picture and the laptop cover loses its sides. */
@media (min-width: 1100px) {
  .pf-pl__card { flex-direction: row }
  .pf-pl__img { flex: 0 0 48%; border-bottom: 0; border-right: 1px solid var(--pf-line) }
  .pf-pl__body { justify-content: center; padding: 40px 44px 28px }
  .pf-pl__cta { margin-top: 8px }
}
@media (max-width: 640px) { .pf-pl__top { padding-top: 96px } .pf-pl__list { padding-bottom: 96px } .pf-pl__body { padding: 24px 20px 16px } }
</style>
