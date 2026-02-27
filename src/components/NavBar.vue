<template>
  <nav class="navbar sticky-top">
    <div class="container-fluid layout-max d-flex align-items-center gap-3 px-3 px-md-4">

      <!-- Logo -->
      <RouterLink class="navbar-brand me-0 me-md-2" to="/">
        <i class="bi bi-camera2 fs-4 me-1"></i>BlogWorld
      </RouterLink>

      <!-- Search (center, desktop) -->
      <div class="search-wrap d-none d-md-block mx-auto flex-grow-1 d-flex justify-content-center">
        <SmartSearch />
      </div>

      <!-- Right Actions -->
      <div class="d-flex align-items-center gap-1 gap-sm-2 ms-auto ms-md-0">

        <!-- Home icon (mobile) -->
        <RouterLink to="/" class="nav-icon-btn d-md-none" :class="{ active: $route.path === '/' }">
          <i class="bi bi-house-fill"></i>
        </RouterLink>

        <!-- 🌙 Theme Toggle -->
        <button
          class="nav-icon-btn theme-toggle"
          :title="themeStore.isDark ? 'Chuyển sáng' : 'Chuyển tối'"
          @click="themeStore.toggle()"
          :aria-label="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          <span class="toggle-icon-wrap">
            <i class="bi bi-moon-stars-fill moon-icon" :class="{ active: themeStore.isDark }"></i>
            <i class="bi bi-sun-fill sun-icon"  :class="{ active: !themeStore.isDark }"></i>
          </span>
        </button>

        <!-- Write button (logged in) -->
        <template v-if="authStore.isAuthenticated">
          <RouterLink to="/create" class="btn btn-primary btn-sm rounded-pill fw-semibold d-none d-sm-flex align-items-center gap-2 px-3">
            <i class="bi bi-pencil-square"></i>
            <span>Viết bài</span>
          </RouterLink>
          <RouterLink to="/create" class="nav-icon-btn d-sm-none">
            <i class="bi bi-pencil-square"></i>
          </RouterLink>

          <!-- Direct Message (Trạm Thư) -->
          <RouterLink to="/messages" class="nav-icon-btn position-relative" title="Trạm thư / Tin nhắn">
            <i class="bi" :class="$route.path === '/messages' ? 'bi-send-fill text-primary' : 'bi-send'"></i>
            <span v-if="unreadMessages > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem; padding: 0.25rem 0.4rem;">
              {{ unreadMessages > 99 ? '99+' : unreadMessages }}
              <span class="visually-hidden">tin nhắn chưa đọc</span>
            </span>
          </RouterLink>

          <!-- Notification -->
          <NotificationDropdown />

          <!-- User Avatar Dropdown -->
          <div class="dropdown">
            <button
              class="btn p-0 border-0 d-flex align-items-center"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <img
                :src="authStore.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user?.name || 'U')}&background=405DE6&color=fff`"
                class="avatar avatar-sm avatar-ring"
                alt="My Avatar"
              >
            </button>
            <ul class="dropdown-menu dropdown-menu-end mt-2" style="min-width: 200px;">
              <li class="px-3 py-2 border-bottom">
                <div class="fw-semibold text-sm">{{ authStore.user?.name }}</div>
                <div class="text-xs" style="color: var(--text-muted)">{{ authStore.user?.email }}</div>
              </li>
              <li>
                <RouterLink class="dropdown-item d-flex align-items-center gap-2 py-2" to="/profile">
                  <i class="bi bi-person"></i> Trang cá nhân
                </RouterLink>
              </li>
              <li>
                <RouterLink class="dropdown-item d-flex align-items-center gap-2 py-2" to="/settings">
                  <i class="bi bi-gear"></i> Cài đặt tài khoản
                </RouterLink>
              </li>
              <li><hr class="dropdown-divider my-1"></li>
              <li>
                <button class="dropdown-item d-flex align-items-center gap-2 py-2 text-danger" @click="handleLogout">
                  <i class="bi bi-box-arrow-right"></i> Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </template>

        <!-- Guest -->
        <template v-else>
          <RouterLink to="/login" class="btn btn-light btn-sm rounded-pill fw-semibold d-none d-sm-inline-block px-3">Đăng nhập</RouterLink>
          <RouterLink to="/register" class="btn btn-primary btn-sm rounded-pill fw-semibold px-3">Đăng ký</RouterLink>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore }  from '../stores/auth'
import { usePostStore }  from '../stores/posts'
import { useThemeStore } from '../stores/theme'
import { useChatStore } from '../stores/chat'
import NotificationDropdown from './NotificationBell.vue'
import SmartSearch from './SmartSearch.vue'

const authStore  = useAuthStore()
const postStore  = usePostStore()
const themeStore = useThemeStore()
const chatStore = useChatStore()
const router     = useRouter()

const unreadMessages = computed(() => {
  if (!authStore.user) return 0
  return chatStore.unreadCount(authStore.user.id)
})

const handleLogout = () => {
  authStore.logout()
  postStore.setSearch('')
  router.push('/login')
}
</script>

<style scoped>
/* Theme toggle button */
.theme-toggle {
  position: relative;
  width: 36px;
  height: 36px;
  overflow: hidden;
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 50%;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.2s ease;
}
.theme-toggle:hover {
  background-color: var(--hover-bg);
  border-color: var(--primary);
}

.toggle-icon-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.moon-icon,
.sun-icon {
  position: absolute;
  font-size: 1rem;
  transition: opacity .25s ease, transform .3s cubic-bezier(.22,1,.36,1);
}

/* Moon: hidden in light mode, visible in dark */
.moon-icon {
  opacity: 0;
  transform: rotate(-30deg) scale(.6);
  color: #a78bfa;
}
.moon-icon.active {
  opacity: 1;
  transform: rotate(0deg) scale(1);
}

/* Sun: visible in light mode, hidden in dark */
.sun-icon {
  opacity: 1;
  transform: rotate(0deg) scale(1);
  color: #F59E0B;
}
.sun-icon.active {
  opacity: 0;
  transform: rotate(30deg) scale(.6);
}
</style>
