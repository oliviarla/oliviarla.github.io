<script setup lang="ts">
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ChatbotLauncher from './components/ChatbotLauncher.vue'
import DocMeta from './components/DocMeta.vue'
import SidebarFoldButton from './components/SidebarFoldButton.vue'
import PortfolioLayout from './portfolio/PortfolioLayout.vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
</script>

<template>
  <PortfolioLayout v-if="frontmatter.layout === 'portfolio'" />
  <template v-else>
    <Layout>
      <template #doc-before>
        <DocMeta />
      </template>
    </Layout>
    <SidebarFoldButton />
    <ChatbotLauncher />
  </template>
</template>
