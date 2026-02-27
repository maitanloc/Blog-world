<template>
  <div class="gemini-assistant">
    <!-- Floating toggle button -->
    <Transition name="bounce">
      <button v-show="!geminiStore.isOpen" class="gemini-toggle-btn shadow-lg" @click="geminiStore.isOpen = true" title="Hỏi AI Trợ lý">
        <i class="bi bi-robot"></i>
        <div class="glow"></div>
      </button>
    </Transition>

    <!-- Chat window -->
    <Transition name="slide-up">
      <div v-if="geminiStore.isOpen" class="gemini-chat-window shadow-lg">
        <!-- Header -->
        <div class="gemini-header">
          <div class="d-flex align-items-center gap-2">
            <div class="gemini-avatar">
              <i class="bi bi-robot"></i>
            </div>
            <div>
              <h6 class="mb-0 fw-bold" style="color: #fff">BlogWorld AI</h6>
              <div class="text-xs" style="color: rgba(255,255,255,.8)">Powered by Gemini 2.0</div>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="header-btn" @click="geminiStore.clearHistory()" title="Xóa lịch sử">
              <i class="bi bi-trash3"></i>
            </button>
            <button class="header-btn" @click="geminiStore.isOpen = false" title="Đóng">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <!-- Chat history -->
        <div class="gemini-messages" ref="messagesEl">
          <div v-for="msg in geminiStore.messages" :key="msg.id" class="message-wrapper" :class="msg.role">
            <div v-if="msg.role === 'model'" class="message-avatar">
              <i class="bi bi-robot"></i>
            </div>
            <div class="message-bubble" v-html="formatMessage(msg.text)"></div>
          </div>
          <div v-if="geminiStore.isLoading" class="message-wrapper model">
            <div class="message-avatar"><i class="bi bi-robot"></i></div>
            <div class="message-bubble typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <!-- Input area -->
        <form class="gemini-input-area" @submit.prevent="submitMessage">
          <input
            ref="inputEl"
            v-model="inputText"
            type="text"
            class="gemini-input"
            placeholder="Hỏi bất cứ điều gì về nền tảng..."
            :disabled="geminiStore.isLoading"
          >
          <button type="submit" class="gemini-send-btn" :disabled="!inputText.trim() || geminiStore.isLoading">
            <i class="bi bi-send-fill"></i>
          </button>
        </form>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useGeminiStore } from '../stores/gemini'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

// Setup marked to handle newlines
marked.setOptions({ breaks: true, gfm: true })

const geminiStore = useGeminiStore()
const inputText = ref('')
const messagesEl = ref(null)
const inputEl = ref(null)

const formatMessage = (text) => {
  return DOMPurify.sanitize(marked.parse(text))
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesEl.value) {
      messagesEl.value.scrollTop = messagesEl.value.scrollHeight
    }
  })
}

// Focus input and scroll down when opened
watch(() => geminiStore.isOpen, (val) => {
  if (val) {
    scrollToBottom()
    nextTick(() => inputEl.value?.focus())
  }
})

// Auto scroll on new messages
watch(() => geminiStore.messages.length, scrollToBottom)
watch(() => geminiStore.isLoading, scrollToBottom)

const submitMessage = async () => {
  if (!inputText.value.trim() || geminiStore.isLoading) return
  const txt = inputText.value
  inputText.value = ''
  await geminiStore.askGemini(txt)
}
</script>

<style scoped>
.gemini-assistant {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
}

/* ── Toggle Button ── */
.gemini-toggle-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #405de6, #833ab4);
  color: white;
  border: none;
  font-size: 1.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: transform .2s cubic-bezier(.34,1.56,.64,1);
}
.gemini-toggle-btn:hover { transform: scale(1.1); }
.gemini-toggle-btn:active { transform: scale(.95); }

.glow {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: linear-gradient(135deg, #405de6, #833ab4);
  filter: blur(12px);
  opacity: .5;
  z-index: -1;
  animation: pulseGlow 2s infinite;
}
@keyframes pulseGlow {
  0%, 100% { opacity: .5; transform: scale(1); }
  50% { opacity: .8; transform: scale(1.1); }
}

/* ── Chat Window ── */
.gemini-chat-window {
  width: 360px;
  height: 500px;
  background: var(--bg-card);
  border-radius: 20px;
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: absolute;
  bottom: 0;
  right: 0;
  transform-origin: bottom right;
}

@media (max-width: 576px) {
  .gemini-assistant { bottom: 16px; right: 16px; }
  .gemini-chat-window {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: 0;
    border: none;
  }
}

.gemini-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #405de6, #833ab4);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.gemini-avatar {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,.2);
  color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.2rem;
}
.header-btn {
  background: none; border: none; color: #fff;
  opacity: .7; font-size: 1.1rem; padding: 4px; border-radius: 6px;
  cursor: pointer; transition: opacity .15s, background .15s;
}
.header-btn:hover { opacity: 1; background: rgba(255,255,255,.1); }

.gemini-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--bg);
}

.message-wrapper {
  display: flex;
  gap: 8px;
  max-width: 85%;
}
.message-wrapper.user {
  margin-left: auto;
  flex-direction: row-reverse;
}
.message-avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #405de6, #833ab4);
  color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: .9rem;
  flex-shrink: 0;
  margin-top: 4px;
}
.message-bubble {
  padding: 10px 14px;
  border-radius: 16px;
  font-size: .875rem;
  line-height: 1.5;
  color: var(--text-primary);
}
.message-wrapper.model .message-bubble {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-top-left-radius: 4px;
}
.message-wrapper.user .message-bubble {
  background: rgba(64,93,230,.1);
  color: var(--primary);
  border-top-right-radius: 4px;
}

/* Override marked.js p tag margin */
.message-bubble :deep(p) { margin-bottom: .5rem; }
.message-bubble :deep(p:last-child) { margin-bottom: 0; }
.message-bubble :deep(ul) { padding-left: 1.2rem; margin-bottom: .5rem; }
.message-bubble :deep(a) { color: var(--primary); text-decoration: none; font-weight: 600; }
.message-bubble :deep(code) { background: rgba(0,0,0,.05); padding: 2px 4px; border-radius: 4px; font-size: .8em; }

/* Typing indicator */
.typing-indicator { display: flex; gap: 4px; align-items: center; height: 38px; }
.typing-indicator span {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--text-muted);
  animation: bounceDot 1.4s infinite ease-in-out both;
}
.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounceDot { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

.gemini-input-area {
  padding: 12px 16px;
  background: var(--bg-card);
  border-top: 1px solid var(--border);
  display: flex;
  gap: 8px;
  align-items: center;
}
.gemini-input {
  flex: 1;
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 10px 16px;
  border-radius: 20px;
  font-size: .875rem;
  color: var(--text-primary);
  outline: none;
  transition: border-color .15s;
}
.gemini-input:focus { border-color: var(--primary); border-width: 1px; }

.gemini-send-btn {
  width: 40px; height: 40px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  border: none;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem;
  cursor: pointer;
  transition: transform .15s, opacity .15s;
}
.gemini-send-btn:hover { transform: scale(1.05); }
.gemini-send-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }

/* Animations */
.bounce-enter-active { animation: bounce-in .4s cubic-bezier(.34,1.56,.64,1); }
.bounce-leave-active { animation: bounce-in .2s reverse ease-in; }
@keyframes bounce-in { 0% { transform: scale(0); } 100% { transform: scale(1); } }

.slide-up-enter-active { transition: all .3s cubic-bezier(.34,1.56,.64,1); transform-origin: bottom right; }
.slide-up-leave-active { transition: all .2s ease-in; transform-origin: bottom right; }
.slide-up-enter-from, .slide-up-leave-to { opacity: 0; transform: scale(.8) translateY(20px); }
</style>
