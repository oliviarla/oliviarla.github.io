<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import HomePage from './HomePage.vue'
import PortfolioFooter from './PortfolioFooter.vue'
import PortfolioHeader from './PortfolioHeader.vue'
import ProjectPage from './ProjectPage.vue'
import ProjectsPage from './ProjectsPage.vue'
import './portfolio.css'

type PortfolioPage = 'home' | 'projects' | 'project'

const { frontmatter } = useData()
const page = computed(() => frontmatter.value.page as PortfolioPage)
const footer = computed(() => (page.value === 'home' ? 'home' : 'sub'))
</script>

<template>
  <div class="pf">
    <div class="pf-guides" aria-hidden="true"></div>
    <PortfolioHeader />
    <main>
      <HomePage v-if="page === 'home'" />
      <ProjectsPage v-else-if="page === 'projects'" />
      <ProjectPage v-else-if="page === 'project'" />
    </main>
    <PortfolioFooter :variant="footer" />
  </div>
</template>
