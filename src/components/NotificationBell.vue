<template>
  <div class="position-relative">
    <!-- Bell Button -->
    <button
      class="nav-icon-btn position-relative"
      @click="toggleDropdown"
      :aria-label="`Thông báo (${unreadCount} chưa đọc)`"
      id="notif-bell-btn"
    >
      <i class="bi bi-bell-fill"></i>
      <span v-if="unreadCount > 0" class="notif-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
    </button>

    <!-- Dropdown -->
    <transition name="notif-fade">
      <div v-if="open" class="notif-dropdown shadow" @click.stop>
        <!-- Header -->
        <div class="notif-header d-flex align-items-center justify-content-between px-3 py-2">
          <span class="fw-bold text-sm" style="color: var(--text-primary)">Thông báo</span>
          <div class="d-flex gap-2">
            <button v-if="unreadCount > 0" class="btn btn-link btn-sm p-0 text-xs fw-semibold" style="color: var(--primary);" @click="markAllRead">
              Đánh dấu tất cả đã đọc
            </button>
            <button class="btn btn-link btn-sm p-0 text-xs" style="color: var(--text-muted);" @click="open = false">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <!-- Activity List -->
        <div class="notif-list" ref="listEl">
          <div v-if="activities.length === 0" class="text-center py-5" style="color: var(--text-muted);">
            <i class="bi bi-bell-slash fs-3 d-block mb-2 opacity-50"></i>
            <span class="text-xs">Không có thông báo nào</span>
          </div>

          <div
            v-for="act in activities"
            :key="act.id"
            class="notif-item d-flex align-items-start gap-3 px-3 py-3"
            :class="{ unread: !act.read }"
            @click="handleClick(act)"
          >
            <!-- Avatar + icon -->
            <div class="position-relative flex-shrink-0">
              <img
                :src="act.fromUserAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(act.fromUserName || 'U')}&background=405DE6&color=fff`"
                class="avatar avatar-sm avatar-ring"
                :alt="act.fromUserName"
              >
              <span class="notif-type-icon">{{ act.icon }}</span>
            </div>

            <!-- Content -->
            <div class="flex-grow-1 min-w-0">
              <p class="mb-0 text-xs lh-lg" style="color: var(--text-secondary);">
                <strong style="color: var(--text-primary)">{{ act.fromUserName }}</strong>
                {{ typeText(act.type) }}
                <span v-if="act.postTitle" class="fw-semibold" style="color: var(--primary)">"{{ truncate(act.postTitle, 30) }}"</span>
              </p>
              <span class="text-xs" style="color: var(--text-muted)">{{ timeAgo(act.createdAt) }}</span>
            </div>

            <!-- Unread dot -->
            <span v-if="!act.read" class="unread-dot flex-shrink-0 mt-1"></span>

            <!-- Dismiss -->
            <button class="btn p-0 opacity-0 notif-dismiss" @click.stop="dismiss(act.id)">
              <i class="bi bi-x text-xs" style="color: var(--text-muted)"></i>
            </button>
          </div>
        </div>

        <!-- Friend Requests Panel -->
        <div v-if="pendingRequests.length > 0" class="border-top px-3 py-2">
          <p class="text-xs fw-bold mb-2" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em;">Lời mời kết bạn</p>
          <div v-for="req in pendingRequests" :key="req.from" class="d-flex align-items-center gap-2 mb-2">
            <img
              :src="getUserAvatar(req.from)"
              class="avatar avatar-xs avatar-ring flex-shrink-0"
              :alt="getUserName(req.from)"
            >
            <span class="text-xs fw-semibold flex-grow-1" style="color: var(--text-primary)">{{ getUserName(req.from) }}</span>
            <button class="btn btn-primary btn-xs rounded-pill px-2 py-0 text-xs fw-semibold" @click="accept(req.from)">Chấp nhận</button>
            <button class="btn btn-light btn-xs rounded-pill px-2 py-0 text-xs" @click="reject(req.from)">Từ chối</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Backdrop -->
    <div v-if="open" class="notif-backdrop" @click="open = false"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '../stores/notifications'
import { useUserStore } from '../stores/user'
import { useAuthStore } from '../stores/auth'

const notifStore = useNotificationStore()
const userStore  = useUserStore()
const authStore  = useAuthStore()
const router     = useRouter()
const open       = ref(false)
const listEl     = ref(null)

const activities     = computed(() => notifStore.activities.slice(0, 30))
const unreadCount    = computed(() => notifStore.unreadCount)
const pendingRequests = computed(() => authStore.isAuthenticated ? userStore.getPendingRequests() : [])

const toggleDropdown = () => { open.value = !open.value }
const markAllRead    = () => { notifStore.markAllActivitiesRead() }
const dismiss        = (id) => { notifStore.dismissActivity(id) }

const typeText = (type) => ({
  like:           'đã thích bài viết',
  comment:        'đã bình luận bài viết',
  reply:          'đã trả lời bình luận về',
  share:          'đã chia sẻ bài viết',
  friend_request: 'muốn kết bạn với bạn',
  friend_accept:  'đã chấp nhận lời kết bạn',
}[type] || 'đã tương tác với bạn')

const handleClick = (act) => {
  notifStore.markActivityRead(act.id)
  open.value = false
  if (act.postId) router.push(`/post/${act.postId}`)
  else if (act.fromUserId) router.push(`/user/${act.fromUserId}`)
}

const getUserName   = (id) => userStore.getUserInfo(id)?.name || 'Người dùng'
const getUserAvatar = (id) => userStore.getUserInfo(id)?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(getUserName(id))}&background=405DE6&color=fff`

const accept = (fromId) => {
  userStore.acceptFriendRequest(fromId)
  notifStore.addNotification(`Bạn và ${getUserName(fromId)} đã trở thành bạn bè!`, 'success')
}
const reject = (fromId) => { userStore.rejectFriendRequest(fromId) }

const truncate = (str, n) => (str && str.length > n) ? str.slice(0, n) + '...' : str

const timeAgo = (dt) => {
  if (!dt) return ''
  const s = (Date.now() - new Date(dt)) / 1000
  if (s < 60)    return 'Vừa xong'
  if (s < 3600)  return `${Math.floor(s/60)} phút trước`
  if (s < 86400) return `${Math.floor(s/3600)} giờ trước`
  const d = Math.floor(s/86400)
  return d < 30 ? `${d} ngày trước` : new Date(dt).toLocaleDateString('vi-VN')
}

// Close on ESC
const onKey = (e) => { if (e.key === 'Escape') open.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.notif-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 360px;
  max-width: 95vw;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  z-index: 1100;
  overflow: hidden;
}

.notif-backdrop {
  position: fixed; inset: 0; z-index: 1099;
}

.notif-header {
  border-bottom: 1px solid var(--border);
}

.notif-list {
  max-height: 380px;
  overflow-y: auto;
}

.notif-item {
  cursor: pointer;
  transition: background 0.12s;
  border-bottom: 1px solid var(--border);
}
.notif-item:last-child { border-bottom: none; }
.notif-item:hover { background: rgba(64,93,230,0.04); }
.notif-item.unread { background: rgba(64,93,230,0.06); }

.notif-badge {
  position: absolute;
  top: -4px; right: -4px;
  background: #E1306C;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 16px; height: 16px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  padding: 0 3px;
  border: 2px solid var(--bg-card);
  line-height: 1;
}

.notif-type-icon {
  position: absolute;
  bottom: -2px; right: -4px;
  font-size: 0.75rem;
  line-height: 1;
}

.unread-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--primary);
  flex-shrink: 0;
}

.notif-item:hover .notif-dismiss { opacity: 1 !important; }

/* Animations */
.notif-fade-enter-active, .notif-fade-leave-active { transition: opacity .15s, transform .15s; }
.notif-fade-enter-from, .notif-fade-leave-to { opacity: 0; transform: translateY(-8px); }

.btn-xs { font-size: 0.7rem; padding: 2px 8px !important; }

.avatar-xs { width: 28px !important; height: 28px !important; }
</style>
