<script setup lang="ts">
defineProps<{ variant: 'home' | 'sub' }>()
</script>

<template>
  <footer class="pf-ftr" :class="`pf-ftr--${variant}`">
    <div class="pf-wrap pf-ftr__in">
      <div v-if="variant === 'sub'" class="pf-ftr__links">
        <a class="u" href="/">← Back to home</a>
        <a class="u" href="/docs/">Docs →</a>
      </div>
      <p class="pf-ftr__mark" aria-hidden="true">MINKYEONG KIM</p>
      <div v-if="variant === 'home'" class="pf-ftr__bar">
        <span>© Minkyeong Kim</span>
        <span>Designed &amp; built by Minkyeong Kim</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.pf-ftr--home { background: var(--pf-stone) }
.pf-ftr--sub { background: var(--pf-bg); border-top: 1px solid var(--pf-line) }
.pf-ftr__in { padding-top: 96px; padding-bottom: 36px; display: flex; flex-direction: column; gap: 72px }
.pf-ftr__mark {
  margin: 0;
  font-family: var(--pf-serif);
  font-weight: 400;
  color: var(--pf-accent);
  font-size: clamp(30px, 9.6vw, 140px); /* sized so the 13-letter name fits 360–1920px */
  line-height: 0.9;
  letter-spacing: 0.04em;
  text-align: center;
  white-space: nowrap;
}
.pf-ftr__bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--pf-line);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--pf-muted);
}
.pf-ftr__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.pf-ftr__links a { padding: 15px 0 }
</style>
