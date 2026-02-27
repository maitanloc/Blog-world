<template>
  <div class="sidebar-sticky">

    <!-- Join Community Card (guest only) -->
    <div v-if="!authStore.isAuthenticated" class="sidebar-card mb-3 text-center overflow-hidden position-relative" style="background: var(--brand-gradient);">
      <div class="position-relative z-1 py-2">
        <h5 class="fw-bold text-white mb-2">Tham gia cộng đồng</h5>
        <p class="text-sm mb-3" style="color: rgba(255,255,255,0.8);">
          Đăng ký để đọc, chia sẻ và kết nối với hàng ngàn người dùng.
        </p>
        <RouterLink to="/register" class="btn btn-light fw-bold rounded-pill w-100 mb-2" style="color: var(--primary)">
          Tạo tài khoản
        </RouterLink>
        <RouterLink to="/login" class="btn btn-link text-white text-decoration-none fw-semibold text-sm w-100">
          Đã có tài khoản? Đăng nhập
        </RouterLink>
      </div>
    </div>

    <!-- Daily Challenge -->
    <div class="sidebar-card mb-3 position-relative overflow-hidden" style="border: 1px solid var(--primary);">
      <div class="position-absolute top-0 start-0 w-100 h-100" style="background: rgba(64, 93, 230, 0.05); z-index: 0"></div>
      <div class="position-relative z-1">
        <div class="d-flex align-items-center gap-2 mb-2" style="color: var(--primary); font-weight: 800; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em;">
          <i class="bi bi-stars"></i> Thử thách hôm nay
        </div>
        <h6 class="fw-bold mb-2">{{ challengeStore.currentChallenge.title }}</h6>
        <p class="text-xs mb-3 text-muted lh-base">
          {{ challengeStore.currentChallenge.desc }}
        </p>
        <RouterLink :to="`/create?challenge=${challengeStore.currentChallenge.id}`" class="btn btn-sm btn-primary w-100 fw-bold rounded-pill">
          Tham gia ngay <i class="bi bi-pencil-square ms-1"></i>
        </RouterLink>
      </div>
    </div>

    <!-- 🔥 Trending Hashtags -->
    <div class="sidebar-card mb-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold text-sm mb-0" style="color: var(--text-primary)">
          <i class="bi bi-fire me-1" style="color: #F59E0B"></i>Hashtag đang xu hướng
        </h6>
      </div>
      <div v-if="trendingTags.length === 0" class="text-xs" style="color: var(--text-muted)">
        Chưa có dữ liệu.
      </div>
      <div class="d-flex flex-column gap-1">
        <button
          v-for="(tag, i) in trendingTags"
          :key="tag.name"
          class="d-flex align-items-center gap-2 px-2 py-2 rounded-3 text-decoration-none trending-tag-btn"
          @click="filterByTag(tag.name)"
        >
          <span class="rank-badge flex-shrink-0" :class="rankClass(i)">{{ i + 1 }}</span>
          <div class="flex-grow-1 text-start overflow-hidden">
            <div class="fw-semibold text-xs text-truncate" style="color: var(--text-primary)">#{{ tag.name }}</div>
            <div class="text-xs" style="color: var(--text-muted)">{{ tag.count }} bài viết</div>
          </div>
          <div class="trending-bar">
            <div class="trending-fill" :style="{ width: (tag.count / trendingTags[0].count * 100) + '%' }"></div>
          </div>
        </button>
      </div>
    </div>

    <!-- Top Contributors -->
    <div class="sidebar-card mb-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold text-sm mb-0" style="color: var(--text-primary)">Tác giả nổi bật</h6>
      </div>

      <div class="d-flex flex-column gap-3">
        <div v-for="(user, index) in topContributors" :key="user.id" class="d-flex align-items-center gap-2">
          <span class="fw-bold text-xs flex-shrink-0" style="width: 16px; color: var(--text-muted)">{{ index + 1 }}</span>
          <RouterLink :to="`/user/${user.id}`">
            <img :src="user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=405DE6&color=fff`" class="avatar avatar-sm avatar-ring flex-shrink-0" :alt="user.name">
          </RouterLink>
          <div class="flex-grow-1 overflow-hidden">
            <RouterLink :to="`/user/${user.id}`" class="text-decoration-none">
              <div class="fw-semibold text-sm text-truncate" style="color: var(--text-primary)">{{ user.name }}</div>
            </RouterLink>
            <div class="text-xs" style="color: var(--text-muted)">{{ user.count }} bài viết</div>
          </div>
        </div>
        <div v-if="topContributors.length === 0" class="text-xs" style="color: var(--text-muted)">
          Chưa có dữ liệu.
        </div>
      </div>
    </div>

    <!-- Bảng xếp hạng Top Followed -->
    <div class="sidebar-card mb-3" v-if="topFollowedUsers.length > 0">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold text-sm mb-0" style="color: var(--text-primary)">
          <i class="bi bi-star-fill me-1" style="color: #F59E0B"></i>Top Người Theo Dõi
        </h6>
      </div>

      <div class="d-flex flex-column gap-3">
        <div v-for="(user, index) in topFollowedUsers" :key="user.id" class="d-flex align-items-center gap-2">
          <span class="fw-bold text-xs flex-shrink-0" style="width: 16px; color: var(--text-muted)">{{ index + 1 }}</span>
          <RouterLink :to="`/user/${user.id}`" class="flex-shrink-0">
            <img :src="user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=405DE6&color=fff`" class="avatar avatar-sm avatar-ring border-0" :alt="user.name">
          </RouterLink>
          <div class="flex-grow-1 overflow-hidden">
            <RouterLink :to="`/user/${user.id}`" class="text-decoration-none">
              <div class="fw-semibold text-sm text-truncate" style="color: var(--text-primary)">{{ user.name }}</div>
            </RouterLink>
            <div class="text-xs text-truncate text-muted">
              {{ user.category ? user.category + ' • ' : '' }}{{ formatNumber(user.totalFollowers) }} theo dõi
            </div>
          </div>
          <RouterLink :to="`/user/${user.id}`" class="btn btn-sm btn-light fw-bold rounded-pill text-xs px-3" style="color: var(--primary)">
            Xem
          </RouterLink>
        </div>
      </div>
    </div>
    <div class="sidebar-card mb-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold text-sm mb-0" style="color: var(--text-primary)">
          Lọc theo cảm xúc
        </h6>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button
          v-for="m in MOODS"
          :key="m.id"
          class="btn btn-sm rounded-pill fw-bold text-xs d-inline-flex align-items-center gap-1"
          :style="{
            backgroundColor: postStore.activeMood === m.id ? m.color : m.bg,
            color: postStore.activeMood === m.id ? '#fff' : m.color,
            border: `1px solid ${m.color}40`,
            transition: 'all 0.2s'
          }"
          @click="postStore.setMoodFilter(m.id); router.push('/')"
        >
          {{ m.icon }} {{ m.label }}
        </button>
      </div>
    </div>

    <!-- Footer -->
    <div class="text-xs px-1" style="color: var(--text-muted); line-height: 1.8;">
      &copy; {{ new Date().getFullYear() }} Blog World &nbsp;&bull;&nbsp;
      <a href="#" class="text-reset text-decoration-none hover-underline">Điều khoản</a> &nbsp;&bull;&nbsp;
      <a href="#" class="text-reset text-decoration-none hover-underline">Quyền riêng tư</a>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { usePostStore } from '../stores/posts'
import { useChallengeStore } from '../stores/challenges'
import { useFollowStore } from '../stores/follow'
import { useRouter } from 'vue-router'
import { MOODS, STORAGE_KEYS } from '../utils/constants'
import { formatNumber } from '../utils/formatters'

const authStore = useAuthStore()
const postStore = usePostStore()
const challengeStore = useChallengeStore()
const followStore = useFollowStore()
const router    = useRouter()

// Trending hashtags - computed from real post data
const trendingTags = computed(() => {
  const freq = {}
  const posts = postStore.allPosts || []
  for (const post of posts) {
    for (const tag of (post.tags || [])) {
      const t = tag.toLowerCase().trim()
      if (t && t !== 'general') freq[t] = (freq[t] || 0) + 1
    }
  }
  return Object.entries(freq)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
})

// Top contributors from real post data
const topContributors = computed(() => {
  const map = {}
  for (const post of (postStore.allPosts || [])) {
    if (!map[post.authorId]) {
      map[post.authorId] = {
        id: post.authorId,
        name: post.authorName,
        avatar: post.authorAvatar || '',
        count: 0,
      }
    }
    map[post.authorId].count++
  }
  return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5)
})

// Top Followed Users
const topFollowedUsers = computed(() => {
  let allUsers = []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS)
    if (raw) allUsers = JSON.parse(raw)
  } catch(e){}

  const usersWithFollowers = allUsers.map(u => {
    const realFollowers = followStore.getFollowers(u.id).length
    const total = realFollowers + (u.baseFollowers || 0)
    return { ...u, totalFollowers: total }
  })

  // Sort descending by total followers
  usersWithFollowers.sort((a, b) => b.totalFollowers - a.totalFollowers)

  // Filter out current logged in user and take top 5
  if (authStore.user) {
    return usersWithFollowers.filter(u => u.id !== authStore.user.id).slice(0, 5)
  }
  return usersWithFollowers.slice(0, 5)
})

const rankClass = (i) => {
  if (i === 0) return 'rank-gold'
  if (i === 1) return 'rank-silver'
  if (i === 2) return 'rank-bronze'
  return 'rank-default'
}

const filterByTag = (tag) => {
  postStore.setFilter(tag)
  router.push('/')
}
</script>

<style scoped>
.trending-tag-btn {
  background: none;
  border: none;
  width: 100%;
  cursor: pointer;
  transition: background .12s;
}
.trending-tag-btn:hover {
  background: rgba(64,93,230,.06);
  border-radius: 10px;
}

.rank-badge {
  width: 20px; height: 20px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: .65rem; font-weight: 800;
  flex-shrink: 0;
}
.rank-gold   { background: #FEF3C7; color: #D97706; }
.rank-silver { background: #F3F4F6; color: #6B7280; }
.rank-bronze { background: #FEF3E2; color: #B45309; }
.rank-default{ background: var(--border); color: var(--text-muted); }

.trending-bar {
  width: 40px; height: 4px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
  flex-shrink: 0;
}
.trending-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 2px;
  transition: width .3s;
}
</style>
