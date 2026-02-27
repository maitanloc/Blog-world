<template>
  <div class="sidebar-card p-0 overflow-hidden">
    <!-- Author Info -->
    <RouterLink :to="authorId ? `/user/${authorId}` : '#'" class="text-decoration-none d-flex align-items-center gap-3 p-4 pb-3">
      <img
        :src="authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName || 'U')}&background=405DE6&color=fff&size=80`"
        class="avatar avatar-lg avatar-ring flex-shrink-0"
        :alt="authorName"
      >
      <div class="min-width-0">
        <div class="fw-bold text-sm" style="color: var(--text-primary)">{{ authorName || 'Ẩn danh' }}</div>
        <div v-if="authorBio" class="text-xs mt-1 line-clamp-2" style="color: var(--text-muted)">{{ authorBio }}</div>
        <div v-else class="text-xs mt-1" style="color: var(--text-muted)">Tác giả</div>
      </div>
    </RouterLink>

    <!-- Stats -->
    <div class="d-flex border-top" style="border-color: var(--border-light)!important;">
      <div class="flex-fill text-center py-3 px-2" style="border-right: 1px solid var(--border-light);">
        <div class="fw-bold text-sm" style="color: var(--text-primary)">{{ postsByAuthor }}</div>
        <div class="text-xs" style="color: var(--text-muted)">Bài viết</div>
      </div>
      <div class="flex-fill text-center py-3 px-2">
        <div class="fw-bold text-sm" style="color: var(--text-primary)">{{ followerCount }}</div>
        <div class="text-xs" style="color: var(--text-muted)">Theo dõi</div>
      </div>
    </div>

    <!-- View Profile Button -->
    <div class="p-3 pt-2" v-if="authorId">
      <RouterLink :to="`/user/${authorId}`" class="btn btn-outline-primary w-100 rounded-pill btn-sm fw-semibold">
        <i class="bi bi-person me-2"></i>Xem trang cá nhân
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useFollowStore } from '../stores/follow'

const props = defineProps({
  authorId:     { type: [String, Number], default: null },
  authorName:   { type: String, default: '' },
  authorAvatar: { type: String, default: '' },
  authorBio:    { type: String, default: '' },
  postsByAuthor:{ type: Number, default: 0  },
})

const followStore = useFollowStore()

const followerCount = computed(() =>
  props.authorId ? followStore.getFollowers(props.authorId).length : 0
)
</script>
