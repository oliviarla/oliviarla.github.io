// Client-only motion helpers. Every helper is inert during SSR, so pages render fully without JS.
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { isTitleInView } from './reveal'

const REDUCE = '(prefers-reduced-motion: reduce)'
const prefersReduced = () => typeof matchMedia === 'function' && matchMedia(REDUCE).matches

/** false in SSR and before mount; true once the component is mounted on the client. */
export function useClientReady(): Ref<boolean> {
  const ready = ref(false)
  onMounted(() => { ready.value = true })
  return ready
}

/** Live value of prefers-reduced-motion (false in SSR). */
export function usePrefersReducedMotion(): Ref<boolean> {
  const reduced = ref(false)
  let mq: MediaQueryList | null = null
  const update = () => { reduced.value = !!mq?.matches }
  onMounted(() => { mq = matchMedia(REDUCE); update(); mq.addEventListener('change', update) })
  onBeforeUnmount(() => mq?.removeEventListener('change', update))
  return reduced
}

/**
 * true once the element enters the view (isTitleInView), or immediately under reduced motion.
 * The first check waits two frames so the hidden state is painted before it is lifted,
 * which lets the transition play for titles already on screen at load.
 */
export function useOnceInView(el: Ref<HTMLElement | null>): Ref<boolean> {
  const seen = ref(false)
  let raf = 0
  const check = () => {
    raf = 0
    const r = el.value?.getBoundingClientRect()
    if (r && isTitleInView(r.top, r.bottom, window.innerHeight)) { seen.value = true; stop() }
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(check) }
  const stop = () => {
    removeEventListener('scroll', schedule)
    removeEventListener('resize', schedule)
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }
  onMounted(() => {
    if (prefersReduced()) { seen.value = true; return }
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(check) })
  })
  onBeforeUnmount(stop)
  return seen
}

/** Runs tick every frame, but only while el intersects the viewport and the tab is visible. */
export function useVisibleRaf(el: Ref<HTMLElement | null>, tick: (now: number) => void): void {
  let onScreen = false
  let raf = 0
  let io: IntersectionObserver | null = null
  const loop = (now: number) => { tick(now); raf = requestAnimationFrame(loop) }
  const sync = () => {
    const run = onScreen && document.visibilityState === 'visible'
    if (run && !raf) raf = requestAnimationFrame(loop)
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  onMounted(() => {
    if (!el.value) return
    io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync() })
    io.observe(el.value)
    document.addEventListener('visibilitychange', sync)
  })
  onBeforeUnmount(() => {
    io?.disconnect()
    document.removeEventListener('visibilitychange', sync)
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  })
}
