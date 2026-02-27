<template>
  <div class="smart-search-wrap" ref="searchWrapRef" v-click-outside="closeDropdown">
    <!-- Input box -->
    <div class="search-input-box position-relative">
      <i class="bi bi-search search-icon"></i>
      <input
        type="text"
        class="form-control"
        placeholder="Tìm kiếm bài viết, mọi người..."
        v-model="searchQuery"
        @focus="isFocused = true"
        @input="handleInput"
        @keydown.enter="goToSearchResults"
      >
      <button v-if="searchQuery" class="clear-btn" @click="clearSearch">
        <i class="bi bi-x-circle-fill"></i>
      </button>
    </div>

    <!-- Dropdown Results -->
    <div v-if="isFocused && searchQuery.trim().length > 0" class="search-dropdown shadow-lg rounded-3">
      <!-- Loading State -->
      <div v-if="isLoading" class="p-4 text-center text-muted">
        <span class="spinner-border spinner-border-sm me-2"></span>Đang tìm kiếm...
      </div>
      
      <!-- Results State -->
      <div v-else>
        <!-- Tabs -->
        <div class="d-flex border-bottom px-2">
          <button 
            v-for="tab in tabs" :key="tab.id"
            class="search-tab-btn"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="search-results-viewport custom-scroll">
          
          <!-- TAB: TAB_POSTS -->
          <div v-show="activeTab === 'posts'">
            <div v-if="filteredPosts.length === 0" class="p-4 text-center text-muted text-sm">
              Không tìm thấy bài viết nào
            </div>
            <div v-else class="list-group list-group-flush">
              <RouterLink
                v-for="post in filteredPosts.slice(0, 5)" :key="post.id"
                :to="`/post/${post.id}`"
                class="list-group-item list-group-item-action d-flex flex-column gap-1 py-2 px-3 border-0"
                @click="closeDropdown"
              >
                <div class="fw-semibold text-truncate text-sm" style="color: var(--text-primary)">
                  <i class="bi bi-file-text me-2 text-muted"></i>{{ post.title }}
                </div>
                <div class="text-xs text-muted">bởi {{ post.authorName }}</div>
              </RouterLink>
            </div>
          </div>

          <!-- TAB: TAB_USERS -->
          <div v-show="activeTab === 'users'">
            <div v-if="filteredUsers.length === 0" class="p-4 text-center text-muted text-sm">
              Không tìm thấy người dùng
            </div>
            <div v-else class="list-group list-group-flush">
              <RouterLink
                v-for="u in filteredUsers.slice(0, 5)" :key="u.id"
                :to="`/user/${u.id}`"
                class="list-group-item list-group-item-action d-flex align-items-center gap-2 py-2 px-3 border-0"
                @click="closeDropdown"
              >
                <img :src="u.avatar" class="avatar avatar-sm avatar-ring border-0" style="width: 32px; height: 32px" alt="">
                <div class="d-flex flex-column">
                  <span class="fw-semibold text-sm lh-1 mb-1" style="color: var(--text-primary)">{{ u.name }}</span>
                  <span class="text-xs text-muted lh-1 overflow-hidden" style="max-width: 200px; text-overflow: ellipsis; white-space: nowrap;">
                    {{ u.bio || '@' + u.email.split('@')[0] }}
                  </span>
                </div>
              </RouterLink>
            </div>
          </div>

          <!-- TAB: TAB_TAGS -->
          <div v-show="activeTab === 'tags'">
            <div v-if="filteredTags.length === 0" class="p-4 text-center text-muted text-sm">
              Không tìm thấy chủ đề
            </div>
            <div v-else class="d-flex flex-wrap gap-2 p-3">
              <RouterLink
                v-for="tag in filteredTags.slice(0, 10)" :key="tag"
                :to="`/search?q=%23${tag}`"
                class="badge rounded-pill fw-semibold text-decoration-none px-3 py-2"
                style="background: var(--bg-card); color: var(--primary); border: 1px solid var(--border);"
                @click="closeDropdown"
              >
                #{{ tag }}
              </RouterLink>
            </div>
          </div>

        </div>

        <div class="border-top p-2 text-center bg-light-soft" style="border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;">
          <button class="btn btn-link text-decoration-none fw-bold text-sm w-100" @click="goToSearchResults">
            Xem tất cả kết quả cho "{{ searchQuery }}"
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../stores/posts'
import { STORAGE_KEYS } from '../utils/constants'

// Note: v-click-outside logic inside script for simplicity
const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = function(event) {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event)
      }
    }
    document.body.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.body.removeEventListener('click', el.clickOutsideEvent)
  }
}

const router = useRouter()
const postStore = usePostStore()

const searchQuery = ref('')
const isFocused = ref(false)
const isLoading = ref(false)
let debounceTimer = null

const activeTab = ref('posts')
const tabs = [
  { id: 'posts', label: 'Bài viết' },
  { id: 'users', label: 'Mọi người' },
  { id: 'tags',  label: 'Chủ đề' }
]

const usersList = ref([])
onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS)
    if (raw) usersList.value = JSON.parse(raw)
  } catch(e){}
})

const handleInput = () => {
  isLoading.value = true
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    isLoading.value = false
  }, 300)
}

const clearSearch = () => {
  searchQuery.value = ''
  isFocused.value = false
}

const closeDropdown = () => {
  isFocused.value = false
}

const goToSearchResults = () => {
  if (!searchQuery.value.trim()) return
  closeDropdown()
  router.push(`/search?q=${encodeURIComponent(searchQuery.value.trim())}`)
}

// Derived Filters
const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  return postStore.allPosts.filter(p => 
    (p.title || '').toLowerCase().includes(q) || 
    (p.content || '').toLowerCase().includes(q)
  )
})

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  return usersList.value.filter(u => 
    (u.name || '').toLowerCase().includes(q) ||
    (u.email || '').toLowerCase().includes(q) ||
    (u.bio || '').toLowerCase().includes(q)
  )
})

const filteredTags = computed(() => {
  const q = searchQuery.value.replace(/^#/, '').trim().toLowerCase()
  if (!q) return []
  const allTags = new Set()
  postStore.allPosts.forEach(p => {
    if (p.tags) p.tags.forEach(t => allTags.add(t.toLowerCase()))
    if (p.mood) allTags.add(p.mood.toLowerCase())
  })
  return Array.from(allTags).filter(t => t.includes(q))
})
</script>

<style scoped>
.smart-search-wrap {
  position: relative;
  width: 100%;
  max-width: 450px;
}

.search-input-box input {
  padding-left: 2.5rem;
  padding-right: 2.5rem;
  border-radius: 20px;
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-primary);
  font-size: 0.95rem;
}

.search-input-box input:focus {
  background-color: var(--bg);
  box-shadow: 0 0 0 0.25rem rgba(64, 93, 230, 0.15);
  border-color: var(--primary);
}

.search-icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.clear-btn {
  position: absolute;
  top: 50%;
  right: 0.75rem;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-muted);
  padding: 0;
  cursor: pointer;
  display: flex;
}
.clear-btn:hover { color: var(--text-primary); }

.search-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border);
  z-index: 1050;
  display: flex;
  flex-direction: column;
}

.search-tab-btn {
  flex: 1;
  background: none;
  border: none;
  padding: 10px 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}
.search-tab-btn:hover { color: var(--text-primary); }
.search-tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.search-results-viewport {
  max-height: 350px;
  overflow-y: auto;
}

.list-group-item {
  background-color: transparent;
  transition: background-color 0.15s;
}
.list-group-item:hover {
  background-color: var(--hover-bg);
}

.bg-light-soft {
  background-color: var(--hover-bg);
}
</style>
