<template>
  <div class="post-card mb-3 overflow-hidden">
    <!-- Post Image -->
    <RouterLink :to="`/post/${post.id}`" class="text-decoration-none" v-if="post.image">
      <div class="post-image-wrap" style="max-height: 220px; overflow: hidden;">
        <img :src="post.image" :alt="post.title" class="w-100 object-fit-cover" style="height: 220px;">
      </div>
    </RouterLink>

    <div class="p-4">
      <!-- Author Row -->
      <div class="d-flex align-items-center gap-2 mb-3">
        <!-- Clickable Avatar → /user/:authorId -->
        <RouterLink :to="`/user/${post.authorId}`" class="text-decoration-none flex-shrink-0">
          <img
            :src="post.authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.authorName || 'U')}&background=405DE6&color=fff&size=80`"
            class="avatar avatar-md avatar-ring"
            :alt="post.authorName"
          >
        </RouterLink>
        <div class="flex-grow-1 min-width-0">
          <!-- Clickable Author Name & Follow Button -->
          <div class="d-flex align-items-center gap-1">
            <RouterLink :to="`/user/${post.authorId}`" class="text-decoration-none">
              <span class="fw-semibold text-sm mb-0 link-subtle" style="color: var(--text-primary)">{{ post.authorName }}</span>
            </RouterLink>
            <span v-if="!isAuthor && authStore.isAuthenticated" class="text-muted fw-bold mx-1" style="font-size: 0.8rem">·</span>
            <button
              v-if="!isAuthor && authStore.isAuthenticated"
              @click.prevent="handleFollow"
              class="btn btn-link p-0 text-decoration-none fw-bold text-sm"
              :style="{ color: isFollowingUser ? 'var(--text-muted)' : 'var(--primary)' }"
            >
              {{ isFollowingUser ? 'Đang theo dõi' : 'Theo dõi' }}
            </button>
          </div>
          <div class="text-xs" style="color: var(--text-muted)">{{ formatDate(post.createdAt) }}</div>
        </div>

        <!-- Dropdown menu (author only) -->
        <div class="dropdown ms-auto flex-shrink-0">
          <button class="nav-icon-btn" data-bs-toggle="dropdown">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0" style="border-radius: 10px;">
            <li>
              <RouterLink :to="`/post/${post.id}`" class="dropdown-item small">
                <i class="bi bi-eye me-2"></i>Xem bài
              </RouterLink>
            </li>
            <template v-if="isAuthor">
              <li><hr class="dropdown-divider my-1"></li>
              <li>
                <RouterLink :to="`/post/edit/${post.id}`" class="dropdown-item small">
                  <i class="bi bi-pencil me-2"></i>Chỉnh sửa
                </RouterLink>
              </li>
              <li>
                <button class="dropdown-item small text-danger" @click.prevent="emit('delete', post.id)">
                  <i class="bi bi-trash me-2"></i>Xóa bài
                </button>
              </li>
            </template>
          </ul>
        </div>
      </div>

      <!-- Series Badge -->
      <SeriesBadge v-if="post.seriesId" :postId="post.id" :seriesId="post.seriesId" />

      <!-- Title -->
      <RouterLink :to="`/post/${post.id}`" class="text-decoration-none">
        <h5 class="fw-bold mb-2 line-clamp-2 hover-primary text-break" style="color: var(--text-primary); word-break: break-word;">{{ post.title }}</h5>
      </RouterLink>

      <!-- Spotify Embed -->
      <div v-if="post.spotifyUrl" class="mb-2">
        <SpotifyEmbed :url="post.spotifyUrl" />
      </div>

      <!-- Excerpt (from HTML content) -->
      <p class="text-sm mb-3 line-clamp-2 text-break" style="color: var(--text-secondary); line-height: 1.6; word-break: break-word;">
        {{ stripHtml(post.content) }}
      </p>

      <!-- Tags & Mood -->
      <div class="d-flex flex-wrap gap-2 mb-3">
        <span v-if="moodObj" :style="{ backgroundColor: moodObj.bg, color: moodObj.color }" class="d-inline-flex align-items-center gap-1 rounded-pill px-2 py-1 text-xs fw-bold">
          {{ moodObj.icon }} {{ moodObj.label }}
        </span>
        <span v-if="post.tags?.length" v-for="tag in post.tags.slice(0,3)" :key="tag" class="badge-tag">#{{ tag }}</span>
      </div>

      <!-- Actions Row -->
      <div class="d-flex align-items-center gap-3 pt-2" style="border-top: 1px solid var(--border-light);">
        <!-- Emoji Reactions -->
        <EmojiReactionPicker :postId="post.id" />

        <!-- Comment (navigate to detail) -->
        <RouterLink :to="`/post/${post.id}#comments`" class="post-action-btn">
          <i class="bi bi-chat"></i>
          <span class="text-xs">{{ formatNumber((post.comments?.length || 0) + (post.baseComments || 0)) }}</span>
        </RouterLink>

        <!-- Read time -->
        <span class="text-xs ms-auto d-flex align-items-center gap-1" style="color: var(--text-muted)">
          <i class="bi bi-clock"></i>
          {{ readTime }} phút đọc
        </span>

        <!-- Bookmark -->
        <button @click="handleBookmark" class="post-action-btn" :class="{ 'text-warning': isBookmarked }">
          <i class="bi" :class="isBookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { usePostStore } from '../stores/posts'
import { useUserStore } from '../stores/user'
import { useFollowStore } from '../stores/follow'
import EmojiReactionPicker from './EmojiReactionPicker.vue'
import SpotifyEmbed from './SpotifyEmbed.vue'
import SeriesBadge from './SeriesBadge.vue'
import { MOODS } from '../utils/constants'
import { formatNumber } from '../utils/formatters'

const props = defineProps({
  post: { type: Object, required: true }
})
const emit = defineEmits(['delete'])

const authStore = useAuthStore()
const postStore = usePostStore()
const userStore = useUserStore()
const followStore = useFollowStore()

const isAuthor = computed(() => {
  return authStore.user && String(authStore.user.id) === String(props.post.authorId)
})
const isBookmarked = computed(() => userStore.isBookmarked(props.post.id))

const isFollowingUser = ref(followStore.isFollowing(props.post.authorId))
const handleFollow = () => {
  isFollowingUser.value = followStore.toggleFollow(props.post.authorId)
}

const moodObj = computed(() => props.post.mood ? MOODS.find(m => m.id === props.post.mood) : null)

// Strip HTML tags for excerpt
const stripHtml = (html) => {
  if (!html) return ''
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

const readTime = computed(() => {
  const words = stripHtml(props.post.content).split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
})

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now - d) / 1000)
  if (diff < 60) return 'Vừa xong'
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`
  if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`
  return d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const handleBookmark = () => {
  if (!authStore.isAuthenticated) return
  userStore.toggleBookmark(props.post.id)
}
</script>
