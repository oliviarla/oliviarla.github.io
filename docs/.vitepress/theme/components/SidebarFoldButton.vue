<script setup lang="ts">
import { useRoute } from 'vitepress'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const storageKey = 'footprint:sidebar-folded'
const route = useRoute()
const hasSidebar = ref(false)
const isFolded = ref(false)

function applyState() {
  if (typeof document === 'undefined') return

  document.documentElement.classList.toggle(
    'sidebar-folded',
    hasSidebar.value && isFolded.value
  )
}

function updateSidebarAvailability() {
  hasSidebar.value = Boolean(document.querySelector('.VPContent.has-sidebar'))
  applyState()
}

function readStoredState() {
  try {
    return window.localStorage.getItem(storageKey) === 'true'
  } catch {
    return false
  }
}

function storeState(value: boolean) {
  try {
    window.localStorage.setItem(storageKey, String(value))
  } catch {
    // The button still works when browser storage is unavailable.
  }
}

function toggleSidebar() {
  isFolded.value = !isFolded.value
}

onMounted(() => {
  updateSidebarAvailability()
  isFolded.value = readStoredState()
  applyState()
})

watch(isFolded, (value) => {
  if (typeof window === 'undefined') return

  storeState(value)
  applyState()
})

watch(
  () => route.path,
  async () => {
    await nextTick()
    updateSidebarAvailability()
  }
)

onBeforeUnmount(() => {
  document.documentElement.classList.remove('sidebar-folded')
})
</script>

<template>
  <button
    v-if="hasSidebar"
    class="sidebar-fold-button"
    type="button"
    aria-controls="VPSidebarNav"
    :aria-expanded="!isFolded"
    :aria-label="isFolded ? '사이드바 펼치기' : '사이드바 접기'"
    :title="isFolded ? '사이드바 펼치기' : '사이드바 접기'"
    @click="toggleSidebar"
  >
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M15 5v14M11 8l-4 4 4 4" />
    </svg>
  </button>
</template>
