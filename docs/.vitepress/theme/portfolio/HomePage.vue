<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { normalizeHome, pickProjects } from './content'
import PawTrail from './PawTrail.vue'
import { data as projects } from './projects.data'
import AboutSection from './sections/AboutSection.vue'
import CareerSection from './sections/CareerSection.vue'
import HeroSection from './sections/HeroSection.vue'
import InterestsSection from './sections/InterestsSection.vue'
import ManifestoSection from './sections/ManifestoSection.vue'
import WorkSection from './sections/WorkSection.vue'

const { frontmatter } = useData()
// Both throw on bad frontmatter, which fails the build with a message naming the key.
const home = computed(() => normalizeHome(frontmatter.value))
const work = computed(() => pickProjects(projects, home.value.work.slugs))
</script>

<template>
  <HeroSection :hero="home.hero">
    <template #art><PawTrail /></template>
  </HeroSection>
  <ManifestoSection :manifesto="home.manifesto" />
  <AboutSection :about="home.about" />
  <InterestsSection :interests="home.interests" />
  <CareerSection :career="home.career" />
  <WorkSection :work="home.work" :projects="work" />
</template>
