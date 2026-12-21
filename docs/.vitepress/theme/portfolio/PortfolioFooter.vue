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
      <div v-if="variant === 'home'" class="pf-label pf-ftr__bar">
        <span>© Minkyeong Kim</span>
        <span>Designed &amp; built by Minkyeong Kim</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* After polar.sh: a hairline over small grey print. The large name was dropped (user, 2026-12-21); the header already carries it. */
.pf-ftr { border-top: 1px solid var(--pf-line) }
.pf-ftr__in { padding-top: 28px; padding-bottom: 36px }
.pf-ftr__bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px }
.pf-ftr__links { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px; font-size: 16px }
.pf-ftr__links a { padding: 12px 0 }
</style>
