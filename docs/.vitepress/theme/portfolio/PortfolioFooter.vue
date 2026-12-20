<script setup lang="ts">
defineProps<{ variant: 'home' | 'sub' }>()
</script>

<template>
  <footer class="pf-ftr" :class="`pf-ftr--${variant}`">
    <div class="pf-wrap pf-ftr__in">
      <div v-if="variant === 'sub'" class="pf-ftr__links">
        <a class="arr" href="/">← Back to home</a>
        <a class="arr" href="/docs/">Docs →</a>
      </div>
      <p class="pf-ftr__mark" aria-hidden="true">Minkyeong Kim</p>
      <div v-if="variant === 'home'" class="pf-label pf-ftr__bar">
        <span>© Minkyeong Kim</span>
        <span>Designed &amp; built by Minkyeong Kim</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* After polar.sh: a hairline, the name large on the left, small grey print below. */
.pf-ftr { border-top: 1px solid var(--pf-line) }
.pf-ftr__in { padding-top: 96px; padding-bottom: 36px; display: flex; flex-direction: column; gap: 72px }
.pf-ftr__mark {
  margin: 0;
  font-weight: 400;
  font-size: clamp(44px, 7.2vw, 112px);
  line-height: 1;
  letter-spacing: -0.04em;
  white-space: nowrap;
}
.pf-ftr__bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding-top: 20px; border-top: 1px solid var(--pf-line) }
.pf-ftr__links { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px; font-size: 16px }
.pf-ftr__links a { padding: 12px 0 }
</style>
