<script setup lang="ts">
import { isDark, setAppearance } from '../appearance'

// The page is already in the right mode before Vue starts (head script), so the button reads the class
// only when clicked. Icon and label are both picked by CSS from html.dark: no flash, no hydration mismatch.
function toggle() { setAppearance(!isDark()) }
</script>

<template>
  <button class="mk-toggle" type="button" @click="toggle">
    <!-- Shows the mode a click switches to (user-approved spec, 2026-12-21): a sun in dark, a moon in light. -->
    <svg class="mk-toggle__sun" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
    <svg class="mk-toggle__moon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
      <path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z" />
    </svg>
    <span class="mk-toggle__to-light">라이트 모드로 전환</span>
    <span class="mk-toggle__to-dark">다크 모드로 전환</span>
  </button>
</template>

<style scoped>
/* Next to the white "Docs →" pill: the same round family, smaller and quieter (34px against its 40px). */
.mk-toggle {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--pf-line-strong);
  border-radius: 50%;
  background: transparent;
  color: var(--pf-ink);
  cursor: pointer;
  transition: background-color 0.2s var(--pf-ease), border-color 0.2s var(--pf-ease);
}
.mk-toggle:hover { background: var(--pf-raise); border-color: var(--pf-raise) }
.mk-toggle:focus-visible { outline: 2px solid var(--pf-ink); outline-offset: 2px }
.mk-toggle svg { display: block }
/* Labels are visually hidden; display:none on the inactive one also drops it from the accessibility tree. */
.mk-toggle__to-light, .mk-toggle__to-dark { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap }
</style>

<!-- Unscoped on purpose: in a scoped block, ":global(html.dark) .x" compiles to plain "html.dark" and hid the page. -->
<style>
html:not(.dark) .mk-toggle__sun, html:not(.dark) .mk-toggle__to-light { display: none }
html.dark .mk-toggle__moon, html.dark .mk-toggle__to-dark { display: none }
</style>
