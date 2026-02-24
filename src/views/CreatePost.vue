<template>
  <AppLayout>
    <div class="post-card p-4 p-md-5">
      <div class="d-flex align-items-center gap-3 mb-4">
        <RouterLink to="/" class="nav-icon-btn"><i class="bi bi-arrow-left"></i></RouterLink>
        <h4 class="fw-extrabold mb-0" style="color: var(--text-primary)">Viết bài mới</h4>
      </div>

      <!-- Title -->
      <div class="mb-4">
        <input
          type="text"
          v-model="formData.title"
          class="form-control"
          :class="{ 'border-danger': errors.title }"
          placeholder="Tiêu đề bài viết..."
          style="border: none; border-bottom: 2px solid var(--border); border-radius: 0; font-size: 1.5rem; font-weight: 700; padding: 0.5rem 0; box-shadow: none;"
        >
        <div v-if="errors.title" class="text-danger text-xs mt-1">{{ errors.title }}</div>
      </div>

      <!-- Tags + Thumbnail row -->
      <div class="row g-3 mb-4">
        <!-- Tag input with autocomplete -->
        <div class="col-md-8">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">
            Tags <span class="fw-normal text-muted">(gõ # để gợi ý, cách bằng dấu phẩy)</span>
          </label>
          <div class="position-relative">
            <input
              type="text"
              v-model="tagsInput"
              ref="tagsInputEl"
              class="form-control"
              placeholder="#technology, #travel, #food..."
              style="border-radius: var(--radius); border: 1px solid var(--border);"
              @input="onTagsInput"
              @keydown.down.prevent="moveDown"
              @keydown.up.prevent="moveUp"
              @keydown.enter.prevent="selectHighlighted"
              @keydown.escape="closeSuggest"
              @blur="closeSuggestDelayed"
            >
            <!-- Autocomplete dropdown -->
            <div v-if="tagSuggestions.length > 0" class="tag-suggest-dropdown shadow">
              <div
                v-for="(s, i) in tagSuggestions"
                :key="s.name"
                class="tag-suggest-item"
                :class="{ highlighted: i === highlightIdx }"
                @mousedown.prevent="insertTag(s.name)"
              >
                <span class="tag-suggest-name">#{{ s.name }}</span>
                <span class="tag-suggest-count">{{ s.count }} bài</span>
              </div>
            </div>
          </div>
          <!-- Current tag pills -->
          <div v-if="parsedTags.length" class="d-flex flex-wrap gap-1 mt-2">
            <span
              v-for="tag in parsedTags"
              :key="tag"
              class="tag-pill"
            >
              #{{ tag }}
              <button class="tag-pill-remove" @click="removeTag(tag)">&times;</button>
            </span>
          </div>
        </div>

        <div class="col-md-4">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">Ảnh đại diện (URL)</label>
          <input type="url" v-model="formData.image" class="form-control" placeholder="https://..."
            style="border-radius: var(--radius); border: 1px solid var(--border);">
        </div>
      </div>

      <!-- Cover Image Preview -->
      <div v-if="formData.image" class="mb-4 rounded-3 overflow-hidden">
        <img :src="formData.image" class="w-100 object-fit-cover" style="max-height: 260px;" alt="Ảnh đại diện">
      </div>

      <!-- Rich Text Editor -->
      <div class="mb-4">
        <label class="fw-semibold text-sm mb-2 d-block" style="color: var(--text-secondary)">Nội dung bài viết</label>
        <RichEditor v-model="formData.content" placeholder="Hãy chia sẻ câu chuyện của bạn..." />
        <div v-if="errors.content" class="text-danger text-xs mt-1">{{ errors.content }}</div>
      </div>

      <!-- Error -->
      <div v-if="errors.general" class="alert alert-danger text-sm py-2 mb-3">{{ errors.general }}</div>

      <!-- Actions -->
      <div class="d-flex align-items-center justify-content-between">
        <div v-if="lastSaved" class="text-xs d-flex align-items-center gap-1" style="color: var(--text-muted)">
          <i class="bi bi-cloud-check"></i> Đã lưu nháp {{ lastSaved }}
        </div>
        <div v-else></div>
        <div class="d-flex gap-2">
          <button @click="saveDraft" class="btn btn-light rounded-pill fw-semibold px-4" :disabled="publishing">
            <i class="bi bi-cloud-arrow-up me-1"></i>Lưu nháp
          </button>
          <button @click="handlePublish" :disabled="publishing"
            class="btn btn-primary rounded-pill fw-bold px-5 d-flex align-items-center gap-2">
            <span v-if="publishing" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-send-fill"></i>
            {{ publishing ? 'Đang đăng...' : 'Đăng bài' }}
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../stores/posts'
import AppLayout from '../components/AppLayout.vue'
import RichEditor from '../components/RichEditor.vue'

const router    = useRouter()
const postStore = usePostStore()

const publishing    = ref(false)
const lastSaved     = ref(null)
const tagsInput     = ref('')
const tagsInputEl   = ref(null)
const formData      = reactive({ title: '', content: '', image: '' })
const errors        = reactive({ title: '', content: '', general: '' })
const tagSuggestions = ref([])
const highlightIdx   = ref(-1)

// ── Tag autocomplete ────────────────────────────────────────────────────────

/** All known tags + their frequency from existing posts */
const allTagFreq = computed(() => {
  const freq = {}
  for (const post of (postStore.allPosts || [])) {
    for (const tag of (post.tags || [])) {
      const t = tag.toLowerCase().trim()
      if (t && t !== 'general') freq[t] = (freq[t] || 0) + 1
    }
  }
  return Object.entries(freq).map(([name, count]) => ({ name, count }))
})

/** Currently typed tags as an array */
const parsedTags = computed(() =>
  tagsInput.value.split(',')
    .map(t => t.replace(/^#/, '').trim().toLowerCase())
    .filter(Boolean)
)

/** Get the word being typed right now (after last comma) */
const currentWord = computed(() => {
  const parts = tagsInput.value.split(',')
  return parts[parts.length - 1].replace(/^#/, '').trim().toLowerCase()
})

const onTagsInput = () => {
  highlightIdx.value = -1
  const word = currentWord.value
  if (!word) { tagSuggestions.value = []; return }
  // Filter tags that start with the typed word, exclude already added ones
  tagSuggestions.value = allTagFreq.value
    .filter(t => t.name.startsWith(word) && !parsedTags.value.includes(t.name))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

const insertTag = (tagName) => {
  const parts = tagsInput.value.split(',')
  parts[parts.length - 1] = tagName
  tagsInput.value = parts.join(', ') + ', '
  tagSuggestions.value = []
  highlightIdx.value   = -1
  tagsInputEl.value?.focus()
}

const removeTag = (tag) => {
  tagsInput.value = parsedTags.value
    .filter(t => t !== tag)
    .join(', ')
}

const moveDown  = () => { highlightIdx.value = Math.min(highlightIdx.value + 1, tagSuggestions.value.length - 1) }
const moveUp    = () => { highlightIdx.value = Math.max(highlightIdx.value - 1, -1) }
const selectHighlighted = () => {
  if (highlightIdx.value >= 0 && tagSuggestions.value[highlightIdx.value]) {
    insertTag(tagSuggestions.value[highlightIdx.value].name)
  }
}
const closeSuggest        = () => { tagSuggestions.value = []; highlightIdx.value = -1 }
const closeSuggestDelayed = () => { setTimeout(closeSuggest, 150) }

// ── Validation ──────────────────────────────────────────────────────────────
const stripHtml = (html) => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

const validate = () => {
  errors.title = ''; errors.content = ''
  if (!formData.title.trim())           { errors.title = 'Tiêu đề không được để trống'; return false }
  if (formData.title.trim().length < 3) { errors.title = 'Tiêu đề phải có ít nhất 3 ký tự'; return false }
  const plain = stripHtml(formData.content)
  if (!plain)                           { errors.content = 'Nội dung không được để trống'; return false }
  if (plain.length < 10)                { errors.content = 'Nội dung phải có ít nhất 10 ký tự'; return false }
  return true
}

// ── Actions ─────────────────────────────────────────────────────────────────
const finalTags = () => parsedTags.value.length > 0 ? parsedTags.value : ['general']

const saveDraft = () => {
  localStorage.setItem('blog_world_draft', JSON.stringify({ ...formData, tags: finalTags(), savedAt: new Date().toISOString() }))
  const now = new Date()
  lastSaved.value = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`
}

const handlePublish = async () => {
  if (!validate()) return
  errors.general = ''
  publishing.value = true
  try {
    const result = await postStore.addPost({
      title:   formData.title.trim(),
      content: formData.content,
      image:   formData.image.trim(),
      tags:    finalTags(),
    })
    if (result.success) {
      localStorage.removeItem('blog_world_draft')
      router.push(`/post/${result.post.id}`)
    } else {
      errors.general = result.error || 'Không thể đăng bài'
    }
  } catch {
    errors.general = 'Đã xảy ra lỗi. Vui lòng thử lại.'
  } finally {
    publishing.value = false
  }
}
</script>

<style scoped>
/* Tag input */
.tag-suggest-dropdown {
  position: absolute;
  top: calc(100% + 4px); left: 0; right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  z-index: 200;
  overflow: hidden;
  max-height: 260px;
  overflow-y: auto;
}

.tag-suggest-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  cursor: pointer;
  transition: background .1s;
}
.tag-suggest-item:hover,
.tag-suggest-item.highlighted {
  background: rgba(64,93,230,.07);
}

.tag-suggest-name {
  font-size: .83rem;
  font-weight: 600;
  color: var(--text-primary);
}

.tag-suggest-count {
  font-size: .72rem;
  color: var(--text-muted);
  background: var(--border);
  padding: 1px 7px;
  border-radius: 12px;
}

/* Tag pills */
.tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px 2px 10px;
  border-radius: 999px;
  background: rgba(64,93,230,.1);
  color: var(--primary);
  font-size: .78rem;
  font-weight: 600;
}

.tag-pill-remove {
  background: none; border: none; padding: 0;
  color: var(--primary); cursor: pointer; font-size: .9rem; line-height: 1;
  margin-left: 2px;
}
.tag-pill-remove:hover { color: #E1306C; }
</style>
