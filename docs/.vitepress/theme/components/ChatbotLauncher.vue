<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <div class="rag-chat">
    <Transition name="chat-panel">
      <section v-if="isOpen" id="rag-chat-panel" class="rag-chat__panel" aria-live="polite">
        <span class="rag-chat__eyebrow">FOOTPRINT AI</span>
        <h2>기록에게 질문하기</h2>
        <p>문서 기반 RAG 검색을 연결할 자리입니다. 콘텐츠 마이그레이션이 끝난 뒤 대화형 검색으로 확장할 수 있어요.</p>
        <div class="rag-chat__input" aria-disabled="true">
          <span>예: JVM의 메모리 구조를 설명해줘</span>
          <span aria-hidden="true">→</span>
        </div>
        <span class="rag-chat__status"><i></i> 준비 중</span>
      </section>
    </Transition>

    <button
      class="rag-chat__button"
      type="button"
      :aria-expanded="isOpen"
      aria-controls="rag-chat-panel"
      :aria-label="isOpen ? '챗봇 안내 닫기' : '챗봇 안내 열기'"
      @click="isOpen = !isOpen"
    >
      <svg v-if="!isOpen" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5.75A2.75 2.75 0 0 1 7.75 3h8.5A2.75 2.75 0 0 1 19 5.75v6.5A2.75 2.75 0 0 1 16.25 15H11l-4.5 3v-3.3A2.75 2.75 0 0 1 5 12.25v-6.5Z" />
        <circle cx="9" cy="9" r="1" />
        <circle cx="12" cy="9" r="1" />
        <circle cx="15" cy="9" r="1" />
      </svg>
      <span v-else aria-hidden="true">×</span>
    </button>
  </div>
</template>
