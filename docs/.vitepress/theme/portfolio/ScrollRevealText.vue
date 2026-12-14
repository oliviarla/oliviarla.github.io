<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useClientReady, usePrefersReducedMotion, useVisibleRaf } from './motion'
import { charOpacities, statementProgress } from './reveal'

const props = defineProps<{ text: string }>()
const el = ref<HTMLElement | null>(null)
const ready = useClientReady()
const reduced = usePrefersReducedMotion()
const p = ref(0)

watch(reduced, (r) => { if (r) p.value = 1 }, { immediate: true })
useVisibleRaf(el, () => {
  if (reduced.value || !el.value) return
  const r = el.value.getBoundingClientRect()
  const next = statementProgress(r.top, r.height, window.innerHeight)
  if (Math.abs(next - p.value) > 0.004 || (next === 1 && p.value !== 1)) p.value = next
})

const words = computed(() => charOpacities(props.text, p.value))
// Opacities apply only after the client takes over; SSR / no-JS shows the full sentence.
const style = (o: number) => (ready.value && !reduced.value ? { opacity: o.toFixed(3) } : undefined)
</script>

<template>
  <p ref="el" class="pf-srt">
    <span class="sr">{{ text }}</span>
    <span aria-hidden="true"
      ><template v-for="(w, i) in words" :key="i"
        ><span class="pf-srt__w"
          ><span v-for="(c, j) in w" :key="j" class="pf-srt__c" :style="style(c.o)">{{ c.ch }}</span></span
        >{{ i < words.length - 1 ? ' ' : '' }}</template
      ></span>
  </p>
</template>

<style scoped>
.pf-srt__w { display: inline-block; white-space: nowrap }
.pf-srt__c { transition: opacity 0.25s linear }
</style>
