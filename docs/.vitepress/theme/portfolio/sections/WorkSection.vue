<script setup lang="ts">
import { cardNumber, type HomeContent, type ProjectMeta } from '../content'
import SectionHead from './SectionHead.vue'

defineProps<{ work: HomeContent['work']; projects: ProjectMeta[] }>()
</script>

<template>
  <section id="work" class="pf-work">
    <div class="pf-wrap pf-work__in">
      <div class="pf-work__head">
        <SectionHead :label="work.label" :title="work.title" />
        <a class="u pf-more pf-work__all" href="/projects/">View all projects →</a>
      </div>
      <div class="pf-work__grid">
        <a v-for="(p, i) in projects" :key="p.slug" class="pf-work__card" :href="p.href">
          <span class="pf-work__img">
            <template v-if="p.cover">
              <img :class="['pf-work__cover', { 'pf-cover-dark': p.coverLight }]" :src="p.cover" alt="" loading="lazy" />
              <img v-if="p.coverLight" class="pf-work__cover pf-cover-light" :src="p.coverLight" alt="" loading="lazy" />
            </template>
            <img v-else-if="p.screenshot" class="pf-work__shot" :src="p.screenshot.src" alt="" loading="lazy" />
            <span v-else class="pf-work__num" aria-hidden="true">{{ cardNumber(i + 1) }}</span>
          </span>
          <span class="pf-work__body">
            <span class="pf-label pf-work__meta"><span>{{ p.category }}</span><span>{{ p.period }}</span></span>
            <span class="pf-work__title">{{ p.title }}</span>
            <span class="pf-work__summary">{{ p.summary }}</span>
            <span class="pf-more pf-work__cta">{{ p.external ? 'Visit site →' : 'Read case study →' }}</span>
          </span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pf-work { border-top: 1px solid var(--pf-line) }
.pf-work__in { padding-top: 140px; padding-bottom: 140px }
.pf-work__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px; margin-bottom: 64px }
.pf-work__all { padding: 12px 0 }
.pf-work__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px }
/* polar.sh's card: a near-black panel with a hairline frame; the picture on top, text below. */
.pf-work__card {
  display: flex;
  flex-direction: column;
  background: var(--pf-panel);
  border: 1px solid var(--pf-line);
  border-radius: 12px;
  overflow: hidden;
  transition: background-color 0.3s var(--pf-ease), border-color 0.3s var(--pf-ease);
}
.pf-work__card:hover { color: var(--pf-ink); background: var(--pf-raise); border-color: var(--pf-line-strong) }
.pf-work__img { position: relative; aspect-ratio: 4 / 3; display: flex; align-items: center; justify-content: center; overflow: hidden; border-bottom: 1px solid var(--pf-line) }
.pf-work__cover { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover } /* out of flow: the box keeps its 4:3 */
/* A product screen sits inset like a window and runs off the right and bottom edges (after polar.sh). */
.pf-work__shot { position: absolute; left: 9%; top: 12%; width: 150%; max-width: none; height: auto; border-radius: 8px 0 0 0; box-shadow: var(--pf-shot-shadow), 0 0 0 1px var(--pf-line-strong) }
.pf-work__num { font-family: var(--pf-mono); font-size: 96px; letter-spacing: -0.06em; color: var(--pf-line-strong) }
.pf-work__body { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 24px 24px 28px }
.pf-work__meta { display: flex; justify-content: space-between; gap: 16px }
.pf-work__title { margin-top: 4px; font-size: 20px; line-height: 1.35; letter-spacing: -0.01em }
.pf-work__summary { font-size: 15px; line-height: 1.65; color: var(--pf-sub) }
.pf-work__cta { margin-top: auto; padding-top: 12px }
@media (max-width: 640px) { .pf-work__in { padding-top: 96px; padding-bottom: 96px } }
</style>
