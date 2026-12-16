<template>
  <header class="pf-hdr">
    <div class="pf-wrap pf-hdr__row">
      <span aria-hidden="true"></span>
      <a class="pf-hdr__logo" href="/" aria-label="Minkyeong Kim 홈">MINKYEONG KIM</a>
      <nav class="pf-hdr__nav" aria-label="사이트">
        <a class="u arr" href="/docs/">DOCS<svg aria-hidden="true" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1 5h14M10 1l4 4-4 4" /></svg></a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.pf-hdr {
  position: sticky;
  top: 0;
  z-index: 30;
  background: rgba(246, 244, 240, 0.9);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(26, 26, 26, 0.08);
}
.pf-hdr__row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px 24px;
  padding-top: 8px;
  padding-bottom: 8px;
}
.pf-hdr__logo {
  font-family: var(--pf-serif);
  font-size: 30px;
  font-weight: 400;
  letter-spacing: 0.34em;
  padding: 10px 0 10px 0.34em;
  line-height: 1;
  white-space: nowrap;
}
.pf-hdr__nav {
  display: flex;
  justify-content: flex-end;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.pf-hdr__nav a { padding: 15px 0; display: inline-flex; align-items: center; gap: 10px }
@media (max-width: 860px) {
  .pf-hdr__row { grid-template-columns: 1fr; justify-items: center }
  .pf-hdr__row > span { display: none }
  .pf-hdr__nav { justify-content: center }
  .pf-hdr__nav a { padding: 6px 0 10px }
}
/* "MINKYEONG KIM" is 13 letters: tighten it on phones so it fits 320px. */
@media (max-width: 640px) {
  .pf-hdr__logo { font-size: 24px; letter-spacing: 0.26em; padding-left: 0.26em }
}
</style>
