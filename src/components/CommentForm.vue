<template>
  <div class="mb-4">
    <div v-if="!authStore.isAuthenticated" class="alert alert-light text-center border">
        Please <RouterLink to="/login">login</RouterLink> to leave a comment.
    </div>
    <form v-else @submit.prevent="handleSubmit">
       <div class="mb-3">
         <textarea class="form-control" rows="3" v-model="content" required placeholder="Add to the discussion..."></textarea>
       </div>
       <div class="d-flex justify-content-end">
          <button type="submit" class="btn btn-primary btn-sm rounded-pill px-3" :disabled="!content.trim() || loading">
             <span v-if="loading" class="spinner-border spinner-border-sm me-1"></span>
             Post Comment
          </button>
       </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const content = ref('')
const loading = ref(false)

const emit = defineEmits(['submit'])

const handleSubmit = () => {
    if (!content.value.trim()) return
    loading.value = true
    
    // Simulate delay
    setTimeout(() => {
        emit('submit', content.value)
        content.value = ''
        loading.value = false
    }, 500)
}
</script>
