<template>
  <AppLayout>
    <div class="post-card p-4 p-md-5">
      <div class="d-flex align-items-center gap-3 mb-4">
        <RouterLink to="/" class="nav-icon-btn"><i class="bi bi-arrow-left"></i></RouterLink>
        <h4 class="fw-extrabold mb-0" style="color: var(--text-primary)">Viết bài mới</h4>
      </div>

      <!-- Active Challenge Prompt -->
      <div v-if="activeChallenge" class="alert mb-4 position-relative p-3 p-md-4 rounded-4" style="background: rgba(64,93,230,0.05); border: 1px solid rgba(64,93,230,0.2);">
        <button type="button" class="btn-close position-absolute top-0 end-0 m-3" @click="challengeId = ''" title="Hủy tham gia"></button>
        <div class="d-flex align-items-start gap-3">
          <div class="flex-shrink-0 mt-1 d-none d-sm-block">
            <i class="bi bi-stars text-primary fs-3"></i>
          </div>
          <div>
            <div class="fw-bold text-sm text-uppercase mb-1" style="letter-spacing:0.05em; color:var(--primary)">
              Đang tham gia thử thách
            </div>
            <h5 class="fw-bold mb-2">{{ activeChallenge.title }}</h5>
            <p class="text-sm text-muted mb-2 lh-base">{{ activeChallenge.desc }}</p>
            <span class="badge rounded-pill text-xs px-2 py-1" style="background: var(--primary); color:#fff">
              Phần thưởng tag: #{{ activeChallenge.rewardTag }}
            </span>
          </div>
        </div>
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

      <!-- Series Selection & Mood Selection -->
      <div class="row g-3 mb-4">
        <div class="col-md-7">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">
             <i class="bi bi-collection" style="color:var(--primary)"></i> Series bài viết (Tùy chọn)
          </label>
          <div class="d-flex align-items-center gap-2">
            <select v-if="!isCreatingSeries" v-model="formData.seriesId" class="form-select" style="border-radius:var(--radius); border-color:var(--border);">
              <option value="">Không thuộc series nào</option>
              <option v-for="s in seriesStore.mySeries" :key="s.id" :value="s.id">{{ s.title }}</option>
            </select>
            <input v-else type="text" v-model="newSeriesTitle" class="form-control" placeholder="Tên series mới..." 
              style="border-radius:var(--radius); border-color:var(--border);">
            <button class="btn btn-outline-primary" style="border-radius:var(--radius); white-space: nowrap;" @click="isCreatingSeries = !isCreatingSeries; formData.seriesId = ''">
              <i class="bi" :class="isCreatingSeries ? 'bi-x' : 'bi-plus'"></i> {{ isCreatingSeries ? 'Hủy' : 'Mới' }}
            </button>
          </div>
        </div>

        <div class="col-md-5">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">
             Cảm xúc
          </label>
          <select v-model="formData.mood" class="form-select" style="border-radius:var(--radius); border-color:var(--border);">
            <option value="">Bình thường</option>
            <option v-for="m in MOODS" :key="m.id" :value="m.id">{{ m.icon }} {{ m.label }}</option>
          </select>
        </div>
      </div>

      <!-- Tags Row -->
      <div class="row g-3 mb-4">
        <!-- Tag input with autocomplete -->
        <div class="col-md-12">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">
            Gắn thẻ (Tags) <span class="fw-normal text-muted">(nhấn Enter hoặc phẩy để thêm tag tự do)</span>
          </label>
          
          <div class="tag-input-wrapper form-control d-flex flex-wrap gap-2 align-items-center" style="border-radius: var(--radius); border: 1px solid var(--border); min-height: 48px; padding: 6px 12px;">
            <!-- Render current tags as pills inside input box -->
            <span
              v-for="tag in currentTags"
              :key="tag"
              class="tag-pill"
            >
              #{{ tag }}
              <button class="tag-pill-remove" @click.prevent="removeTag(tag)">&times;</button>
            </span>
            
            <div class="position-relative flex-grow-1" style="min-width: 150px;">
              <input
                type="text"
                v-model="tagsInput"
                ref="tagsInputEl"
                class="tag-stealth-input"
                placeholder="Thêm tag mới..."
                @input="onTagsInput"
                @keydown.down.prevent="moveDown"
                @keydown.up.prevent="moveUp"
                @keydown.enter.prevent="handleEnter"
                @keydown.188.prevent="handleEnter"  
                @keydown.escape="closeSuggest"
                @blur="closeSuggestDelayed"
                autocomplete="off"
              >
              <!-- Autocomplete dropdown -->
              <div v-if="tagSuggestions.length > 0" class="tag-suggest-dropdown shadow" style="top: 100%; left: 0; right: 0;">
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
          </div>
        </div>
      </div>

      <!-- Media URLs Row -->
      <div class="mb-4">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-secondary)">
          Ảnh đại diện bài viết (Cover) <span class="text-muted fw-normal">(tùy chọn)</span>
        </label>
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
      </div>      <!-- Rich Text Editor -->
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
import { useRoute, useRouter } from 'vue-router'
import { usePostStore } from '../stores/posts'
import { useSeriesStore } from '../stores/series'
import { useChallengeStore } from '../stores/challenges'
import { MOODS } from '../utils/constants'
import AppLayout from '../components/AppLayout.vue'
import RichEditor from '../components/RichEditor.vue'

const route     = useRoute()
const router    = useRouter()
const postStore = usePostStore()
const seriesStore = useSeriesStore()
const challengeStore = useChallengeStore()

const challengeId = ref(route.query.challenge || '')
const activeChallenge = computed(() => challengeId.value ? challengeStore.getChallengeById(challengeId.value) : null)

const publishing    = ref(false)
const lastSaved     = ref(null)
const tagsInput     = ref('')
const tagsInputEl   = ref(null)
const formData      = reactive({ title: '', content: '', image: '', spotifyUrl: '', seriesId: '', mood: '' })
const isCreatingSeries = ref(false)
const newSeriesTitle = ref('')
const errors        = reactive({ title: '', content: '', general: '' })
const tagSuggestions = ref([])
const highlightIdx   = ref(-1)

// ── Tag autocomplete v2 ────────────────────────────────────────────────────────

const currentTags = ref([]) // Holds finalized tags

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

const onTagsInput = () => {
  highlightIdx.value = -1
  const word = tagsInput.value.replace(/^#/, '').trim().toLowerCase()
  if (!word) { tagSuggestions.value = []; return }
  
  // Filter tags that start with the typed word, exclude already added ones
  tagSuggestions.value = allTagFreq.value
    .filter(t => t.name.startsWith(word) && !currentTags.value.includes(t.name))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

const handleEnter = () => {
  if (highlightIdx.value >= 0 && tagSuggestions.value[highlightIdx.value]) {
    insertTag(tagSuggestions.value[highlightIdx.value].name)
  } else {
    // Add custom typed tag
    const typed = tagsInput.value.replace(/^#/, '').replace(/,/g, '').trim().toLowerCase()
    if (typed) insertTag(typed)
  }
}

const insertTag = (tagName) => {
  if (tagName && !currentTags.value.includes(tagName)) {
    currentTags.value.push(tagName)
  }
  tagsInput.value = ''
  tagSuggestions.value = []
  highlightIdx.value   = -1
  tagsInputEl.value?.focus()
}

const removeTag = (tag) => {
  currentTags.value = currentTags.value.filter(t => t !== tag)
}

const moveDown  = () => { highlightIdx.value = Math.min(highlightIdx.value + 1, tagSuggestions.value.length - 1) }
const moveUp    = () => { highlightIdx.value = Math.max(highlightIdx.value - 1, -1) }
const closeSuggest        = () => { tagSuggestions.value = []; highlightIdx.value = -1 }
const closeSuggestDelayed = () => { setTimeout(closeSuggest, 150) }

// ── Image Upload ────────────────────────────────────────────────────────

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

// ── Validation ──────────────────────────────────────────────────────────────
const stripHtml = (html) => (html || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

const validate = () => {
  errors.title = ''; errors.content = ''
  const tTitle = (formData.title || '').trim()
  if (!tTitle)           { errors.title = 'Tiêu đề không được để trống'; return false }
  if (tTitle.length < 3) { errors.title = 'Tiêu đề phải có ít nhất 3 ký tự'; return false }
  const plain = stripHtml(formData.content || '')
  if (!plain)                           { errors.content = 'Nội dung không được để trống'; return false }
  if (plain.length < 10)                { errors.content = 'Nội dung phải có ít nhất 10 ký tự'; return false }
  return true
}

// ── Actions ─────────────────────────────────────────────────────────────────
const finalTags = () => {
  const base = currentTags.value.length > 0 ? [...currentTags.value] : ['general']
  if (activeChallenge.value && activeChallenge.value.rewardTag) {
    const hasTag = base.some(t => t.toLowerCase() === activeChallenge.value.rewardTag.toLowerCase())
    if (!hasTag) base.push(activeChallenge.value.rewardTag)
  }
  return base
}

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
    if (isCreatingSeries.value && newSeriesTitle.value.trim()) {
      const s = seriesStore.createSeries(newSeriesTitle.value.trim())
      if (s) formData.seriesId = s.id
    }

    const result = await postStore.addPost({
      title:   formData.title.trim(),
      content: formData.content,
      image:   formData.image.trim(),
      spotifyUrl: formData.spotifyUrl.trim(),
      mood:    formData.mood || '',
      seriesId: formData.seriesId || null,
      challengeId: challengeId.value || null,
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
/* Stealth Tag Input Wrapper */
.tag-input-wrapper {
  background: var(--bg-card);
  transition: border-color .15s ease-in-out;
  cursor: text;
}
.tag-input-wrapper:focus-within {
  border-color: var(--primary) !important;
  box-shadow: 0 0 0 3px rgba(64,93,230,.15);
}
.tag-stealth-input {
  border: none;
  background: transparent;
  width: 100%;
  outline: none;
  font-size: .9rem;
  color: var(--text-primary);
}
.tag-stealth-input::placeholder {
  color: var(--text-muted);
}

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
