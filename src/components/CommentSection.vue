<template>
  <div class="comment-section">

    <!-- Comment input -->
    <div v-if="authStore.isAuthenticated" class="d-flex gap-3 mb-4">
      <img
        :src="authStore.user?.avatar || defaultAvatar(authStore.user?.name)"
        class="avatar avatar-sm avatar-ring flex-shrink-0 mt-1"
        alt="Avatar"
      >
      <div class="flex-grow-1">
        <textarea
          v-model="newComment"
          class="form-control comment-textarea mb-2"
          rows="2"
          placeholder="Chia sẻ suy nghĩ của bạn..."
          @keydown.ctrl.enter="submitTopLevel"
        ></textarea>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-xs" style="color: var(--text-muted)">Ctrl+Enter để gửi</span>
          <button
            @click="submitTopLevel"
            :disabled="!newComment.trim() || submitting"
            class="btn btn-primary btn-sm rounded-pill px-4 fw-semibold"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>
            Đăng
          </button>
        </div>
      </div>
    </div>
    <div v-else class="alert text-sm mb-4 rounded-3" style="background: var(--bg); border-color: var(--border); color: var(--text-secondary);">
      <RouterLink to="/login" class="fw-semibold" style="color: var(--primary)">Đăng nhập</RouterLink>
      để tham gia thảo luận.
    </div>

    <!-- Sort / count bar -->
    <div v-if="topComments.length > 0" class="d-flex align-items-center justify-content-between mb-3">
      <span class="fw-bold text-sm" style="color: var(--text-primary)">{{ totalCount }} bình luận</span>
      <div class="d-flex gap-1">
        <button
          v-for="s in sortOptions" :key="s.val"
          @click="sortBy = s.val"
          class="btn rounded-pill"
          style="font-size: .75rem; padding: 3px 12px;"
          :class="sortBy === s.val ? 'btn-primary' : 'btn-light'"
        >{{ s.label }}</button>
      </div>
    </div>

    <!-- Comments list -->
    <div v-if="topComments.length > 0" class="d-flex flex-column gap-3">
      <CommentItem
        v-for="c in topComments"
        :key="c.id"
        :comment="c"
        :replies="getReplies(c.id)"
        :postId="postId"
        :all-comments="comments"
        :depth="0"
        @react="onReact"
        @reply="onReply"
        @quote="onQuote"
      />
    </div>
    <div v-if="totalCount === 0" class="text-center py-5" style="color: var(--text-muted)">
      <i class="bi bi-chat-dots fs-2 d-block mb-2 opacity-40"></i>
      <p class="text-sm mb-0">Chưa có bình luận. Hãy là người đầu tiên!</p>
    </div>
  </div>

  <!-- Reply Modal -->
  <Teleport to="body">
    <div v-if="replyTo" class="reply-overlay" @click.self="replyTo = null">
      <div class="reply-modal">
        <div class="d-flex align-items-center gap-2 mb-3">
          <img :src="replyTo.authorAvatar || defaultAvatar(replyTo.authorName)" class="avatar avatar-xs avatar-ring">
          <span class="fw-semibold text-sm" style="color: var(--text-primary)">Trả lời {{ replyTo.authorName }}</span>
          <button class="btn p-0 ms-auto" @click="replyTo = null"><i class="bi bi-x fs-5" style="color: var(--text-muted)"></i></button>
        </div>
        <div class="p-2 rounded-2 mb-3 text-xs" style="background: var(--bg); color: var(--text-secondary); white-space: pre-wrap; max-height: 80px; overflow-y:auto;">{{ replyTo.content }}</div>
        <div class="d-flex gap-2">
          <img :src="authStore.user?.avatar || defaultAvatar(authStore.user?.name)" class="avatar avatar-xs avatar-ring flex-shrink-0">
          <div class="flex-grow-1">
            <textarea
              v-model="replyContent"
              class="form-control comment-textarea mb-2"
              rows="2"
              :placeholder="`Trả lời ${replyTo.authorName}...`"
              @keydown.ctrl.enter="submitReply"
            ></textarea>
            <div class="d-flex justify-content-end gap-2">
              <button class="btn btn-light btn-sm rounded-pill px-3" @click="replyTo = null">Hủy</button>
              <button
                class="btn btn-primary btn-sm rounded-pill px-4 fw-semibold"
                :disabled="!replyContent.trim() || submitting"
                @click="submitReply"
              >
                <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>
                Trả lời
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePostStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import CommentItem from './CommentItem.vue'

const props = defineProps({
  postId:   { type: [String, Number], required: true },
  comments: { type: Array, default: () => [] },
})

const postStore = usePostStore()
const authStore = useAuthStore()

const newComment   = ref('')
const replyContent = ref('')
const replyTo      = ref(null)
const submitting   = ref(false)
const sortBy       = ref('newest')

const sortOptions = [
  { val: 'newest',  label: 'Mới nhất' },
  { val: 'oldest',  label: 'Cũ nhất' },
  { val: 'popular', label: 'Phổ biến' },
]

const topComments = computed(() => {
  const top    = props.comments.filter(c => !c.parentId)
  const sorted = [...top]
  if (sortBy.value === 'newest')  sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  if (sortBy.value === 'oldest')  sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  if (sortBy.value === 'popular') sorted.sort((a, b) => {
    const ra = Object.values(a.reactions || {}).reduce((s, u) => s + u.length, 0)
    const rb = Object.values(b.reactions || {}).reduce((s, u) => s + u.length, 0)
    return rb - ra
  })
  return sorted
})

const totalCount = computed(() => props.comments.length)
const getReplies = (parentId) =>
  props.comments
    .filter(c => String(c.parentId) === String(parentId))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

const defaultAvatar = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=405DE6&color=fff`

const submitTopLevel = async () => {
  if (!newComment.value.trim() || submitting.value) return
  submitting.value = true
  try {
    const r = await postStore.addComment(props.postId, newComment.value.trim(), null)
    if (r.success) newComment.value = ''
  } finally { submitting.value = false }
}

const submitReply = async () => {
  if (!replyContent.value.trim() || !replyTo.value || submitting.value) return
  submitting.value = true
  try {
    const r = await postStore.addComment(props.postId, replyContent.value.trim(), replyTo.value.id)
    if (r.success) { replyContent.value = ''; replyTo.value = null }
  } finally { submitting.value = false }
}

const onReact = ({ commentId, emoji }) => postStore.toggleCommentReaction(props.postId, commentId, emoji)
const onReply = (comment) => { replyTo.value = comment; replyContent.value = '' }
const onQuote = (comment) => {
  replyTo.value = comment
  // Prefix each line of the quoted comment with "> "
  const quotedText = comment.content.split('\n').map(line => `> ${line}`).join('\n')
  replyContent.value = `${quotedText}\n\n`
}
</script>

<style scoped>
.comment-textarea {
  border-radius: 12px;
  border-color: var(--border);
  resize: none;
  background: var(--bg);
  color: var(--text-primary);
  transition: border-color .2s;
}
.comment-textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(64,93,230,.15);
}

.avatar-xs { width: 26px !important; height: 26px !important; }

/* Reply modal */
.reply-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.48);
  z-index: 1300;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.reply-modal {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 1.25rem;
  width: 100%;
  max-width: 460px;
  border: 1px solid var(--border);
  box-shadow: 0 20px 60px rgba(0,0,0,.25);
}
</style>
