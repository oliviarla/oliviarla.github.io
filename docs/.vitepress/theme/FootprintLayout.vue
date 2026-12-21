<script setup lang="ts">
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import ChatbotLauncher from './components/ChatbotLauncher.vue'
import DocMeta from './components/DocMeta.vue'
import SidebarFoldButton from './components/SidebarFoldButton.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import PortfolioLayout from './portfolio/PortfolioLayout.vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
</script>

<template>
  <PortfolioLayout v-if="frontmatter.layout === 'portfolio'" />
  <template v-else>
    <Layout>
      <template #nav-bar-content-after>
        <div class="mk-nav-end">
          <ThemeToggle />
          <a class="mk-pill" href="/">Minkyeong Kim<svg aria-hidden="true" width="14" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 5h14M10 1l4 4-4 4" /></svg></a>
        </div>
      </template>
      <template #doc-before>
        <DocMeta />
      </template>
    </Layout>
    <SidebarFoldButton />
    <ChatbotLauncher />
  </template>
</template>
