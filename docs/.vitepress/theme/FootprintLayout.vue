<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import ChatbotLauncher from './components/ChatbotLauncher.vue'
import DocMeta from './components/DocMeta.vue'
import SidebarFoldButton from './components/SidebarFoldButton.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #doc-before>
      <DocMeta />
    </template>
  </Layout>
  <SidebarFoldButton />
  <ChatbotLauncher />
</template>
