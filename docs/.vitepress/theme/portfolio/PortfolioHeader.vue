<script setup lang="ts">
import ThemeToggle from '../components/ThemeToggle.vue'
</script>

<template>
  <header class="pf-hdr">
    <div class="pf-wrap pf-hdr__row">
      <a class="pf-hdr__logo" href="/" aria-label="Minkyeong Kim 홈">Minkyeong Kim</a>
      <nav class="pf-hdr__nav" aria-label="사이트">
        <ThemeToggle />
        <a class="pf-pill arr" href="/docs/">Docs<svg aria-hidden="true" width="14" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 5h14M10 1l4 4-4 4" /></svg></a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* After polar.sh: name on the left, the mode toggle and one pill on the right, a hairline under a blurred bar
   in the page colour (black in dark, white in light). */
.pf-hdr {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in srgb, var(--pf-bg) 80%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--pf-line);
}
.pf-hdr__row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px }
.pf-hdr__logo { padding: 10px 0; font-size: 18px; font-weight: 500; letter-spacing: -0.01em; line-height: 1; white-space: nowrap }
.pf-hdr__logo:hover { color: var(--pf-ink) }
.pf-hdr__nav { display: flex; align-items: center; gap: 10px }
</style>
