<template>
  <AppLayout>
    <div class="post-card p-4 p-md-5">
      <div v-if="notFound" class="text-center py-4">
        <i class="bi bi-file-earmark-x fs-1 d-block mb-3" style="color: var(--text-muted)"></i>
        <h5>Không tìm thấy bài viết</h5>
        <RouterLink to="/" class="btn btn-primary rounded-pill px-4 mt-2">Về trang chủ</RouterLink>
      </div>

      <template v-else>
        <div class="d-flex align-items-center gap-3 mb-4">
          <RouterLink :to="`/post/${postId}`" class="nav-icon-btn"><i class="bi bi-arrow-left"></i></RouterLink>
          <h4 class="fw-extrabold mb-0" style="color: var(--text-primary)">Chỉnh sửa bài viết</h4>
        </div>

        <!-- Title -->
        <div class="mb-4">
          <input type="text" class="form-control" :class="{ 'border-danger': errors.title }"
            v-model="formData.title" placeholder="Tiêu đề bài viết"
            style="border-radius: var(--radius); font-weight: 700; font-size: 1.25rem; border: 1px solid var(--border);">
          <div v-if="errors.title" class="text-danger text-xs mt-1">{{ errors.title }}</div>
        </div>

        <!-- Tags -->
        <div class="mb-4">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">Tags (cách bằng dấu phẩy)</label>
          <input type="text" class="form-control" v-model="tagsInput" placeholder="technology, travel..."
            style="border-radius: var(--radius); border: 1px solid var(--border);">
        </div>

        <!-- Cover image URL -->
        <div class="mb-4">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">Ảnh đại diện bài viết (Cover) <span class="text-muted fw-normal">(tùy chọn)</span></label>
          <div class="d-flex gap-2">
            <input type="url" class="form-control" v-model="formData.image" placeholder="URL ảnh (https://...)" style="border-radius: var(--radius); border: 1px solid var(--border);">
            <div class="position-relative flex-shrink-0">
              <button tabindex="-1" class="btn btn-outline-primary w-100" style="border-radius: var(--radius); white-space: nowrap;">
                <i class="bi bi-upload"></i> Tải ảnh lên
              </button>
              <input type="file" accept="image/*" @change="handleImageUpload" class="position-absolute top-0 start-0 w-100 h-100 opacity-0" style="cursor: pointer;">
            </div>
          </div>
        </div>

        <!-- Cover preview -->
        <div v-if="formData.image" class="mb-4 rounded-3 overflow-hidden">
          <img :src="formData.image" class="w-100 object-fit-cover" style="max-height: 220px;" alt="Preview">
        </div>

        <!-- Rich Text Editor -->
        <div class="mb-4">
          <label class="fw-semibold text-sm mb-2 d-block" style="color: var(--text-secondary)">Nội dung</label>
          <RichEditor v-model="formData.content" />
          <div v-if="errors.content" class="text-danger text-xs mt-1">{{ errors.content }}</div>
        </div>

        <div v-if="errors.general" class="alert alert-danger text-sm py-2 mb-3">{{ errors.general }}</div>

        <!-- Actions -->
        <div class="d-flex gap-3 justify-content-end">
          <RouterLink :to="`/post/${postId}`" class="btn btn-light rounded-pill px-5">Hủy</RouterLink>
          <button @click="handleUpdate" :disabled="saving"
            class="btn btn-primary rounded-pill fw-bold px-5 d-flex align-items-center gap-2">
            <span v-if="saving" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-check-lg"></i>
            Lưu thay đổi
          </button>
        </div>
      </template>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostStore } from '../stores/posts'
import AppLayout from '../components/AppLayout.vue'
import RichEditor from '../components/RichEditor.vue'

const route  = useRoute()
const router = useRouter()
const postStore = usePostStore()

const postId   = computed(() => route.params.id)
const post     = computed(() => postStore.getPostById(postId.value))
const notFound = computed(() => !post.value)
const saving   = ref(false)
const tagsInput = ref('')
const formData  = reactive({ title: '', content: '', image: '' })
const errors    = reactive({ title: '', content: '', general: '' })

const stripHtml = (html) => (html || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

watch(post, (p) => {
  if (p) {
    formData.title   = p.title   || ''
    formData.content = p.content || ''
    formData.image   = p.image   || ''
    tagsInput.value  = (p.tags   || []).join(', ')
  }
}, { immediate: true })

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    errors.general = 'Vui lòng chọn định dạng ảnh hợp lệ.'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    errors.general = 'Dung lượng ảnh tối đa là 5MB.'
    return
  }
  
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.image = e.target.result
    errors.general = ''
  }
  reader.onerror = () => {
    errors.general = 'Lỗi không thể đọc tệp.'
  }
  reader.readAsDataURL(file)
}

const handleUpdate = async () => {
  errors.title = ''; errors.content = ''; errors.general = ''
  if (!formData.title.trim())           { errors.title = 'Tiêu đề không được để trống'; return }
  if (formData.title.trim().length < 3) { errors.title = 'Tiêu đề phải có ít nhất 3 ký tự'; return }
  const plain = stripHtml(formData.content)
  if (!plain)                           { errors.content = 'Nội dung không được để trống'; return }
  if (plain.length < 10)                { errors.content = 'Nội dung phải có ít nhất 10 ký tự'; return }

  saving.value = true
  try {
    const tags = tagsInput.value.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
    const result = await postStore.updatePost(postId.value, {
      title:   formData.title.trim(),
      content: formData.content,
      image:   formData.image.trim(),
      tags,
    })
    if (result.success) router.push(`/post/${postId.value}`)
    else errors.general = result.error || 'Không thể cập nhật bài viết'
  } catch {
    errors.general = 'Đã xảy ra lỗi. Vui lòng thử lại.'
  } finally {
    saving.value = false
  }
}
</script>
