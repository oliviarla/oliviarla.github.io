<template>
  <!-- Sub-pages only. The home page ends with its projects: the large name (2026-12-21) and then the small
       copyright line (2026-12-22) were dropped by the user; the header already carries the name. -->
  <footer class="pf-ftr">
    <div class="pf-wrap pf-ftr__in">
      <div class="pf-ftr__links">
        <a class="arr" href="/">← Back to home</a>
        <a class="arr" href="/docs/">Docs →</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* After polar.sh: a hairline over two plain links. */
.pf-ftr { border-top: 1px solid var(--pf-line) }
.pf-ftr__in { padding-top: 28px; padding-bottom: 36px }
.pf-ftr__links { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px; font-size: 16px }
.pf-ftr__links a { padding: 12px 0 }
</style>
