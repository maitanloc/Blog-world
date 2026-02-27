<template>
  <AppLayout>
    <div class="row layout-max mx-auto py-4 px-3 px-md-0">
      
      <!-- Sidebar Filters (Desktop) -->
      <div class="col-md-3 d-none d-md-block">
        <div class="post-card p-4 position-sticky" style="top: 80px;">
          <h6 class="fw-bold mb-3" style="color: var(--text-primary)">Bộ Lọc Kết Quả</h6>

          <!-- Type filter -->
          <div class="mb-4">
            <label class="text-xs fw-semibold text-uppercase text-muted mb-2">Loại tìm kiếm</label>
            <div class="d-flex flex-column gap-2">
              <label class="d-flex align-items-center gap-2 cursor-pointer">
                <input type="radio" v-model="filterType" value="all" class="form-check-input mt-0">
                <span class="text-sm" :style="{ color: filterType === 'all' ? 'var(--primary)' : 'var(--text-primary)' }">Tất cả</span>
              </label>
              <label class="d-flex align-items-center gap-2 cursor-pointer">
                <input type="radio" v-model="filterType" value="posts" class="form-check-input mt-0">
                <span class="text-sm" :style="{ color: filterType === 'posts' ? 'var(--primary)' : 'var(--text-primary)' }">Bài viết</span>
              </label>
              <label class="d-flex align-items-center gap-2 cursor-pointer">
                <input type="radio" v-model="filterType" value="users" class="form-check-input mt-0">
                <span class="text-sm" :style="{ color: filterType === 'users' ? 'var(--primary)' : 'var(--text-primary)' }">Mọi người</span>
              </label>
            </div>
          </div>

          <!-- Sort filter (Only when posts are shown) -->
          <div v-show="filterType === 'all' || filterType === 'posts'" class="mb-4">
            <label class="text-xs fw-semibold text-uppercase text-muted mb-2">Sắp xếp theo ngày</label>
            <select v-model="sortOrder" class="form-select form-select-sm" style="background-color: var(--bg); border: 1px solid var(--border); color: var(--text-primary);">
              <option value="desc">Mới nhất</option>
              <option value="asc">Cũ nhất</option>
            </select>
          </div>

        </div>
      </div>

      <!-- Main Results -->
      <div class="col-md-9">
        <div class="mb-4">
          <h4 v-if="rawQuery" class="fw-bold" style="color: var(--text-primary)">
            Kết quả tìm kiếm cho: <span style="color: var(--primary);">"{{ rawQuery }}"</span>
          </h4>
          <h4 v-else class="fw-bold" style="color: var(--text-primary)">
            Khám phá BlogWorld
          </h4>
          <p class="text-muted text-sm">Khám phá bài viết và những người bạn mới</p>
        </div>

        <!-- Mobile Filter Toggles -->
        <div class="d-flex d-md-none gap-2 overflow-auto no-scrollbar mb-3 pb-1">
          <button class="btn btn-sm rounded-pill flex-shrink-0" :class="filterType === 'all' ? 'btn-primary' : 'btn-light'" @click="filterType = 'all'">Tất cả</button>
          <button class="btn btn-sm rounded-pill flex-shrink-0" :class="filterType === 'posts' ? 'btn-primary' : 'btn-light'" @click="filterType = 'posts'">Bài viết</button>
          <button class="btn btn-sm rounded-pill flex-shrink-0" :class="filterType === 'users' ? 'btn-primary' : 'btn-light'" @click="filterType = 'users'">Mọi người</button>
        </div>

        <!-- USERS SECTION -->
        <div v-if="(filterType === 'all' || filterType === 'users') && filteredUsers.length > 0" class="mb-5">
           <h6 class="fw-bold mb-3 d-flex align-items-center gap-2" style="color: var(--text-primary)">
            <i class="bi bi-people-fill text-muted"></i> Mọi người
          </h6>
          <div class="row g-3">
             <div v-for="u in filteredUsers" :key="u.id" class="col-12 col-sm-6">
                <div class="post-card p-3 d-flex align-items-center gap-3">
                  <RouterLink :to="`/user/${u.id}`" class="text-decoration-none">
                    <img :src="u.avatar" class="avatar avatar-md avatar-ring" alt="Avatar">
                  </RouterLink>
                  <div class="flex-grow-1 overflow-hidden">
                    <RouterLink :to="`/user/${u.id}`" class="text-decoration-none fw-bold text-sm d-block text-truncate" style="color: var(--text-primary)">
                      {{ u.name }}
                    </RouterLink>
                    <div class="text-xs text-muted text-truncate">{{ u.bio || 'Thành viên BlogWorld' }}</div>
                  </div>
                </div>
             </div>
          </div>
        </div>

        <!-- POSTS SECTION -->
        <div v-if="(filterType === 'all' || filterType === 'posts')">
           <h6 v-if="filterType === 'all' && filteredPosts.length > 0" class="fw-bold mb-3 d-flex align-items-center gap-2" style="color: var(--text-primary)">
            <i class="bi bi-file-earmark-text-fill text-muted"></i> Bài viết
          </h6>
          
          <div v-if="filteredPosts.length === 0 && filterType === 'posts'" class="post-card p-5 text-center text-muted">
            <i class="bi bi-search fs-1 d-block mb-3 opacity-50"></i>
            <p class="mb-0">Không tìm thấy bài viết nào chứa từ khóa này.</p>
          </div>

          <PostList :posts="filteredPosts" :loading="false" />
        </div>

        <!-- NO RESULTS AT ALL -->
        <div v-if="filteredUsers.length === 0 && filteredPosts.length === 0 && filterType === 'all'" class="post-card p-5 text-center text-muted mt-4">
          <i class="bi bi-emoji-frown fs-1 d-block mb-3 opacity-50"></i>
          <h5 class="fw-bold">Không có kết quả</h5>
          <p class="mb-0">Thử tìm kiếm với một từ khóa khác ngắn hơn hoặc phổ biến hơn xem sao.</p>
        </div>

      </div>

    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { usePostStore } from '../stores/posts'
import { STORAGE_KEYS } from '../utils/constants'
import AppLayout from '../components/AppLayout.vue'
import PostList from '../components/PostList.vue'

const route = useRoute()
const postStore = usePostStore()

const rawQuery = ref('')
const filterType = ref('all') // all, posts, users
const sortOrder = ref('desc') // desc, asc
const allUsers = ref([])

onMounted(() => {
  rawQuery.value = route.query.q || ''
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS)
    if (raw) allUsers.value = JSON.parse(raw)
  } catch(e){}
})

watch(() => route.query.q, (newQ) => {
  rawQuery.value = newQ || ''
})

const filteredUsers = computed(() => {
  const q = rawQuery.value.trim().toLowerCase()
  if (!q) return allUsers.value.slice(0, 10) // Show top 10 as Explore if empty query
  return allUsers.value.filter(u => 
    (u.name || '').toLowerCase().includes(q) ||
    (u.email || '').toLowerCase().includes(q) ||
    (u.bio || '').toLowerCase().includes(q)
  )
})

const filteredPosts = computed(() => {
  let q = rawQuery.value.trim().toLowerCase()
  let isHashtagSearch = false
  
  if (q.startsWith('%23') || q.startsWith('#')) {
    isHashtagSearch = true
    q = q.replace(/^(%23|#)/, '')
  }

  // If query is empty, we just show all posts (like Explore feed)
  let results = []
  if (!q) {
    results = [...postStore.allPosts]
  } else {
    results = postStore.allPosts.filter(p => {
      if (isHashtagSearch) {
        // strict exact match substring in tags array or mood
        const inTags = (p.tags || []).some(t => t.toLowerCase() === q)
        const inMood = p.mood && p.mood.toLowerCase() === q
        return inTags || inMood
      } else {
        return (p.title || '').toLowerCase().includes(q) || 
               (p.content || '').toLowerCase().includes(q)
      }
    })
  }

  // sort
  if (sortOrder.value === 'desc') {
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } else {
    results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  }

  return results
})
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.form-check-input { width: 1.2rem; height: 1.2rem; }
.form-check-input:checked { background-color: var(--primary); border-color: var(--primary); }
</style>
