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
.pf-sh { display: flex; flex-direction: column; gap: 20px }
.pf-sh__label { margin: 0 }
.pf-sh__title { margin: 0; font-weight: 400; font-size: clamp(36px, 3.4vw, 52px); line-height: 1.1; letter-spacing: -0.03em }
.pf-sh__intro { margin: 0; font-size: 18px; line-height: 1.6; color: var(--pf-sub); max-width: 520px }
</style>
