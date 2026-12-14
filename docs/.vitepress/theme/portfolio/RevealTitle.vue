<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClientReady, useOnceInView } from './motion'
import { splitTitle } from './reveal'

const props = withDefaults(defineProps<{ text: string; tag?: 'h1' | 'h2' }>(), { tag: 'h2' })
const el = ref<HTMLElement | null>(null)
const ready = useClientReady()
const seen = useOnceInView(el)
const words = computed(() => splitTitle(props.text))
// Hidden only after the client takes over, so SSR / no-JS shows the title as is.
const hidden = computed(() => ready.value && !seen.value)
</script>

<template>
  <component :is="tag" ref="el" class="pf-rt" :class="{ 'is-hidden': hidden }" :aria-label="text">
    <!-- A real space between word masks keeps the DOM text "Server Engineer" for copy, find and indexing. -->
    <template v-for="(w, i) in words" :key="i"
      ><span class="pf-rt__w" aria-hidden="true"
        ><span v-for="(c, j) in w.chars" :key="j" class="pf-rt__c" :style="{ '--d': c.delay }">{{ c.ch }}</span></span
      >{{ i < words.length - 1 ? ' ' : '' }}</template
    >
  </component>
</template>

<style scoped>
/* Each word is a mask; its characters rise into it one by one. */
.pf-rt__w {
  display: inline-block;
  vertical-align: top;
  overflow: hidden;
  white-space: nowrap;
  padding-bottom: 0.08em;
}
.pf-rt__c {
  display: inline-block;
  transform: translateY(0);
  transition: transform 0.9s cubic-bezier(0.2, 0.7, 0.1, 1) var(--d);
}
.is-hidden .pf-rt__c { transform: translateY(112%); transition: none }
</style>
