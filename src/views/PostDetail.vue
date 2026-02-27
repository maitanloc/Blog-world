<template>
  <AppLayout>
    <template #left-sidebar>
      <SidebarRelated :current-post-id="post?.id" :tags="post?.tags" />
    </template>
    <template #right-sidebar>
      <SidebarAuthor
        v-if="post"
        :author-id="post.authorId"
        :author-name="post.authorName"
        :author-avatar="post.authorAvatar"
        :author-bio="post.authorBio"
        :posts-by-author="authorPostCount"
      />
    </template>

    <!-- Not Found -->
    <div v-if="!post" class="post-card p-4 text-center">
      <i class="bi bi-file-earmark-x fs-1 mb-3 d-block" style="color: var(--text-muted)"></i>
      <h5 class="fw-bold mb-2">Không tìm thấy bài viết</h5>
      <p style="color: var(--text-secondary)">Bài viết không tồn tại hoặc đã bị xóa.</p>
      <RouterLink to="/" class="btn btn-primary rounded-pill px-4 mt-1">Về trang chủ</RouterLink>
    </div>

    <!-- Article -->
    <article v-if="post" class="post-card mb-3">
      <div class="p-4 p-md-5">
        
        <!-- Series Header -->
        <SeriesHeader v-if="post.seriesId" :postId="post.id" :seriesId="post.seriesId" />

        <!-- Tags & Mood -->
        <div v-if="post.tags?.length || moodObj" class="d-flex flex-wrap gap-2 mb-3">
          <span v-if="moodObj" :style="{ backgroundColor: moodObj.bg, color: moodObj.color }" class="d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1 text-sm fw-bold">
            {{ moodObj.icon }} {{ moodObj.label }}
          </span>
          <span v-for="tag in post.tags" :key="tag" class="tag-badge">{{ tag }}</span>
        </div>

        <!-- Title -->
        <h1 class="fw-extrabold mb-4 lh-sm text-break" style="font-size: clamp(1.6rem, 4vw, 2.4rem); color: var(--text-primary); word-break: break-word;">
          {{ post.title }}
        </h1>

        <!-- Author Row -->
        <div class="d-flex align-items-center justify-content-between py-3 mb-4" style="border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);">
          <div class="d-flex align-items-center gap-3">
            <RouterLink :to="`/user/${post.authorId}`" class="text-decoration-none flex-shrink-0">
              <img
                :src="post.authorAvatar || defaultAvatar(post.authorName)"
                class="avatar avatar-md avatar-ring"
                :alt="post.authorName"
              >
            </RouterLink>
            <div>
              <RouterLink :to="`/user/${post.authorId}`" class="text-decoration-none">
                <div class="fw-semibold text-sm link-subtle" style="color: var(--text-primary)">{{ post.authorName }}</div>
              </RouterLink>
              <div class="text-xs" style="color: var(--text-muted)">
                {{ formatDate(post.createdAt) }} &bull; {{ readTime }} phút đọc
              </div>
            </div>
          </div>

          <div class="d-flex gap-2 align-items-center">
            <!-- Friend button (if not own post) -->
            <template v-if="authStore.isAuthenticated && post.authorId !== authStore.user?.id">
              <button
                v-if="friendStatus === 'none'"
                class="btn btn-light btn-sm rounded-pill px-3 fw-semibold"
                style="font-size: .8rem;"
                @click="sendFriendReq"
              >
                <i class="bi bi-person-plus me-1"></i>Kết bạn
              </button>
              <button v-else-if="friendStatus === 'sent'" disabled class="btn btn-light btn-sm rounded-pill px-3" style="font-size:.8rem; opacity:.6">
                <i class="bi bi-clock me-1"></i>Đã gửi
              </button>
              <button v-else-if="friendStatus === 'friends'" class="btn btn-success btn-sm rounded-pill px-3" style="font-size:.8rem;" disabled>
                <i class="bi bi-person-check me-1"></i>Bạn bè
              </button>
            </template>

            <!-- Bookmark -->
            <button
              @click="toggleBookmark"
              class="nav-icon-btn"
              :style="{ color: isBookmarked ? '#F59E0B' : 'var(--text-secondary)' }"
              :title="isBookmarked ? 'Bỏ lưu' : 'Lưu bài'"
            >
              <i class="bi" :class="isBookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'"></i>
            </button>
          </div>
        </div>

        <!-- Featured Image -->
        <figure v-if="post.image" class="mb-4">
          <img :src="post.image" class="w-100 rounded-3 object-fit-cover" style="max-height: 420px;" :alt="post.title">
        </figure>

        <!-- Spotify Embed -->
        <SpotifyEmbed v-if="post.spotifyUrl" :url="post.spotifyUrl" />

        <!-- Content -->
        <div class="post-rich-content mb-4 lh-lg text-break" style="word-break: break-word;" v-html="post.content"></div>

        <!-- AI Inline Result -->
        <div v-if="aiLoading || aiResult" class="mb-4 p-4 rounded-4 position-relative" style="background: rgba(139, 92, 246, 0.05); border: 1px solid rgba(139, 92, 246, 0.2);">
          <button v-if="!aiLoading" @click="aiResult = null; aiAction = ''" class="btn-close position-absolute top-0 end-0 m-3" aria-label="Close"></button>
          
          <div class="d-flex align-items-center gap-2 mb-3" style="color: var(--primary)">
            <i class="bi bi-stars fs-4"></i>
            <h6 class="fw-bold mb-0">AI {{ aiAction }}</h6>
          </div>
          
          <div v-if="aiLoading" class="d-flex align-items-center gap-2 text-muted text-sm">
            <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            Đang xử lý dữ liệu, vui lòng chờ...
          </div>
          <div v-else class="text-sm" style="color: var(--text-secondary); white-space: pre-wrap; line-height: 1.6;">
            {{ aiResult }}
          </div>
        </div>

        <!-- Interactions -->
        <div class="d-flex align-items-center gap-3 pt-3" style="border-top: 1px solid var(--border);">
          <!-- Like -->
          <button @click="handleLike" class="post-action-btn fs-6" :class="{ liked: isLiked }">
            <i class="bi" :class="isLiked ? 'bi-heart-fill' : 'bi-heart'"></i>
            <span class="fw-bold">{{ formatNumber((post.likes || 0) + (post.baseLikes || 0)) }}</span>
          </button>

          <!-- Comment -->
          <span class="post-action-btn" style="cursor:default;">
            <i class="bi bi-chat"></i>
            <span class="fw-bold">{{ formatNumber((post.comments?.length || 0) + (post.baseComments || 0)) }}</span>
          </span>

          <!-- Share -->
          <button class="post-action-btn fs-6" style="margin-right: auto;" @click="shareOpen = true" title="Chia sẻ">
            <i class="bi bi-share"></i>
            <span class="fw-bold">Chia sẻ</span>
          </button>

          <!-- AI Tools -->
          <div class="dropdown">
            <button class="post-action-btn fs-6 fw-bold" style="color: #833ab4" data-bs-toggle="dropdown">
              <i class="bi bi-magic fs-5"></i> AI Tools
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0" style="border-radius: 10px;">
              <li><button class="dropdown-item small py-2" @click="handleSummarize"><i class="bi bi-text-paragraph me-2" style="color:var(--primary)"></i>Tóm tắt bài viết</button></li>
              <li><button class="dropdown-item small py-2" @click="handleTranslate"><i class="bi bi-translate me-2" style="color:#0ea5e9"></i>Dịch sang Tiếng Anh</button></li>
            </ul>
          </div>
        </div>
      </div>
    </article>

    <!-- Comments Section -->
    <section v-if="post" class="post-card p-4 p-md-5 mb-3">
      <h5 class="fw-bold mb-4" style="color: var(--text-primary)">
        Thảo luận ({{ formatNumber((post.comments?.length || 0) + (post.baseComments || 0)) }})
      </h5>
      <CommentSection :postId="post.id" :comments="post.comments || []" />
    </section>
  </AppLayout>

  <!-- Share Modal -->
  <div v-if="shareOpen" class="share-overlay" @click.self="shareOpen = false">
    <div class="share-modal shadow">
      <div class="d-flex align-items-center justify-content-between mb-3">
        <h6 class="fw-bold mb-0" style="color: var(--text-primary)">Chia sẻ bài viết</h6>
        <button class="btn p-0" @click="shareOpen = false"><i class="bi bi-x fs-5" style="color: var(--text-muted)"></i></button>
      </div>

      <!-- Copy link -->
      <div class="input-group mb-3">
        <input type="text" class="form-control text-xs" :value="shareUrl" readonly
          style="border-radius: 10px 0 0 10px; border-color: var(--border); background: var(--bg);">
        <button class="btn btn-primary fw-semibold" @click="copyLink" style="border-radius: 0 10px 10px 0;">
          <i class="bi" :class="copied ? 'bi-check-lg' : 'bi-clipboard'"></i>
          {{ copied ? 'Đã sao chép!' : 'Copy' }}
        </button>
      </div>

      <!-- Share to friends -->
      <div v-if="authStore.isAuthenticated">
        <p class="text-xs fw-semibold mb-2" style="color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em;">Gửi cho bạn bè</p>
        <div v-if="myFriendList.length === 0" class="text-xs text-center py-3" style="color: var(--text-muted)">
          Bạn chưa có bạn bè nào. Hãy kết bạn để chia sẻ!
        </div>
        <div v-else class="d-flex flex-column gap-2" style="max-height: 220px; overflow-y: auto;">
          <div v-for="fid in myFriendList" :key="fid" class="d-flex align-items-center gap-2 p-2 rounded-3" style="background: var(--bg);">
            <img :src="getFriendAvatar(fid)" class="avatar avatar-xs avatar-ring flex-shrink-0">
            <span class="flex-grow-1 text-sm fw-semibold" style="color: var(--text-primary)">{{ getFriendName(fid) }}</span>
            <button
              class="btn btn-primary btn-sm rounded-pill px-3 fw-semibold"
              style="font-size:.78rem;"
              :disabled="sharedTo.includes(fid)"
              @click="shareToFriend(fid)"
            >
              {{ sharedTo.includes(fid) ? '✓ Đã gửi' : 'Gửi' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePostStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import { useUserStore } from '../stores/user'
import { useNotificationStore } from '../stores/notifications'
import { useGeminiStore } from '../stores/gemini'
import { summarizePost, translatePost } from '../services/geminiService'
import AppLayout from '../components/AppLayout.vue'
import SidebarAuthor from '../components/SidebarAuthor.vue'
import SidebarRelated from '../components/SidebarRelated.vue'
import CommentSection from '../components/CommentSection.vue'
import SpotifyEmbed from '../components/SpotifyEmbed.vue'
import SeriesHeader from '../components/SeriesHeader.vue'
import { MOODS } from '../utils/constants'
import { formatNumber } from '../utils/formatters'

const route      = useRoute()
const postStore  = usePostStore()
const authStore  = useAuthStore()
const userStore  = useUserStore()
const notifStore = useNotificationStore()
const geminiStore= useGeminiStore()

const shareOpen = ref(false)
const copied    = ref(false)
const sharedTo  = ref([])

const aiLoading = ref(false)
const aiResult  = ref(null)
const aiAction  = ref('')

const post = computed(() => postStore.getPostById(route.params.id))
const moodObj = computed(() => post.value ? MOODS.find(m => m.id === post.value.mood) : null)

const authorPostCount = computed(() =>
  !post.value ? 0 : postStore.allPosts.filter(p => p.authorId === post.value.authorId).length
)

const readTime = computed(() => {
  if (!post.value?.content) return 1
  return Math.max(1, Math.ceil(post.value.content.split(/\s+/).length / 200))
})

const isLiked      = computed(() => post.value ? postStore.isLikedByUser(post.value.id) : false)
const isBookmarked = computed(() => post.value ? userStore.isBookmarked(post.value.id) : false)
const friendStatus = computed(() => post.value ? userStore.getFriendStatus(post.value.authorId) : 'none')

const handleLike     = () => { if (post.value) postStore.toggleLike(post.value.id) }
const toggleBookmark = () => { if (post.value) userStore.toggleBookmark(post.value.id) }

const sendFriendReq = () => {
  if (!post.value) return
  const ok = userStore.sendFriendRequest(post.value.authorId)
  if (ok) {
    notifStore.addActivity('friend_request', {
      fromUserId: authStore.user.id,
      fromUserName: authStore.user.name,
      fromUserAvatar: authStore.user.avatar || '',
      targetUserId: post.value.authorId,
    })
    notifStore.addNotification('Đã gửi lời mời kết bạn!', 'success')
  }
}

// Share
const shareUrl = computed(() => window.location.href)

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // fallback
    const el = document.createElement('textarea')
    el.value = shareUrl.value
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
}

const myFriendList = computed(() => authStore.isAuthenticated ? userStore.getMyFriends() : [])

const getFriendName   = (id) => userStore.getUserInfo(id)?.name || 'Người dùng'
const getFriendAvatar = (id) => userStore.getUserInfo(id)?.avatar || defaultAvatar(getFriendName(id))

const shareToFriend = (friendId) => {
  if (!post.value || !authStore.user) return
  sharedTo.value.push(friendId)
  notifStore.addActivity('share', {
    postId: String(post.value.id),
    postTitle: post.value.title,
    fromUserId: authStore.user.id,
    fromUserName: authStore.user.name,
    fromUserAvatar: authStore.user.avatar || '',
    targetUserId: friendId,
  })
  notifStore.addNotification(`Đã chia sẻ bài viết đến ${getFriendName(friendId)}!`, 'success')
}

const defaultAvatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=405DE6&color=fff`

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const diff = (Date.now() - date) / 1000
  if (diff < 60)    return 'Vừa xong'
  if (diff < 3600)  return `${Math.floor(diff / 60)} phút trước`
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`
  return date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─── AI Tools ─────────────────────────────────────────────────────────

const handleSummarize = async () => {
  if (!post.value) return
  aiAction.value = 'Tóm tắt bài viết'
  aiResult.value = null
  aiLoading.value = true
  try {
    const res = await summarizePost(post.value.title, post.value.content)
    aiResult.value = res
  } catch (err) {
    aiResult.value = 'Lỗi: ' + err.message
  } finally {
    aiLoading.value = false
  }
}

const handleTranslate = async () => {
  if (!post.value) return
  aiAction.value = 'Dịch sang Tiếng Anh'
  aiResult.value = null
  aiLoading.value = true
  try {
    const res = await translatePost(post.value.title, post.value.content, 'English')
    aiResult.value = res
  } catch (err) {
    aiResult.value = 'Lỗi: ' + err.message
  } finally {
    aiLoading.value = false
  }
}
</script>

<style scoped>
/* Share Modal */
.share-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.5);
  z-index: 1200;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.share-modal {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 1.5rem;
  width: 100%;
  max-width: 420px;
  border: 1px solid var(--border);
}

.avatar-xs { width: 28px !important; height: 28px !important; }
</style>
