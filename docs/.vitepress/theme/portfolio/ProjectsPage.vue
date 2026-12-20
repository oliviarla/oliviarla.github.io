<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { CATEGORIES, filterProjects, toRoman, type ProjectCategory } from './content'
import { data as projects } from './projects.data'
import RevealTitle from './RevealTitle.vue'

const { frontmatter } = useData()
for (const k of ['label', 'heading', 'intro']) {
  if (!frontmatter.value[k]) throw new Error(`docs/projects/index.md: missing frontmatter "${k}"`)
}
const filters: (ProjectCategory | 'All')[] = ['All', ...CATEGORIES]
const active = ref<ProjectCategory | 'All'>('All')
const shown = computed(() => filterProjects(projects, active.value))
// Numerals follow the full list, so a card keeps its number when filtered.
const numeral = (slug: string) => toRoman(projects.findIndex((p) => p.slug === slug) + 1)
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
          <img v-if="p.cover" class="pf-pl__cover" :src="p.cover" alt="" loading="lazy" />
          <img v-else-if="p.screenshot" class="pf-pl__shot" :src="p.screenshot.src" alt="" loading="lazy" />
          <span v-else class="pf-pl__num" aria-hidden="true">{{ numeral(p.slug) }}</span>
        </div>
        <div class="pf-label pf-pl__meta">{{ p.category }} · {{ p.period }}</div>
        <h2 class="pf-pl__name">{{ p.title }}</h2>
        <p class="pf-pl__summary">{{ p.summary }}</p>
        <dl class="pf-pl__facts">
          <div><dt>Role</dt><dd>{{ p.role }}</dd></div>
          <div><dt>Stack</dt><dd>{{ p.stack.join(', ') }}</dd></div>
        </dl>
        <a class="u pf-label pf-pl__cta" :href="p.href">{{ p.external ? 'Visit site →' : 'Read case study →' }}</a>
      </article>
    </div>
  </section>
</template>

<style scoped>
.pf-pl__top { padding-top: 140px; padding-bottom: 72px; display: flex; flex-direction: column; gap: 32px }
.pf-pl__top .pf-label { margin: 0 }
.pf-pl__title { margin: 0; font-family: var(--pf-serif); font-weight: 400; font-size: clamp(56px, 8vw, 128px); line-height: 1; letter-spacing: -0.02em }
.pf-pl__row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 24px 48px }
.pf-pl__intro { margin: 0; max-width: 520px; font-size: 16px; line-height: 1.9; color: var(--pf-body) }
.pf-pl__filters { display: flex; flex-wrap: wrap; gap: 8px }
.pf-pl__filters button {
  min-height: 44px;
  padding: 0 22px;
  border: 1px solid var(--pf-ink);
  border-radius: 999px;
  background: transparent;
  color: var(--pf-ink);
  font: inherit;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}
.pf-pl__filters button[aria-pressed='true'] { background: var(--pf-accent); border-color: var(--pf-accent); color: var(--pf-bg) }
.pf-pl__list { padding-bottom: 140px }
.pf-pl__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr));
  gap: 72px 24px;
  border-top: 1px solid var(--pf-ink);
  padding-top: 40px;
}
.pf-pl__card { display: flex; flex-direction: column; gap: 18px }
.pf-pl__img { position: relative; aspect-ratio: 16 / 10; background: var(--pf-stone); display: flex; align-items: center; justify-content: center; overflow: hidden }
.pf-pl__cover { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover } /* out of flow: the box keeps its 16:10 */
/* Same window treatment as the home cards: inset top-left, running off the right and bottom edges. */
.pf-pl__shot { position: absolute; left: 8%; top: 12%; width: 140%; max-width: none; height: auto; border-radius: 8px 0 0 0; box-shadow: 0 28px 56px -28px rgba(56, 60, 35, 0.55), 0 0 0 1px rgba(56, 60, 35, 0.14) }
.pf-pl__num { font-family: var(--pf-serif); font-style: italic; font-size: 132px; color: rgba(56, 60, 35, 0.14) }
.pf-pl__name { margin: 0; font-family: var(--pf-kr); font-weight: 400; font-size: 28px; line-height: 1.4 }
.pf-pl__summary { margin: 0; font-size: 15px; line-height: 1.85; color: var(--pf-body) }
.pf-pl__facts { margin: 0; display: flex; flex-wrap: wrap; gap: 8px 40px; font-size: 13px }
.pf-pl__facts div { display: flex; gap: 10px }
.pf-pl__facts dt { color: var(--pf-muted) }
.pf-pl__facts dd { margin: 0 }
.pf-pl__cta { align-self: flex-start; color: var(--pf-ink); padding: 14px 0 }
@media (max-width: 640px) { .pf-pl__top { padding-top: 96px } .pf-pl__list { padding-bottom: 96px } }
</style>
