<template>
  <div class="comment-item" :style="depth > 0 ? 'padding-left: 2.5rem; margin-top: 0.5rem;' : ''">
    <div class="d-flex gap-3">
      <RouterLink :to="`/user/${comment.authorId || comment.userId}`" class="flex-shrink-0">
        <img
          :src="comment.authorAvatar || defaultAvatar(comment.authorName)"
          class="avatar avatar-sm avatar-ring mt-1"
          :alt="comment.authorName"
        >
      </RouterLink>
      <div class="flex-grow-1">
        <!-- Bubble -->
        <div class="comment-bubble">
          <div class="d-flex align-items-baseline gap-2 mb-1">
            <RouterLink
              :to="`/user/${comment.authorId || comment.userId}`"
              class="fw-semibold text-xs text-decoration-none"
              style="color: var(--text-primary)"
            >{{ comment.authorName }}</RouterLink>
            <span class="text-xs" style="color: var(--text-muted)">{{ timeAgo(comment.createdAt) }}</span>
          </div>
          <p class="mb-0 text-sm" style="color: var(--text-secondary); white-space: pre-wrap;">{{ comment.content }}</p>
        </div>

        <!-- Reaction bar -->
        <div class="d-flex align-items-center gap-2 mt-1 ms-1 flex-wrap">
          <!-- Reaction pills -->
          <button
            v-for="r in reactionList" :key="r.emoji"
            class="reaction-pill"
            :class="{ active: myReaction === r.emoji }"
            @click="$emit('react', { commentId: comment.id, emoji: r.emoji })"
            :title="r.count + ' người'"
          >{{ r.emoji }} <span>{{ r.count }}</span></button>

          <!-- Add emoji picker -->
          <div v-if="authStore.isAuthenticated" class="position-relative">
            <button class="reaction-add-btn" @click="showPicker = !showPicker" title="Thêm cảm xúc">
              <i class="bi bi-emoji-smile"></i>
            </button>
            <div v-if="showPicker" class="emoji-picker shadow" @click.stop>
              <button v-for="e in EMOJIS" :key="e" class="emoji-btn" @click="pick(e)">{{ e }}</button>
            </div>
          </div>

          <!-- Reply button -->
          <button v-if="authStore.isAuthenticated" class="comment-action-btn" @click="$emit('reply', comment)">
            <i class="bi bi-reply me-1"></i>Trả lời
          </button>

          <!-- Totals -->
          <span v-if="totalReactions > 0" class="text-xs ms-auto" style="color: var(--text-muted)">
            {{ totalReactions }} cảm xúc
          </span>
        </div>
      </div>
    </div>

    <!-- Replies toggle -->
    <div v-if="replies.length > 0" class="ms-5 mt-2">
      <button class="comment-action-btn mb-2" @click="open = !open">
        <i class="bi me-1" :class="open ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
        {{ open ? 'Ẩn' : 'Xem' }} {{ replies.length }} trả lời
      </button>
      <div v-if="open" class="d-flex flex-column gap-2">
        <!-- Recursive: replies do not have further replies rendered here for simplicity -->
        <div v-for="r in replies" :key="r.id" class="d-flex gap-2" style="padding-left: 0">
          <RouterLink :to="`/user/${r.authorId || r.userId}`" class="flex-shrink-0">
            <img :src="r.authorAvatar || defaultAvatar(r.authorName)" class="avatar avatar-xs avatar-ring mt-1">
          </RouterLink>
          <div class="flex-grow-1">
            <div class="comment-bubble">
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <span class="fw-semibold text-xs" style="color: var(--text-primary)">{{ r.authorName }}</span>
                <span class="text-xs" style="color: var(--text-muted)">{{ timeAgo(r.createdAt) }}</span>
              </div>
              <p class="mb-0 text-xs" style="color: var(--text-secondary); white-space: pre-wrap;">{{ r.content }}</p>
            </div>
            <!-- Emoji reactions on reply -->
            <div class="d-flex align-items-center gap-1 mt-1 ms-1 flex-wrap">
              <button
                v-for="rx in getReactionList(r)"
                :key="rx.emoji"
                class="reaction-pill"
                :class="{ active: getUserReaction(r) === rx.emoji }"
                @click="$emit('react', { commentId: r.id, emoji: rx.emoji })"
              >{{ rx.emoji }} <span>{{ rx.count }}</span></button>

              <div v-if="authStore.isAuthenticated" class="position-relative">
                <button class="reaction-add-btn" @click="replyPickerOpen = r.id" title="Thêm cảm xúc">
                  <i class="bi bi-emoji-smile"></i>
                </button>
                <div v-if="replyPickerOpen === r.id" class="emoji-picker shadow">
                  <button v-for="e in EMOJIS" :key="e" class="emoji-btn" @click="$emit('react', { commentId: r.id, emoji: e }); replyPickerOpen = null">{{ e }}</button>
                </div>
              </div>
              <button v-if="authStore.isAuthenticated" class="comment-action-btn" @click="$emit('reply', r)">
                <i class="bi bi-reply me-1"></i>Trả lời
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const props = defineProps({
  comment:  { type: Object,         required: true },
  replies:  { type: Array,          default: () => [] },
  postId:   { type: [String, Number], required: true },
  depth:    { type: Number,         default: 0 },
})
defineEmits(['react', 'reply'])

const EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '😡']

const authStore   = useAuthStore()
const showPicker  = ref(false)
const open        = ref(true)
const replyPickerOpen = ref(null)

const getReactionList = (c) =>
  Object.entries(c.reactions || {})
    .map(([emoji, users]) => ({ emoji, count: users.length }))
    .filter(r => r.count > 0)
    .sort((a, b) => b.count - a.count)

const getUserReaction = (c) => {
  if (!authStore.user || !c.reactions) return null
  const uid = String(authStore.user.id)
  for (const [emoji, users] of Object.entries(c.reactions)) {
    if (users.includes(uid)) return emoji
  }
  return null
}

const reactionList = computed(() => getReactionList(props.comment))
const myReaction   = computed(() => getUserReaction(props.comment))
const totalReactions = computed(() => reactionList.value.reduce((s, r) => s + r.count, 0))

const pick = (emoji) => {
  showPicker.value = false
  emit('react', { commentId: props.comment.id, emoji })
}

const defaultAvatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=aaa&color=fff`

const timeAgo = (dt) => {
  if (!dt) return ''
  const s = (Date.now() - new Date(dt)) / 1000
  if (s < 60)    return 'Vừa xong'
  if (s < 3600)  return `${Math.floor(s/60)} phút trước`
  if (s < 86400) return `${Math.floor(s/3600)} giờ trước`
  return new Date(dt).toLocaleDateString('vi-VN')
}
</script>

<style scoped>
.comment-bubble {
  background: var(--bg);
  border-radius: 14px;
  padding: 8px 12px;
  display: inline-block;
  max-width: 100%;
}

.reaction-pill {
  display: inline-flex; align-items: center; gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  border: 1.5px solid var(--border);
  background: var(--bg-card);
  font-size: 0.78rem;
  cursor: pointer;
  transition: all .12s;
  color: var(--text-secondary);
}
.reaction-pill:hover  { border-color: var(--primary); background: rgba(64,93,230,.07); }
.reaction-pill.active { border-color: var(--primary); background: rgba(64,93,230,.13); color: var(--primary); font-weight: 700; }
.reaction-pill span   { font-size: 0.72rem; font-weight: 700; }

.reaction-add-btn {
  width: 24px; height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--border);
  background: var(--bg-card);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; cursor: pointer; color: var(--text-muted);
  transition: all .12s;
}
.reaction-add-btn:hover { border-color: var(--primary); color: var(--primary); }

.emoji-picker {
  position: absolute; bottom: 130%; left: 50%; transform: translateX(-50%);
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 12px; padding: 5px 7px;
  display: flex; gap: 1px; z-index: 400;
  white-space: nowrap;
}
.emoji-btn {
  font-size: 1.1rem; background: none; border: none;
  padding: 3px; border-radius: 6px; cursor: pointer;
  transition: transform .1s, background .1s;
}
.emoji-btn:hover { transform: scale(1.3); background: rgba(64,93,230,.08); }

.comment-action-btn {
  background: none; border: none; padding: 0;
  font-size: 0.72rem; font-weight: 600;
  color: var(--text-muted); cursor: pointer; transition: color .12s;
}
.comment-action-btn:hover { color: var(--primary); }

.avatar-xs { width: 24px !important; height: 24px !important; }
</style>
