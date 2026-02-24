<template>
  <div class="sidebar-sticky">
    <h6 class="fw-bold text-sm mb-3" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">Bài viết liên quan</h6>

    <div v-if="relatedPosts.length > 0" class="d-flex flex-column gap-3">
      <RouterLink
        v-for="p in relatedPosts"
        :key="p.id"
        :to="`/post/${p.id}`"
        class="text-decoration-none d-flex gap-3 align-items-start p-2 rounded-3 hover-bg"
      >
        <img
          v-if="p.image"
          :src="p.image"
          class="rounded-2 object-fit-cover flex-shrink-0"
          style="width: 64px; height: 64px;"
          :alt="p.title"
        >
        <div :class="p.image ? '' : 'ms-0'" class="overflow-hidden">
          <div class="fw-semibold text-sm text-truncate-2 mb-1" style="color: var(--text-primary); line-height: 1.4;">{{ p.title }}</div>
          <div class="text-xs" style="color: var(--text-muted)">{{ p.authorName }} &bull; {{ formatDate(p.createdAt) }}</div>
        </div>
      </RouterLink>
    </div>

    <div v-else class="text-sm text-center py-4" style="color: var(--text-muted)">
      <i class="bi bi-journals d-block fs-3 mb-2 opacity-50"></i>
      Không có bài liên quan
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePostStore } from '../stores/posts'

const props = defineProps({
  currentPostId: { type: [String, Number], default: null },
  tags: { type: Array, default: () => [] }
})

const postStore = usePostStore()

const relatedPosts = computed(() => {
  if (!props.currentPostId) return []
  const allPosts = postStore.allPosts
  // Filter by shared tags, exclude current post
  const current = String(props.currentPostId)
  const scored = allPosts
    .filter(p => String(p.id) !== current)
    .map(p => {
      const sharedTags = (p.tags || []).filter(t => (props.tags || []).includes(t))
      return { ...p, score: sharedTags.length }
    })
    .filter(p => p.score > 0 || true) // show all other posts if no shared tags
    .sort((a, b) => b.score - a.score || b.likes - a.likes)
    .slice(0, 4)
  return scored
})

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.hover-bg { transition: background-color 0.15s ease; }
.hover-bg:hover { background-color: var(--border-light); }
</style>
