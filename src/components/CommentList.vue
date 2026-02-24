<template>
  <div class="mt-4">
    <h5 class="mb-3">Comments ({{ comments.length }})</h5>
    
    <div v-if="comments.length === 0" class="text-muted fst-italic mb-4">
      No comments yet. Be the first to share your thoughts!
    </div>
    
    <div v-else class="list-group list-group-flush">
       <div v-for="comment in comments" :key="comment.id" class="list-group-item bg-transparent px-0 py-3">
          <div class="d-flex">
             <img :src="comment.userAvatar || 'https://via.placeholder.com/32'" class="rounded-circle me-3" width="32" height="32" alt="Avatar">
             <div class="flex-grow-1">
                 <div class="d-flex justify-content-between align-items-center mb-1">
                     <span class="fw-bold fs-6">{{ comment.userName }}</span>
                     <small class="text-muted" style="font-size: 0.8rem;">{{ timeAgo(comment.createdAt) }}</small>
                 </div>
                 <p class="mb-0 small text-break">{{ comment.content }}</p>
             </div>
          </div>
       </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  comments: {
    type: Array,
    default: () => []
  }
})

function timeAgo(dateParam) {
  if (!dateParam) return ''
  const date = typeof dateParam === 'object' ? dateParam : new Date(dateParam)
  const today = new Date()
  const seconds = Math.round((today - date) / 1000)
  const minutes = Math.round(seconds / 60)
  const hours = Math.round(minutes / 60)
  const days = Math.round(hours / 24)
  const weeks = Math.round(days / 7)
  const months = Math.round(days / 30)
  const years = Math.round(days / 365)

  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds} seconds ago`
  if (minutes < 60) return `${minutes} minutes ago`
  if (hours < 24) return `${hours} hours ago`
  if (days < 7) return `${days} days ago`
  if (weeks < 4) return `${weeks} weeks ago`
  if (months < 12) return `${months} months ago`
  return `${years} years ago`
}
</script>
