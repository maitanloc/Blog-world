<template>
  <div class="card shadow-sm">
    <div class="card-body">
      <h3 class="card-title mb-4">{{ isEdit ? 'Edit Post' : 'Create New Post' }}</h3>
      <form @submit.prevent="handleSubmit">
        <div class="mb-3">
          <label for="title" class="form-label">Title</label>
          <input type="text" class="form-control" id="title" v-model="form.title" required placeholder="Enter post title">
        </div>
        
        <div class="mb-3">
          <label for="image" class="form-label">Cover Image URL (Optional)</label>
          <input type="text" class="form-control" id="image" v-model="form.image" placeholder="https://...">
           <div class="form-text">For demo, paste an image URL or leave blank.</div>
        </div>

        <div class="mb-3">
           <label for="content" class="form-label">Content</label>
           <textarea class="form-control" id="content" rows="10" v-model="form.content" required placeholder="Write your story..."></textarea>
        </div>

        <div class="d-flex justify-content-end gap-2">
           <button type="button" class="btn btn-secondary" @click="$router.back()">Cancel</button>
           <button type="submit" class="btn btn-primary px-4">
             <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
             {{ isEdit ? 'Update' : 'Publish' }}
           </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({ title: '', content: '', image: '' })
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  loading: {
      type: Boolean,
      default: false
  }
})

const emit = defineEmits(['submit'])

const form = ref({
  title: '',
  content: '',
  image: ''
})

onMounted(() => {
  if (props.isEdit && props.initialData) {
    form.value = { ...props.initialData }
  }
})

const handleSubmit = () => {
    emit('submit', form.value)
}
</script>
