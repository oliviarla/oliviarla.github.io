<script setup lang="ts">
import type { HomeContent } from '../content'
import SectionHead from './SectionHead.vue'

defineProps<{ about: HomeContent['about'] }>()
</script>

<template>
  <section id="about" class="pf-about">
    <div class="pf-wrap pf-about__in">
      <SectionHead class="pf-about__head" :label="about.label" :title="about.title" />
      <div class="pf-about__body">
        <div class="pf-about__text">
          <p v-for="(para, i) in about.paragraphs" :key="i">{{ para }}</p>
        </div>
        <div class="pf-about__links">
          <a v-for="l in about.links" :key="l.href" class="u arr" :href="l.href">{{ l.label }}<span aria-hidden="true"> ↗</span></a>
        </div>
      </div>
      <dl class="pf-about__facts">
        <div v-for="f in about.facts" :key="f.label">
          <dt>{{ f.label }}</dt>
          <dd>{{ f.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
/* No photo (dropped 2026-12-20). After polar.sh: the title on the left, the words on the right,
   then the facts as one row of hairline-separated cells across the whole width. */
.pf-about { border-top: 1px solid var(--pf-line) }
.pf-about__in {
  padding-top: 140px;
  padding-bottom: 140px;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 80px 64px;
  align-items: start;
}
.pf-about__body { display: flex; flex-direction: column; gap: 32px; padding-top: 40px } /* first line level with the title */
/* polar.sh's two tones: the first paragraph in white, the rest in grey, at one size. */
.pf-about__text { display: flex; flex-direction: column; gap: 20px; max-width: 760px; font-size: 22px; line-height: 1.6; letter-spacing: -0.01em; color: var(--pf-sub) }
.pf-about__text p { margin: 0 }
.pf-about__text p:first-child { color: var(--pf-ink) }
.pf-about__links { display: flex; flex-wrap: wrap; gap: 0 32px; font-size: 16px }
.pf-about__links a { padding: 12px 0 }
.pf-about__facts {
  grid-column: 1 / -1;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--pf-line-strong);
  border-bottom: 1px solid var(--pf-line);
}
.pf-about__facts div { padding: 22px 24px 26px; border-left: 1px solid var(--pf-line) }
.pf-about__facts div:first-child { padding-left: 0; border-left: 0 }
.pf-about__facts dt { font-family: var(--pf-mono); font-size: 13px; color: var(--pf-muted) }
.pf-about__facts dd { margin: 8px 0 0; font-size: 18px; letter-spacing: -0.01em }
@media (max-width: 860px) {
  .pf-about__in { grid-template-columns: minmax(0, 1fr); gap: 40px }
  .pf-about__body { padding-top: 0 }
  .pf-about__facts { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .pf-about__facts div:nth-child(odd) { padding-left: 0; border-left: 0 }
  .pf-about__facts div:nth-child(n + 3) { border-top: 1px solid var(--pf-line) }
}
@media (max-width: 640px) {
  .pf-about__in { padding-top: 96px; padding-bottom: 96px }
  .pf-about__text { font-size: 18px }
  .pf-about__facts div { padding-right: 16px }
  .pf-about__facts div:nth-child(even) { padding-left: 16px }
  .pf-about__facts dd { font-size: 16px }
}
</style>
