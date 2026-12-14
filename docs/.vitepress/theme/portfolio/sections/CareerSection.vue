<script setup lang="ts">
import type { HomeContent } from '../content'
import SectionHead from './SectionHead.vue'

defineProps<{ career: HomeContent['career'] }>()
</script>

<template>
  <section id="career" class="pf-career">
    <div class="pf-wrap pf-career__in">
      <div class="pf-career__head">
        <SectionHead :label="career.label" :title="career.title" />
        <a v-if="career.resumeUrl" class="u pf-label pf-career__resume" :href="career.resumeUrl">Download Résumé (PDF) ↓</a>
      </div>
      <ol class="pf-career__rows">
        <li v-for="(r, i) in career.rows" :key="i" class="pf-career__row">
          <span class="pf-career__period">{{ r.period }}</span>
          <div>
            <h3 class="pf-career__org">{{ r.org }}</h3>
            <p class="pf-label pf-career__role">{{ r.role }}</p>
          </div>
          <p class="pf-career__desc">{{ r.desc }}</p>
          <p class="pf-career__stack">{{ r.stack }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.pf-career { border-top: 1px solid var(--pf-line) }
.pf-career__in { padding-top: 140px; padding-bottom: 140px }
.pf-career__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px }
.pf-career__resume { color: var(--pf-ink); padding: 15px 0 }
.pf-career__rows { list-style: none; margin: 64px 0 0; padding: 0; border-top: 1px solid var(--pf-ink) }
.pf-career__row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1.1fr) minmax(0, 1.6fr) minmax(0, 0.9fr);
  gap: 12px 32px;
  padding: 34px 0;
  border-bottom: 1px solid var(--pf-line);
  align-items: baseline;
}
.pf-career__period { font-size: 13px; letter-spacing: 0.06em; color: var(--pf-muted) }
.pf-career__org { margin: 0; font-family: var(--pf-serif), var(--pf-serif-kr); font-weight: 400; font-size: 28px; line-height: 1.2 }
.pf-career__role { margin: 8px 0 0 }
.pf-career__desc { margin: 0; font-size: 15px; line-height: 1.8; color: var(--pf-body) }
.pf-career__stack { margin: 0; font-size: 12px; letter-spacing: 0.08em; color: var(--pf-muted); text-align: right }
@media (max-width: 860px) {
  .pf-career__row { grid-template-columns: 1fr }
  .pf-career__stack { text-align: left }
}
@media (max-width: 640px) { .pf-career__in { padding-top: 96px; padding-bottom: 96px } }
</style>
