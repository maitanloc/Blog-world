<template>
  <div class="d-flex flex-column gap-3">
    <div v-for="post in posts" :key="post.id">
      <PostCard :post="post" @delete="handleDelete" />
    </div>
    
    <!-- Empty State -->
    <div v-if="!loading && posts.length === 0" class="text-center py-5">
        <i class="bi bi-file-earmark-text text-muted" style="font-size: 4rem;"></i>
        <p class="text-muted fs-4 mt-3">No stories yet. Be the first to write one!</p>
        <RouterLink to="/create" class="btn btn-primary rounded-pill px-4 mt-2">
          <i class="bi bi-pencil-fill me-2"></i>Create Post
        </RouterLink>
    </div>
    
    <!-- Loading Spinner -->
    <div v-if="loading" class="d-flex justify-content-center py-4">
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
    </div>
  </div>
</template>

<script setup>
import PostCard from './PostCard.vue'
import { usePostStore } from '../stores/posts'

defineProps({
  posts: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['delete'])

const handleDelete = (postId) => {
  emit('delete', postId)
}
</script>
