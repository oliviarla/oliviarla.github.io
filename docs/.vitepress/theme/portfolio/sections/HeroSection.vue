<script setup lang="ts">
import type { HomeContent } from '../content'
import RevealTitle from '../RevealTitle.vue'

defineProps<{ hero: HomeContent['hero'] }>()
</script>

<template>
  <section id="top" class="pf-hero">
    <div class="pf-hero__art" aria-hidden="true"><slot name="art" /></div>
    <div class="pf-wrap pf-hero__in">
      <div class="pf-label pf-hero__top">
        <span>{{ hero.eyebrow }}</span>
        <span>{{ hero.kicker }}</span>
      </div>
      <div class="pf-hero__bottom">
        <div class="pf-hero__copy">
          <RevealTitle tag="h1" class="pf-hero__title" :text="hero.title" />
          <p class="pf-hero__lead">{{ hero.lead }}</p>
        </div>
        <div class="pf-hero__scroll">
          <span>Scroll</span>
          <span class="pf-hero__line" aria-hidden="true"><span class="pf-hero__drop"></span></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pf-hero { position: relative; height: 615px; background: var(--pf-stone); overflow: hidden }
/* Decoration layer behind the text; it clips so nothing in it can cause horizontal scroll. */
.pf-hero__art { position: absolute; inset: 0; pointer-events: none; overflow: hidden }
.pf-hero__in {
  position: relative;
  height: 100%;
  padding-top: 36px;
  padding-bottom: 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}
.pf-hero__in a { pointer-events: auto }
.pf-hero__top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px 24px }
.pf-hero__bottom { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 32px }
.pf-hero__copy { max-width: 600px }
.pf-hero__title {
  margin: 0;
  font-family: var(--pf-serif);
  font-weight: 400;
  font-style: italic;
  font-size: clamp(52px, 7.6vw, 112px);
  line-height: 1.02;
  letter-spacing: -0.02em;
}
.pf-hero__lead { margin: 20px 0 0; font-size: 15px; line-height: 1.75; color: var(--pf-body); max-width: 460px }
.pf-hero__scroll {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--pf-muted);
}
.pf-hero__line { display: block; width: 1px; height: 64px; background: rgba(56, 60, 35, 0.15); position: relative; overflow: hidden }
.pf-hero__drop { position: absolute; inset: 0; background: var(--pf-ink); animation: pf-drop 2.4s cubic-bezier(0.6, 0, 0.3, 1) infinite }
@keyframes pf-drop {
  0% { transform: scaleY(0); transform-origin: top }
  45% { transform: scaleY(1); transform-origin: top }
  55% { transform: scaleY(1); transform-origin: bottom }
  100% { transform: scaleY(0); transform-origin: bottom }
}
@media (prefers-reduced-motion: reduce) { .pf-hero__drop { animation: none } }
/* Phones: taller hero so the paw trail has room above the title (spec §9.1). */
@media (max-width: 640px) {
  .pf-hero { height: auto }
  .pf-hero__in { min-height: 680px }
}
</style>
