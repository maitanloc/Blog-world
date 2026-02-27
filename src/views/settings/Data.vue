<template>
  <div class="post-card p-4 p-md-5">
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-database-fill me-2" style="color: var(--primary)"></i>Dữ liệu & Xuất
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Quản lý và tải về dữ liệu cá nhân của bạn.</p>
    </div>

    <!-- Export data -->
    <div class="data-card mb-3 p-4 rounded-3 d-flex align-items-center gap-3" style="border: 1px solid var(--border); background: var(--bg);">
      <div class="data-icon-wrap flex-shrink-0">
        <i class="bi bi-file-earmark-arrow-down-fill"></i>
      </div>
      <div class="flex-grow-1">
        <div class="fw-bold mb-1" style="color: var(--text-primary)">Xuất toàn bộ bài viết</div>
        <div class="text-xs" style="color: var(--text-muted)">Tải xuống tất cả bài viết và bình luận của bạn dưới dạng JSON.</div>
      </div>
      <button class="btn btn-primary rounded-pill px-3 fw-semibold d-flex align-items-center gap-2 flex-shrink-0" @click="exportPosts">
        <i class="bi bi-download"></i>Xuất
      </button>
    </div>

    <div class="data-card mb-4 p-4 rounded-3 d-flex align-items-center gap-3" style="border: 1px solid var(--border); background: var(--bg);">
      <div class="data-icon-wrap flex-shrink-0">
        <i class="bi bi-person-vcard-fill"></i>
      </div>
      <div class="flex-grow-1">
        <div class="fw-bold mb-1" style="color: var(--text-primary)">Xuất thông tin tài khoản</div>
        <div class="text-xs" style="color: var(--text-muted)">Email, ngày tạo, cài đặt, danh sách bookmark.</div>
      </div>
      <button class="btn btn-primary rounded-pill px-3 fw-semibold d-flex align-items-center gap-2 flex-shrink-0" @click="exportProfile">
        <i class="bi bi-download"></i>Xuất
      </button>
    </div>

    <hr style="border-color: var(--border)">

    <!-- Clear history -->
    <div class="settings-section-title mt-4 mb-3">
      <i class="bi bi-trash3-fill me-2"></i>Xóa lịch sử
    </div>

    <div class="d-flex flex-column gap-2">
      <div class="data-card p-3 rounded-3 d-flex align-items-center gap-3" style="border: 1px solid var(--border); background: var(--bg);">
        <i class="bi bi-clock-history fs-5 flex-shrink-0" style="color: var(--text-muted); width: 22px;"></i>
        <div class="flex-grow-1">
          <div class="fw-semibold text-sm" style="color: var(--text-primary)">Lịch sử tìm kiếm</div>
          <div class="text-xs" style="color: var(--text-muted)">Xóa các từ khóa đã tìm</div>
        </div>
        <button class="btn btn-light btn-sm rounded-pill px-3 fw-semibold" @click="clearSearch">
          <i class="bi bi-x-circle me-1"></i>Xóa
        </button>
      </div>

      <div class="data-card p-3 rounded-3 d-flex align-items-center gap-3" style="border: 1px solid var(--border); background: var(--bg);">
        <i class="bi bi-eye-fill fs-5 flex-shrink-0" style="color: var(--text-muted); width: 22px;"></i>
        <div class="flex-grow-1">
          <div class="fw-semibold text-sm" style="color: var(--text-primary)">Story đã xem</div>
          <div class="text-xs" style="color: var(--text-muted)">Xóa nhật ký story đã xem qua</div>
        </div>
        <button class="btn btn-light btn-sm rounded-pill px-3 fw-semibold" @click="clearStoryHistory">
          <i class="bi bi-x-circle me-1"></i>Xóa
        </button>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="sfade">
      <div v-if="toast" class="mt-3 alert py-2 text-sm fw-semibold" style="background: rgba(111,207,151,.1); color: #27ae60; border: 1px solid rgba(111,207,151,.3); border-radius: 12px;">
        <i class="bi bi-check-circle-fill me-2"></i>{{ toast }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { usePostStore } from '../../stores/posts'
import { useAuthStore } from '../../stores/auth'

const postStore = usePostStore()
const authStore = useAuthStore()
const toast = ref('')

const showToast = (msg) => {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 3000)
}

const exportPosts = () => {
  const myPosts = postStore.posts.filter(p => String(p.authorId) === String(authStore.user?.id))
  const blob = new Blob([JSON.stringify(myPosts, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = 'blog-world-posts.json'
  a.click()
  URL.revokeObjectURL(url)
  showToast('Đã xuất bài viết thành công!')
}

const exportProfile = () => {
  const data = {
    user:      authStore.user,
    settings:  JSON.parse(localStorage.getItem('blog_world_settings') || '{}'),
    bookmarks: JSON.parse(localStorage.getItem('blog_world_user_data') || '{}'),
    exported:  new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = 'blog-world-profile.json'
  a.click()
  URL.revokeObjectURL(url)
  showToast('Đã xuất thông tin tài khoản!')
}

const clearSearch = () => {
  localStorage.removeItem('blog_world_search_history')
  showToast('Đã xóa lịch sử tìm kiếm!')
}

const clearStoryHistory = () => {
  localStorage.removeItem('blog_world_story_seen')
  showToast('Đã xóa nhật ký story!')
}
</script>

<style scoped>
.data-icon-wrap {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: rgba(64,93,230,.1);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}
.settings-section-title {
  font-weight: 700;
  font-size: .875rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}
.sfade-enter-active, .sfade-leave-active { transition: opacity .3s; }
.sfade-enter-from, .sfade-leave-to { opacity: 0; }
</style>
