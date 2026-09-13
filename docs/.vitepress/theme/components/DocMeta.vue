<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { page, frontmatter } = useData()

const categoryLabels: Record<string, string> = {
  'computer-science': 'Computer Science',
  language: 'Language',
  backend: 'Backend',
  infra: 'Infra',
  'system-design': 'System Design'
}

const category = computed(() => {
  if (frontmatter.value.category) return String(frontmatter.value.category)
  const service = page.value.relativePath.split('/')[0]
  return categoryLabels[service] || ''
})

const date = computed(() => {
  const value = frontmatter.value.updated || frontmatter.value.date || page.value.lastUpdated
  if (!value) return ''

  const parsed = typeof value === 'number' ? new Date(value) : new Date(String(value))
  if (Number.isNaN(parsed.getTime())) return String(value)
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' }).format(parsed)
})

const tags = computed(() => {
  const value = frontmatter.value.tags
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return value.split(',').map((tag) => tag.trim()).filter(Boolean)
  return []
})

const visible = computed(() => Boolean(category.value || date.value || tags.value.length))
</script>

<template>
  <aside v-if="visible" class="doc-meta" aria-label="문서 정보">
    <span v-if="category" class="doc-meta__category">{{ category }}</span>
    <span v-if="date" class="doc-meta__item">
      <span aria-hidden="true">↻</span>
      {{ date }}
    </span>
    <span v-for="tag in tags" :key="tag" class="doc-meta__tag">#{{ tag }}</span>
  </aside>
</template>
