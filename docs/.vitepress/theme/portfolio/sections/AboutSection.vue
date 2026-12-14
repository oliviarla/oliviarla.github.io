<script setup lang="ts">
import type { HomeContent } from '../content'
import SectionHead from './SectionHead.vue'

defineProps<{ about: HomeContent['about'] }>()
</script>

<template>
  <section id="about" class="pf-about">
    <div class="pf-wrap pf-about__in">
      <img v-if="about.portrait" class="pf-about__portrait" :src="about.portrait" :alt="about.portraitAlt" />
      <div v-else class="pf-about__portrait pf-about__portrait--empty" aria-hidden="true"></div>
      <div class="pf-about__body">
        <SectionHead class="pf-about__head" :label="about.label" :title="about.title" />
        <div class="pf-about__text">
          <p v-for="(para, i) in about.paragraphs" :key="i">{{ para }}</p>
        </div>
        <dl class="pf-about__facts">
          <div v-for="f in about.facts" :key="f.label">
            <dt>{{ f.label }}</dt>
            <dd>{{ f.value }}</dd>
          </div>
        </dl>
        <div class="pf-about__links">
          <a v-for="l in about.links" :key="l.href" class="u" :href="l.href">{{ l.label }}<span aria-hidden="true"> ↗</span></a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pf-about { border-top: 1px solid var(--pf-line) }
.pf-about__in {
  padding-top: 140px;
  padding-bottom: 140px;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 64px;
  align-items: start;
}
.pf-about__portrait { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; background: var(--pf-sand) }
.pf-about__body { display: flex; flex-direction: column; gap: 36px; padding-top: 4px }
.pf-about__head :deep(.pf-sh__title) { font-size: clamp(48px, 5.6vw, 84px) }
.pf-about__text { display: flex; flex-direction: column; gap: 18px; font-size: 16px; line-height: 1.9; color: var(--pf-body); max-width: 620px }
.pf-about__text p { margin: 0 }
.pf-about__facts {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 32px;
  max-width: 620px;
  border-top: 1px solid var(--pf-line);
}
.pf-about__facts div { padding: 18px 0; border-bottom: 1px solid var(--pf-line) }
.pf-about__facts dt { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--pf-muted) }
.pf-about__facts dd { margin: 6px 0 0; font-size: 15px }
.pf-about__links { display: flex; flex-wrap: wrap; gap: 0 32px; font-size: 11.5px; letter-spacing: 0.14em; text-transform: uppercase }
.pf-about__links a { padding: 15px 0 }
@media (max-width: 860px) { .pf-about__in { grid-template-columns: 1fr } }
@media (max-width: 640px) { .pf-about__in { padding-top: 96px; padding-bottom: 96px } }
</style>
