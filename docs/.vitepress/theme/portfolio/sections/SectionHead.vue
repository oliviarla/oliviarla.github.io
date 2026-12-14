<script setup lang="ts">
import RevealTitle from '../RevealTitle.vue'

defineProps<{ label: string; title: string; intro?: string }>()
</script>

<template>
  <div class="pf-sh">
    <p class="pf-label pf-sh__label">{{ label }}</p>
    <RevealTitle class="pf-sh__title" :text="title" />
    <p v-if="intro" class="pf-sh__intro">{{ intro }}</p>
  </div>
</template>

<style scoped>
.pf-sh { display: flex; flex-direction: column; gap: 28px }
.pf-sh__label { margin: 0 }
.pf-sh__title {
  margin: 0;
  font-family: var(--pf-serif);
  font-weight: 400;
  font-size: clamp(44px, 5.2vw, 80px);
  line-height: 1.02;
  letter-spacing: -0.01em;
}
.pf-sh__intro { margin: 0; font-size: 15px; line-height: 1.8; color: var(--pf-body); max-width: 520px }
</style>
