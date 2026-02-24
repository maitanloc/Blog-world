<template>
  <AppLayout>
    <template #right-sidebar>
      <SidebarRight />
    </template>

    <div class="post-card p-4 p-md-5 mb-3">
      <!-- Header -->
      <div class="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h4 class="fw-extrabold mb-1" style="color: var(--text-primary)">
            <i class="bi bi-bookmark-fill me-2" style="color: #F59E0B"></i>Bài đã lưu
          </h4>
          <p class="text-sm mb-0" style="color: var(--text-muted)">
            {{ bookmarkedPosts.length }} bài viết
          </p>
        </div>
        <button
          v-if="bookmarkedPosts.length > 0"
          class="btn btn-light btn-sm rounded-pill px-3 fw-semibold"
          style="font-size:.8rem;"
          @click="confirmClearAll"
        >
          <i class="bi bi-trash me-1"></i>Xóa tất cả
        </button>
      </div>

      <!-- Empty state -->
      <div v-if="bookmarkedPosts.length === 0" class="text-center py-5">
        <div class="empty-icon mb-3">
          <i class="bi bi-bookmark fs-1" style="color: var(--text-muted)"></i>
        </div>
        <h6 class="fw-bold mb-1" style="color: var(--text-primary)">Chưa có bài nào được lưu</h6>
        <p class="text-sm mb-3" style="color: var(--text-muted)">
          Nhấn <i class="bi bi-bookmark"></i> trên bài viết để lưu lại đọc sau.
        </p>
        <RouterLink to="/" class="btn btn-primary rounded-pill px-4 fw-semibold">
          Khám phá bài viết
        </RouterLink>
      </div>

      <!-- Bookmark list -->
      <div v-else class="d-flex flex-column gap-3">
        <div
          v-for="post in bookmarkedPosts"
          :key="post.id"
          class="bookmark-card d-flex gap-3 p-3 rounded-3"
        >
          <!-- Thumbnail -->
          <RouterLink :to="`/post/${post.id}`" class="flex-shrink-0">
            <div class="bookmark-thumb rounded-3 overflow-hidden">
              <img
                v-if="post.image"
                :src="post.image"
                class="w-100 h-100 object-fit-cover"
                :alt="post.title"
              >
              <div v-else class="w-100 h-100 d-flex align-items-center justify-content-center"
                style="background: var(--border); color: var(--text-muted);">
                <i class="bi bi-image fs-4"></i>
              </div>
            </div>
          </RouterLink>

          <!-- Content -->
          <div class="flex-grow-1 overflow-hidden">
            <!-- Tags -->
            <div v-if="post.tags?.length" class="d-flex flex-wrap gap-1 mb-1">
              <span v-for="tag in post.tags.slice(0,2)" :key="tag" class="tag-badge">{{ tag }}</span>
            </div>
            <!-- Title -->
            <RouterLink :to="`/post/${post.id}`" class="text-decoration-none">
              <h6 class="fw-bold mb-1 text-truncate-2" style="color: var(--text-primary)">
                {{ post.title }}
              </h6>
            </RouterLink>
            <!-- Author + date -->
            <div class="d-flex align-items-center gap-2">
              <RouterLink :to="`/user/${post.authorId}`">
                <img
                  :src="post.authorAvatar || defaultAvatar(post.authorName)"
                  class="avatar avatar-xs avatar-ring"
                  :alt="post.authorName"
                >
              </RouterLink>
              <span class="text-xs fw-semibold" style="color: var(--text-secondary)">{{ post.authorName }}</span>
              <span class="text-xs" style="color: var(--text-muted)">· {{ formatDate(post.createdAt) }}</span>
              <span class="text-xs ms-auto" style="color: var(--text-muted)">{{ readTime(post) }} phút đọc</span>
            </div>
          </div>

          <!-- Remove button -->
          <button
            class="btn p-1 align-self-start flex-shrink-0"
            style="color: var(--text-muted);"
            @click="removeBookmark(post.id)"
            title="Bỏ lưu"
          >
            <i class="bi bi-x-lg" style="font-size:.8rem;"></i>
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '../stores/user'
import { usePostStore } from '../stores/posts'
import AppLayout    from '../components/AppLayout.vue'
import SidebarRight from '../components/SidebarRight.vue'

const userStore = useUserStore()
const postStore = usePostStore()

const bookmarkedPosts = computed(() =>
  (userStore.bookmarks || [])
    .map(id => postStore.getPostById(id))
    .filter(Boolean)
    .reverse()   // newest bookmark first
)

const removeBookmark = (id) => userStore.toggleBookmark(id)

const confirmClearAll = () => {
  if (confirm('Xóa tất cả bài đã lưu?')) {
    ;(userStore.bookmarks || []).forEach(id => userStore.toggleBookmark(id))
  }
}

const defaultAvatar = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=405DE6&color=fff`

const readTime = (post) =>
  Math.max(1, Math.ceil((post.content || '').split(/\s+/).length / 200))

const formatDate = (dt) => {
  if (!dt) return ''
  const d = new Date(dt)
  const diff = (Date.now() - d) / 1000
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`
  return d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.bookmark-card {
  border: 1px solid var(--border);
  transition: background .15s, box-shadow .15s;
}
.bookmark-card:hover {
  background: var(--bg);
  box-shadow: var(--shadow-soft);
}

.bookmark-thumb {
  width: 88px;
  height: 72px;
  flex-shrink: 0;
}

.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.empty-icon {
  animation: pulse-soft 2s ease-in-out infinite;
}
@keyframes pulse-soft {
  0%, 100% { opacity: .5; transform: scale(1); }
  50%       { opacity: .8; transform: scale(1.05); }
}

.avatar-xs { width: 20px !important; height: 20px !important; }
</style>
