<script setup lang="ts">
import type { HomeContent } from '../content'
import ScrollRevealText from '../ScrollRevealText.vue'

defineProps<{ manifesto: HomeContent['manifesto'] }>()
</script>

<template>
  <section class="pf-mf" aria-labelledby="pf-mf-label">
    <div class="pf-wrap pf-mf__in">
      <p id="pf-mf-label" class="pf-label pf-mf__label">{{ manifesto.label }}</p>
      <ScrollRevealText class="pf-mf__text" :text="manifesto.text" />
    </div>
  </section>
</template>

<style scoped>
.pf-mf__in { padding-top: 180px; padding-bottom: 200px; display: flex; flex-wrap: wrap; gap: 32px 40px }
.pf-mf__label { margin: 0; flex: 0 0 200px; padding-top: 14px }
/* White on black; the scroll reveal fades unread words, which reads as polar.sh's grey second tone. */
.pf-mf__text {
  margin: 0;
  flex: 1 1 640px;
  min-width: 0;
  max-width: 1080px;
  font-family: var(--pf-kr);
  font-weight: 400;
  font-size: clamp(28px, 3.3vw, 48px);
  line-height: 1.55;
  letter-spacing: -0.02em;
}
@media (max-width: 640px) { .pf-mf__in { padding-top: 120px; padding-bottom: 140px } }
</style>
