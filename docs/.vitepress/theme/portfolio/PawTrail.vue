<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { usePrefersReducedMotion } from './motion'
import { PAW_DEFAULTS, STILL_OPACITY, pawLayout, pawSvg, stampFrames, type PawPrint } from './pawTrail'

// Empty in SSR (decoration only); the client lays the trail out for the hero's actual size.
const root = ref<HTMLElement | null>(null)
const prints = shallowRef<PawPrint[]>([])
const reduced = usePrefersReducedMotion()

let period = 0
let anims: Animation[] = []
let lastW = -1, lastH = -1
let onScreen = true
let ro: ResizeObserver | null = null
let io: IntersectionObserver | null = null

function cancel() { anims.forEach((a) => a.cancel()); anims = [] }

function sync() {
  const run = onScreen && document.visibilityState === 'visible'
  anims.forEach((a) => (run ? a.play() : a.pause()))
}

function animate() {
  cancel()
  const svgs = Array.from(root.value?.querySelectorAll<SVGSVGElement>('.pf-paw svg') ?? [])
  if (reduced.value) {
    svgs.forEach((s) => { s.style.opacity = String(STILL_OPACITY) }) // whole trail, standing still
    return
  }
  const frames = stampFrames(period, PAW_DEFAULTS.step).map((f) => ({ offset: f.offset, opacity: f.opacity, transform: `scale(${f.scale})` }))
  svgs.forEach((s, i) => {
    s.style.opacity = ''
    anims.push(s.animate(frames, { duration: period * 1000, delay: prints.value[i].delay * 1000, iterations: Infinity, easing: 'linear', fill: 'backwards' }))
  })
  sync()
}

async function build() {
  const el = root.value
  if (!el) return
  const w = el.clientWidth, h = el.clientHeight
  if (w === lastW && h === lastH) return
  lastW = w; lastH = h
  cancel()
  const layout = pawLayout(w, h)
  period = layout.period
  prints.value = layout.prints
  await nextTick()
  animate()
}

onMounted(() => {
  if (!root.value) return
  ro = new ResizeObserver(() => { build() })
  ro.observe(root.value)
  io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync() })
  io.observe(root.value)
  document.addEventListener('visibilitychange', sync)
})
watch(reduced, () => { if (prints.value.length) animate() })
onBeforeUnmount(() => {
  cancel()
  ro?.disconnect()
  io?.disconnect()
  document.removeEventListener('visibilitychange', sync)
})
</script>

<template>
  <div ref="root" class="pf-paws" aria-hidden="true">
    <span
      v-for="(p, i) in prints"
      :key="i"
      class="pf-paw"
      :style="{ left: `${p.x}px`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px`, transform: `translate(-50%, -50%) rotate(${p.rot}deg)` }"
    ><svg viewBox="0 0 100 100" v-html="pawSvg(i, p)"></svg></span>
  </div>
</template>

<style scoped>
.pf-paws { position: absolute; inset: 0; pointer-events: none }
.pf-paw { position: absolute; color: var(--pf-ink) } /* the same ink as the hero title */
/* overflow: the ink's ragged edge reaches a little past the 100×100 box */
.pf-paw svg { display: block; width: 100%; height: 100%; opacity: 0; overflow: visible }
</style>
