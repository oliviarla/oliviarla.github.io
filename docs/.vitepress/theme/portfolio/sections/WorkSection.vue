<script setup lang="ts">
import { toRoman, type HomeContent, type ProjectMeta } from '../content'
import SectionHead from './SectionHead.vue'

defineProps<{ work: HomeContent['work']; projects: ProjectMeta[] }>()
</script>

<template>
  <section id="work" class="pf-work">
    <div class="pf-wrap pf-work__in">
      <div class="pf-work__head">
        <SectionHead :label="work.label" :title="work.title" />
        <a class="u pf-label pf-work__all" href="/projects/">View all projects →</a>
      </div>
      <div class="pf-work__grid">
        <a v-for="(p, i) in projects" :key="p.slug" class="pf-work__card" :href="p.href">
          <span class="pf-work__img">
            <img v-if="p.cover" class="pf-work__cover" :src="p.cover" alt="" loading="lazy" />
            <img v-else-if="p.screenshot" class="pf-work__shot" :src="p.screenshot.src" alt="" loading="lazy" />
            <span v-else class="pf-work__num" aria-hidden="true">{{ toRoman(i + 1) }}</span>
          </span>
          <span class="pf-label pf-work__meta"><span>{{ p.category }}</span><span>{{ p.period }}</span></span>
          <span class="pf-work__title">{{ p.title }}</span>
          <span class="pf-work__summary">{{ p.summary }}</span>
          <span class="pf-label pf-work__cta">{{ p.external ? 'Visit site →' : 'Read case study →' }}</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pf-work { background: var(--pf-stone) }
.pf-work__in { padding-top: 140px; padding-bottom: 140px }
.pf-work__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px; margin-bottom: 64px }
.pf-work__all { color: var(--pf-ink); padding: 15px 0 }
.pf-work__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 48px 24px }
.pf-work__card { display: flex; flex-direction: column; gap: 16px }
.pf-work__img { position: relative; aspect-ratio: 4 / 3; background: var(--pf-sand); display: flex; align-items: center; justify-content: center; overflow: hidden }
.pf-work__cover { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover } /* out of flow: the box keeps its 4:3 */
/* A product screen sits inset like a window and runs off the right and bottom edges (after polar.sh). */
.pf-work__shot { position: absolute; left: 9%; top: 12%; width: 150%; max-width: none; height: auto; border-radius: 8px 0 0 0; box-shadow: 0 28px 56px -28px rgba(56, 60, 35, 0.55), 0 0 0 1px rgba(56, 60, 35, 0.14) }
.pf-work__num { font-family: var(--pf-serif); font-style: italic; font-size: 104px; color: rgba(56, 60, 35, 0.16) }
.pf-work__meta { display: flex; justify-content: space-between; gap: 16px }
.pf-work__title { font-family: var(--pf-kr); font-weight: 400; font-size: 22px; line-height: 1.45 }
.pf-work__summary { font-size: 14px; line-height: 1.75; color: var(--pf-body) }
.pf-work__cta { color: var(--pf-ink) }
.pf-work__card:hover .pf-work__cta { color: var(--pf-muted) }
@media (max-width: 640px) { .pf-work__in { padding-top: 96px; padding-bottom: 96px } }
</style>
