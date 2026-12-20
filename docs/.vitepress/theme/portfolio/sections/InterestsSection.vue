<script setup lang="ts">
import type { HomeContent } from '../content'
import PointCloudTile from '../PointCloudTile.vue'
import SectionHead from './SectionHead.vue'

defineProps<{ interests: HomeContent['interests'] }>()
</script>

<template>
  <section id="interests" class="pf-int">
    <div class="pf-wrap pf-int__in">
      <div class="pf-int__head">
        <SectionHead :label="interests.label" :title="interests.title" />
        <p class="pf-int__intro">{{ interests.intro }}</p>
      </div>
      <div class="pf-int__grid">
        <article v-for="(it, i) in interests.items" :key="it.name" class="pf-int__tile">
          <div class="pf-int__art">
            <PointCloudTile :kind="it.shape" />
            <span class="pf-int__num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          </div>
          <div class="pf-int__text">
            <h3 class="pf-int__name">{{ it.name }}</h3>
            <p class="pf-int__desc">{{ it.desc }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pf-int { border-top: 1px solid var(--pf-line) }
.pf-int__in { padding-top: 140px; padding-bottom: 140px }
.pf-int__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px; margin-bottom: 64px }
.pf-int__intro { margin: 0; max-width: 400px; font-size: 16px; line-height: 1.7; color: var(--pf-sub) }
.pf-int__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 40px 16px }
.pf-int__tile { display: flex; flex-direction: column; gap: 20px }
.pf-int__art { position: relative; aspect-ratio: 3 / 4; background: var(--pf-panel); border: 1px solid var(--pf-line); border-radius: var(--pf-radius); overflow: hidden }
.pf-int__num { position: absolute; top: 16px; left: 18px; font-family: var(--pf-mono); font-size: 13px; color: var(--pf-muted) }
.pf-int__text { display: flex; flex-direction: column; gap: 8px }
.pf-int__name { margin: 0; font-size: 20px; font-weight: 400; letter-spacing: -0.01em; line-height: 1.35 }
.pf-int__desc { margin: 0; font-size: 15px; line-height: 1.65; color: var(--pf-sub) }
@media (max-width: 640px) { .pf-int__in { padding-top: 96px; padding-bottom: 96px } }
</style>
