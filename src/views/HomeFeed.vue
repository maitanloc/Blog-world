<template>
  <AppLayout>
    <!-- Story Bar -->
    <StoryBar />

    <!-- Feed Tabs -->
    <div class="d-flex align-items-center mb-3 mt-1" style="border-bottom: 1px solid var(--border)!important;">
      <button
        class="feed-tab-btn"
        :class="{ active: feedType === 'foryou' }"
        @click="feedType = 'foryou'"
      >Dành cho bạn</button>
      <button
        v-if="authStore.isAuthenticated"
        class="feed-tab-btn"
        :class="{ active: feedType === 'following' }"
        @click="feedType = 'following'"
      >Đang theo dõi</button>
    </div>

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
      class="post-card p-3 mb-3 cursor-pointer"
    >
      <div class="d-flex align-items-center gap-3" @click="$router.push('/create')">
        <img
          :src="authStore.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user?.name || 'U')}&background=405DE6&color=fff`"
          class="avatar avatar-md avatar-ring flex-shrink-0"
          alt="Avatar"
        >
        <div class="flex-grow-1 py-2 px-3 rounded-pill text-sm fw-medium" style="background: var(--bg); color: var(--text-muted); border: 1px solid var(--border);">
          Bạn đang nghĩ gì, {{ (authStore.user?.name || '').split(' ').pop() || 'bạn' }}?
        </div>
        <button class="nav-icon-btn flex-shrink-0" style="color: var(--primary)">
          <i class="bi bi-image"></i>
        </button>
      </div>

      <div class="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
        <button class="btn btn-sm btn-light rounded-pill px-3 d-flex align-items-center gap-2 fw-medium"
          style="color: var(--text-secondary); border: 1px solid var(--border);" @click="handleSuggestIdeas" :disabled="suggestLoading">
           <span v-if="suggestLoading" class="spinner-border spinner-border-sm" style="color: var(--primary)"></span>
           <i v-else class="bi bi-lightbulb-fill" style="color: #f59e0b"></i>
           Gợi ý chủ đề viết bài (AI)
        </button>
      </div>
      
      <!-- AI Suggestion Result Box -->
      <div v-if="suggestResult" class="mt-3 p-3 rounded-3 position-relative" style="background: rgba(139, 92, 246, 0.05); border: 1px solid rgba(139, 92, 246, 0.2);">
        <button @click="suggestResult = ''" class="btn-close position-absolute top-0 end-0 m-2 mt-2" style="font-size: 0.75rem"></button>
        <div class="d-flex gap-2 align-items-center mb-1 text-sm fw-bold" style="color: var(--primary)">
          <i class="bi bi-stars"></i> Gợi ý từ AI:
        </div>
        <div class="text-sm" style="white-space: pre-wrap; color: var(--text-secondary); line-height: 1.6;">{{ suggestResult }}</div>
      </div>
    </div>

    <!-- Posts -->
    <PostList
      :posts="displayPosts"
      :loading="postStore.loading"
      @delete="handleDelete"
    />
  </AppLayout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePostStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import { useFollowStore } from '../stores/follow'
import { POST_SORT_OPTIONS } from '../utils/constants'
import { getWritingSuggestions } from '../services/geminiService'
import AppLayout from '../components/AppLayout.vue'
import PostList from '../components/PostList.vue'
import StoryBar from '../components/StoryBar.vue'

const postStore = usePostStore()
const authStore = useAuthStore()
const followStore = useFollowStore()

const feedType = ref('foryou') // 'foryou' | 'following'
const suggestLoading = ref(false)
const suggestResult = ref('')

const handleSuggestIdeas = async () => {
  suggestLoading.value = true
  suggestResult.value = ''
  try {
    // Get tags from recent posts of current user to personalize suggestion
    const myPosts = postStore.allPosts.filter(p => p.authorId === authStore.user?.id)
    const myTags = [...new Set(myPosts.flatMap(p => p.tags || []))].slice(0, 5)
    
    suggestResult.value = await getWritingSuggestions(myTags)
  } catch (error) {
    suggestResult.value = 'Lỗi không thể gọi AI. Vui lòng thử lại.'
  } finally {
    suggestLoading.value = false
  }
}

const displayPosts = computed(() => {
  let posts = postStore.posts
  if (feedType.value === 'following' && authStore.user) {
    const followingIds = followStore.getFollowing(authStore.user.id)
    posts = posts.filter(p => followingIds.includes(String(p.authorId)) || String(p.authorId) === String(authStore.user.id))
  }
  return posts
})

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

<style scoped>
.feed-tab-btn {
  background: none;
  border: none;
  padding: 0.75rem 1.25rem;
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  cursor: pointer;
}
.feed-tab-btn:hover {
  color: var(--text-primary);
  background: rgba(64,93,230,0.03);
  border-radius: 8px 8px 0 0;
}
.feed-tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}
</style>
