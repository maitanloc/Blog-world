<template>
  <div class="reaction-root" @mouseleave="closePicker">
    <!-- Main Reaction Button -->
    <button
      class="post-action-btn reaction-btn"
      :class="myReaction ? `reacted reacted-${myReaction}` : ''"
      @mouseenter="scheduleOpen"
      @mouseleave="cancelOpen"
      @click="handleMainClick"
    >
      <!-- Show current user reaction, or default heart icon -->
      <span v-if="myReaction" class="reaction-emoji-display">{{ REACTIONS.find(r => r.key === myReaction)?.emoji }}</span>
      <i v-else class="bi bi-heart"></i>
      <!-- Label: user's reaction name or "Thích" -->
      <span class="reaction-label text-xs" :style="myReaction ? { color: REACTIONS.find(r => r.key === myReaction)?.color } : {}">
        {{ myReaction ? REACTIONS.find(r => r.key === myReaction)?.label : 'Thích' }}
      </span>
    </button>

    <!-- Reaction summary: top emojis + count -->
    <span v-if="totalCount > 0" class="reaction-summary">
      <span v-for="r in topReactions" :key="r.key" class="reaction-summary-emoji">{{ r.emoji }}</span>
      <span class="reaction-count text-xs">{{ formatNumber(totalCount) }}</span>
    </span>

    <!-- Picker Popup -->
    <Transition name="picker-pop">
      <div v-if="pickerOpen" class="reaction-picker" @mouseenter="keepOpen" @mouseleave="closePicker">
        <button
          v-for="r in REACTIONS"
          :key="r.key"
          class="reaction-item"
          :class="{ selected: myReaction === r.key }"
          :title="r.label"
          @click.stop="pick(r.key)"
        >
          <span class="reaction-item-emoji">{{ r.emoji }}</span>
          <span class="reaction-item-label">{{ r.label }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePostStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import { formatNumber } from '../utils/formatters'

const props = defineProps({
  postId: { type: [String, Number], required: true }
})

const postStore = usePostStore()
const authStore = useAuthStore()

const REACTIONS = [
  { key: 'heart',  emoji: '❤️',  label: 'Thích',    color: '#e1306c' },
  { key: 'haha',   emoji: '😆',  label: 'Haha',     color: '#f59e0b' },
  { key: 'wow',    emoji: '😮',  label: 'Wow',      color: '#f59e0b' },
  { key: 'sad',    emoji: '😢',  label: 'Buồn',     color: '#0ea5e9' },
  { key: 'angry',  emoji: '😡',  label: 'Phẫn nộ', color: '#ef4444' },
  { key: 'care',   emoji: '👏',  label: 'Ủng hộ',  color: '#10b981' },
]

const pickerOpen  = ref(false)
let openTimer     = null
let closeTimer    = null

const myReaction = computed(() => postStore.getUserReaction(props.postId))
const reactionCounts = computed(() => postStore.getReactionCounts(props.postId))
const totalCount = computed(() => {
  const realCount = Object.values(reactionCounts.value).reduce((a, b) => a + b, 0)
  const post = postStore.allPosts.find(p => String(p.id) === String(props.postId))
  return realCount + (post?.baseLikes || 0)
})
const topReactions = computed(() => {
  return REACTIONS
    .filter(r => reactionCounts.value[r.key] > 0)
    .sort((a, b) => reactionCounts.value[b.key] - reactionCounts.value[a.key])
    .slice(0, 3)
})

const scheduleOpen = () => {
  clearTimeout(closeTimer)
  openTimer = setTimeout(() => { pickerOpen.value = true }, 400)
}
const cancelOpen = () => clearTimeout(openTimer)
const keepOpen = () => {
  clearTimeout(closeTimer)
  pickerOpen.value = true
}
const closePicker = () => {
  clearTimeout(openTimer)
  closeTimer = setTimeout(() => { pickerOpen.value = false }, 200)
}

const pick = (key) => {
  if (!authStore.isAuthenticated) return
  postStore.toggleReaction(props.postId, key)
  pickerOpen.value = false
}

// Click without hover — quick react/unreact heart
const handleMainClick = () => {
  if (!authStore.isAuthenticated) return
  if (pickerOpen.value) return  // let picker handle it
  const current = myReaction.value
  if (current) {
    // unreact
    postStore.toggleReaction(props.postId, current)
  } else {
    // quick heart
    postStore.toggleReaction(props.postId, 'heart')
  }
}
</script>

<style scoped>
.reaction-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

/* The main like/reaction button */
.reaction-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  transition: color .15s;
}
.reaction-label { font-weight: 600; }
.reaction-btn.reacted { color: #e1306c; }
.reaction-btn.reacted-haha,
.reaction-btn.reacted-wow  { color: #f59e0b; }
.reaction-btn.reacted-sad  { color: #0ea5e9; }
.reaction-btn.reacted-angry{ color: #ef4444; }
.reaction-btn.reacted-care { color: #10b981; }

.reaction-emoji-display { font-size: 1.1rem; line-height: 1; }

/* Reaction count summary */
.reaction-summary {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: default;
  user-select: none;
}
.reaction-summary-emoji { font-size: .9rem; line-height: 1; }
.reaction-count { color: var(--text-muted); min-width: 16px; }

/* Picker popup */
.reaction-picker {
  position: absolute;
  bottom: calc(100% + 8px);
  left: -8px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 40px;
  padding: 6px 10px;
  display: flex;
  gap: 4px;
  box-shadow: 0 8px 32px rgba(0,0,0,.18);
  z-index: 999;
  white-space: nowrap;
}

.reaction-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 50%;
  transition: transform .18s cubic-bezier(.34,1.56,.64,1), background .15s;
}
.reaction-item:hover { transform: scale(1.45) translateY(-6px); background: rgba(0,0,0,.05); }
.reaction-item.selected { background: rgba(64,93,230,.1); border-radius: 20px; }

.reaction-item-emoji { font-size: 1.65rem; line-height: 1; display: block; }
.reaction-item-label {
  font-size: .6rem;
  font-weight: 700;
  color: var(--text-muted);
  white-space: nowrap;
  opacity: 0;
  transition: opacity .15s;
  max-width: 48px;
  text-align: center;
  line-height: 1.2;
}
.reaction-item:hover .reaction-item-label { opacity: 1; }

/* Popup animation */
.picker-pop-enter-active { transition: opacity .18s ease, transform .2s cubic-bezier(.34,1.56,.64,1); }
.picker-pop-leave-active { transition: opacity .15s ease, transform .12s ease; }
.picker-pop-enter-from   { opacity: 0; transform: scale(.6) translateY(10px); }
.picker-pop-leave-to     { opacity: 0; transform: scale(.85) translateY(4px); }
</style>
