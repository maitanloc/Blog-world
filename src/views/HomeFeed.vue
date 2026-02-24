<template>
  <AppLayout>
    <!-- Sort Options -->
    <div class="d-flex gap-2 overflow-auto no-scrollbar pb-2 mb-3">
      <button
        v-for="option in sortOptions"
        :key="option.value"
        @click="postStore.setSort(option.value)"
        class="sort-btn"
        :class="{ active: postStore.currentSort === option.value }"
      >
        {{ option.label }}
      </button>
    </div>

    <!-- Create Post Prompt (logged in) -->
    <div
      v-if="authStore.isAuthenticated"
      class="post-card p-3 d-flex align-items-center gap-3 mb-3 cursor-pointer"
      @click="$router.push('/create')"
    >
      <img
        :src="authStore.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user?.name || 'U')}&background=405DE6&color=fff`"
        class="avatar avatar-md avatar-ring flex-shrink-0"
        alt="Avatar"
      >
      <div class="flex-grow-1 py-2 px-3 rounded-pill text-sm fw-medium" style="background: var(--bg); color: var(--text-muted); border: 1px solid var(--border);">
        Bạn đang nghĩ gì, {{ authStore.user?.name?.split(' ').pop() }}?
      </div>
      <button class="nav-icon-btn flex-shrink-0" style="color: var(--primary)">
        <i class="bi bi-image"></i>
      </button>
    </div>

    <!-- Posts -->
    <PostList
      :posts="postStore.posts"
      :loading="postStore.loading"
      @delete="handleDelete"
    />
  </AppLayout>
</template>

<script setup>
import { usePostStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import { POST_SORT_OPTIONS } from '../utils/constants'
import AppLayout from '../components/AppLayout.vue'
import PostList from '../components/PostList.vue'

const postStore = usePostStore()
const authStore = useAuthStore()

const sortOptions = [
  { label: 'Mới nhất',     value: POST_SORT_OPTIONS.LATEST  },
  { label: 'Nổi bật',      value: POST_SORT_OPTIONS.TOP     },
  { label: 'Cũ nhất',      value: POST_SORT_OPTIONS.OLDEST  },
]

const handleDelete = async (postId) => {
  if (confirm('Bạn có chắc muốn xóa bài viết này?')) {
    await postStore.deletePost(postId)
  }
}
</script>
