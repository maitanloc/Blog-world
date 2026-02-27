<template>
  <AppLayout>
    <!-- User Not Found -->
    <div v-if="!profileUser" class="post-card p-5 text-center">
      <i class="bi bi-person-x fs-1 d-block mb-3" style="color: var(--text-muted)"></i>
      <h5 class="fw-bold">Không tìm thấy người dùng</h5>
      <RouterLink to="/" class="btn btn-primary rounded-pill px-4 mt-2">Về trang chủ</RouterLink>
    </div>

    <template v-else>
      <!-- Profile Header -->
      <div class="post-card mb-3">
        <!-- Cover -->
        <!-- Cover Photo with fallback gradient -->
        <div
          class="profile-cover"
          :style="profileUser.cover ? `background-image: url('${profileUser.cover}'); background-size: cover; background-position: center;` : ''"
        ></div>

        <!-- Avatar + Actions -->
        <div class="px-4 pb-3">
          <div class="d-flex justify-content-between align-items-center">
            <div class="profile-avatar-wrap position-relative" style="margin-top: -48px; width: fit-content; z-index: 2;">
              <img
                :src="profileUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profileUser.name)}&background=405DE6&color=fff&size=120`"
                class="avatar avatar-2xl avatar-ring"
                :alt="profileUser.name"
              >
            </div>

            <div class="mt-2 d-flex gap-2">
              <!-- Own profile → go to /profile -->
              <RouterLink
                v-if="isOwnProfile"
                to="/profile"
                class="btn btn-outline-primary rounded-pill fw-bold px-4"
              >
                <i class="bi bi-pencil me-2"></i>Chỉnh sửa
              </RouterLink>

              <!-- Other user → Follow button -->
              <template v-else-if="authStore.isAuthenticated">
                <button
                  @click="handleMessage"
                  class="btn btn-outline-primary rounded-pill fw-bold px-3 me-2"
                >
                  <i class="bi bi-send me-1"></i> Nhắn tin
                </button>
                <button
                  @click="handleFollow"
                  class="btn rounded-pill fw-bold px-4"
                  :class="following ? 'btn-secondary' : 'btn-primary'"
                >
                  <i class="bi me-2" :class="following ? 'bi-person-check-fill' : 'bi-person-plus-fill'"></i>
                  {{ following ? 'Đang theo dõi' : 'Theo dõi' }}
                </button>
              </template>

              <RouterLink v-else to="/login" class="btn btn-primary rounded-pill fw-bold px-4">
                <i class="bi bi-person-plus-fill me-2"></i>Theo dõi
              </RouterLink>
            </div>
          </div>

          <!-- User Info -->
          <div class="mt-3">
            <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h4 class="fw-extrabold mb-0" style="color: var(--text-primary)">{{ profileUser.name }}</h4>
              <span v-if="profileUser.jobTitle || profileUser.category" class="badge rounded-pill text-xs fw-semibold" style="background: rgba(64,93,230,0.1); color: var(--primary);">
                {{ profileUser.category ? profileUser.category + ' • ' : '' }}{{ profileUser.jobTitle || 'Thành viên' }}
              </span>
            </div>

            <div class="d-flex flex-wrap gap-2 mb-2">
              <span class="text-xs" style="color: var(--text-muted)">Thành viên từ {{ joinDate }}</span>
              <span v-if="profileUser.location" class="text-xs d-flex align-items-center gap-1" style="color: var(--text-muted)">
                <i class="bi bi-geo-alt-fill" style="color: var(--primary)"></i>{{ profileUser.location }}
              </span>
              <span v-if="profileUser.education" class="text-xs d-flex align-items-center gap-1" style="color: var(--text-muted)">
                <i class="bi bi-mortarboard-fill" style="color: var(--primary)"></i>{{ profileUser.education }}
              </span>
              <a v-if="profileUser.website" :href="profileUser.website" target="_blank" rel="noopener"
                class="text-xs d-flex align-items-center gap-1 text-decoration-none" style="color: var(--primary)">
                <i class="bi bi-link-45deg"></i>{{ profileUser.website.replace(/^https?:\/\//, '') }}
              </a>
            </div>

            <p v-if="profileUser.bio" class="text-sm mb-2" style="color: var(--text-secondary); white-space: pre-wrap;">{{ profileUser.bio }}</p>

            <!-- Social Links -->
            <div v-if="hasSocials" class="d-flex gap-2 mb-3">
              <a v-if="profileUser.socialFacebook" :href="profileUser.socialFacebook" target="_blank" rel="noopener" class="social-pill" title="Facebook"><i class="bi bi-facebook"></i></a>
              <a v-if="profileUser.socialTwitter" :href="profileUser.socialTwitter" target="_blank" rel="noopener" class="social-pill" title="Twitter"><i class="bi bi-twitter-x"></i></a>
              <a v-if="profileUser.socialGithub" :href="profileUser.socialGithub" target="_blank" rel="noopener" class="social-pill" title="GitHub"><i class="bi bi-github"></i></a>
              <a v-if="profileUser.socialInstagram" :href="profileUser.socialInstagram" target="_blank" rel="noopener" class="social-pill" title="Instagram"><i class="bi bi-instagram"></i></a>
              <a v-if="profileUser.socialLinkedin" :href="profileUser.socialLinkedin" target="_blank" rel="noopener" class="social-pill" title="LinkedIn"><i class="bi bi-linkedin"></i></a>
            </div>

            <!-- Stats -->
              <button @click="activeTab = 'posts'" class="border-0 bg-transparent text-center p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ formatNumber(userPosts.length) }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Bài viết</div>
              </button>
              <button @click="showFollowers" class="border-0 bg-transparent text-center p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ formatNumber(followerCount) }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Người theo dõi</div>
              </button>
              <button @click="showFollowingList" class="border-0 bg-transparent text-center p-0">
                <div class="fw-bold" style="color: var(--text-primary)">{{ formatNumber(followingCount) }}</div>
                <div class="text-xs" style="color: var(--text-muted)">Đang theo dõi</div>
              </button>

            <!-- Achievements -->
            <div v-if="earnedBadges.length > 0" class="mt-4">
              <div class="fw-semibold text-xs text-uppercase mb-2" style="color: var(--text-muted); letter-spacing: 0.05em;">Huy hiệu của {{ profileUser.name }}</div>
              <div class="d-flex flex-wrap gap-2">
                <div v-for="b in earnedBadges" :key="b.id" 
                  class="badge-item px-3 py-1 rounded-pill d-flex align-items-center gap-1" 
                  :title="b.desc" 
                  :style="{ backgroundColor: b.color + '15', color: b.color, border: `1px solid ${b.color}30` }">
                  <span class="fs-6">{{ b.icon }}</span>
                  <span class="fw-bold text-xs">{{ b.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="px-4 d-flex" style="border-top: 1px solid var(--border);">
          <button
            v-for="tab in tabs" :key="tab.key"
            @click="activeTab = tab.key"
            class="btn btn-link text-decoration-none fw-semibold py-3 px-3 me-1 border-0 border-bottom border-2 rounded-0"
            :class="activeTab === tab.key ? 'text-primary' : 'text-muted'"
            :style="activeTab === tab.key ? { 'border-bottom-color': 'var(--primary)' } : { 'border-bottom-color': 'transparent' }"
          >{{ tab.label }}</button>
        </div>
      </div>

      <!-- Tab: Posts -->
      <div v-if="activeTab === 'posts'">
        <PostList :posts="userPosts" :loading="false" />
        <div v-if="userPosts.length === 0" class="post-card p-5 text-center" style="color: var(--text-muted)">
          <i class="bi bi-journal fs-2 d-block mb-3 opacity-50"></i>
          <p class="mb-0">Chưa có bài viết nào.</p>
        </div>
      </div>

      <!-- Tab: About -->
      <div v-if="activeTab === 'about'">
        <div class="post-card p-4">
          <h5 class="fw-bold mb-4" style="color: var(--text-primary)">Giới thiệu</h5>
          <div class="d-flex flex-column gap-3">
            <AboutItem icon="bi-person-circle" label="Tên" :value="profileUser.name" />
            <AboutItem v-if="profileUser.bio" icon="bi-chat-quote" label="Tiểu sử" :value="profileUser.bio" multiline />
            <AboutItem v-if="profileUser.jobTitle" icon="bi-briefcase" label="Nghề nghiệp" :value="profileUser.jobTitle" />
            <AboutItem v-if="profileUser.location" icon="bi-geo-alt" label="Nơi ở" :value="profileUser.location" />
            <AboutItem v-if="profileUser.education" icon="bi-mortarboard" label="Học vấn" :value="profileUser.education" />
            <AboutItem v-if="profileUser.website" icon="bi-link-45deg" label="Website" :value="profileUser.website" isLink />
            <AboutItem icon="bi-calendar3" label="Tham gia" :value="joinDate" />

            <template v-if="hasSocials">
              <div class="border-top pt-3 mt-1">
                <div class="text-xs fw-semibold mb-3" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">Mạng xã hội</div>
                <div class="d-flex flex-column gap-2">
                  <SocialItem v-if="profileUser.socialFacebook" icon="bi-facebook" label="Facebook" :url="profileUser.socialFacebook" color="#1877F2" />
                  <SocialItem v-if="profileUser.socialTwitter" icon="bi-twitter-x" label="Twitter / X" :url="profileUser.socialTwitter" color="#000" />
                  <SocialItem v-if="profileUser.socialGithub" icon="bi-github" label="GitHub" :url="profileUser.socialGithub" color="#333" />
                  <SocialItem v-if="profileUser.socialInstagram" icon="bi-instagram" label="Instagram" :url="profileUser.socialInstagram" color="#E1306C" />
                  <SocialItem v-if="profileUser.socialLinkedin" icon="bi-linkedin" label="LinkedIn" :url="profileUser.socialLinkedin" color="#0A66C2" />
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- Followers/Following Modal -->
    <div v-if="showModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);" @click.self="showModal = false">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content" style="border-radius: var(--radius);">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold text-sm">{{ modalTitle }}</h5>
            <button class="btn-close" @click="showModal = false"></button>
          </div>
          <div class="modal-body pt-2" style="max-height: 400px; overflow-y: auto;">
            <div v-if="modalUsers.length === 0" class="text-center py-4" style="color: var(--text-muted)">
              Chưa có ai
            </div>
            <div v-for="u in modalUsers" :key="u.id" class="d-flex align-items-center gap-3 py-2">
              <RouterLink :to="`/user/${u.id}`" @click="showModal = false" class="d-flex align-items-center gap-3 text-decoration-none flex-grow-1">
                <img
                  :src="u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=405DE6&color=fff`"
                  class="avatar avatar-sm avatar-ring"
                  :alt="u.name"
                >
                <span class="fw-semibold text-sm" style="color: var(--text-primary)">{{ u.name }}</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useUserStore } from '../stores/user'
import { useFollowStore } from '../stores/follow'
import { usePostStore } from '../stores/posts'
import { useAchievementStore } from '../stores/achievements'
import { useChatStore } from '../stores/chat'
import { formatNumber } from '../utils/formatters'
import AppLayout from '../components/AppLayout.vue'
import PostList from '../components/PostList.vue'

// Inline sub-components
const AboutItem = {
  props: { icon: String, label: String, value: String, multiline: Boolean, isLink: Boolean },
  template: `
    <div class="d-flex align-items-start gap-3">
      <i :class="'bi ' + icon + ' fs-5 mt-1 flex-shrink-0'" style="color: var(--primary)"></i>
      <div>
        <div class="text-xs fw-semibold mb-1" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: .04em;">{{ label }}</div>
        <a v-if="isLink" :href="value" target="_blank" rel="noopener" class="fw-medium text-decoration-none" style="color: var(--primary)">{{ value }}</a>
        <div v-else-if="multiline" class="fw-medium" style="color: var(--text-primary); white-space: pre-wrap;">{{ value }}</div>
        <div v-else class="fw-medium" style="color: var(--text-primary)">{{ value }}</div>
      </div>
    </div>
  `
}
const SocialItem = {
  props: { icon: String, label: String, url: String, color: String },
  template: `
    <a :href="url" target="_blank" rel="noopener" class="d-flex align-items-center gap-3 text-decoration-none py-1">
      <i :class="'bi ' + icon" :style="'font-size: 1.1rem; color: ' + color"></i>
      <span class="fw-medium text-sm" style="color: var(--text-primary)">{{ label }}</span>
    </a>
  `
}

const route     = useRoute()
const router    = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()
const followStore = useFollowStore()
const postStore = usePostStore()
const achievementStore = useAchievementStore()
const chatStore = useChatStore()

const activeTab = ref('posts')
const tabs = [
  { key: 'posts', label: 'Bài viết'   },
  { key: 'about', label: 'Giới thiệu' },
]

// ─── User Data ─────────────────────────────────────────────────────────
const userId = computed(() => route.params.id)

const profileUser = computed(() => userStore.getUserInfo(userId.value))

const isOwnProfile = computed(() =>
  authStore.isAuthenticated && String(authStore.user?.id) === String(userId.value)
)

const userPosts = computed(() =>
  postStore.allPosts.filter(p => String(p.authorId) === String(userId.value))
)

const joinDate = computed(() => {
  const d = profileUser.value?.createdAt
  if (!d) return 'Gần đây'
  return new Date(d).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
})

// ─── Follow System & Badges ─────────────────────────────────────────────
const following = ref(false)
const earnedBadges = ref([])

watch(userId, () => { 
  following.value = followStore.isFollowing(userId.value)
  earnedBadges.value = achievementStore.getEarnedForUser(userId.value)
}, { immediate: true })

const followerCount = computed(() => {
  const realFollowers = followStore.getFollowers(userId.value).length
  return realFollowers + (profileUser.value?.baseFollowers || 0)
})
const followingCount = computed(() => followStore.getFollowing(userId.value).length)

const handleFollow = () => {
  const result = followStore.toggleFollow(userId.value)
  following.value = result
}

const handleMessage = () => {
  if (!authStore.user) return
  chatStore.findOrCreateConversation(authStore.user.id, userId.value)
  router.push('/messages')
}

// ─── Modal Followers/Following ──────────────────────────────────────────
const showModal  = ref(false)
const modalTitle = ref('')
const modalUsers = ref([])

const showFollowers = () => {
  const ids = followStore.getFollowers(userId.value)
  modalUsers.value = ids.map(id => userStore.getUserInfo(id)).filter(Boolean)
  modalTitle.value = 'Người theo dõi'
  showModal.value = true
}

const showFollowingList = () => {
  const ids = followStore.getFollowing(userId.value)
  modalUsers.value = ids.map(id => userStore.getUserInfo(id)).filter(Boolean)
  modalTitle.value = 'Đang theo dõi'
  showModal.value = true
}

// Computed social check
const hasSocials = computed(() => {
  const u = profileUser.value
  if (!u) return false
  return !!(u.socialFacebook || u.socialTwitter || u.socialGithub || u.socialInstagram || u.socialLinkedin)
})
</script>

<style scoped>
.social-pill {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 0.15s;
}
.social-pill:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
</style>
