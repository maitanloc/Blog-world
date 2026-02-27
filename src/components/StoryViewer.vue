<template>
  <Teleport to="body">
    <div class="sv-overlay" @click.self="$emit('close')">

      <!-- ─── PROGRESS BARS ─── -->
      <div class="sv-progress-bars">
        <div
          v-for="(story, idx) in currentGroup.stories"
          :key="story.id"
          class="sv-progress-track"
        >
          <div
            class="sv-progress-fill"
            :style="progressBarStyle(idx)"
          ></div>
        </div>
      </div>

      <!-- ─── HEADER ─── -->
      <div class="sv-header">
        <div class="sv-author">
          <img :src="currentGroup.authorAvatar" class="sv-avatar" alt="">
          <div class="sv-author-meta">
            <div class="sv-author-name">{{ currentGroup.authorName }}</div>
            <div class="sv-author-time">
              {{ timeAgo(currentStory?.createdAt) }}
              <span v-if="currentStory?.privacy !== 'public'" class="sv-privacy-badge">
                {{ privacyIcon(currentStory?.privacy) }}
              </span>
            </div>
          </div>
        </div>

        <div class="sv-header-actions">
          <!-- Pause/play -->
          <button class="sv-icon-btn" @click="togglePause" :title="paused ? 'Tiếp tục' : 'Tạm dừng'">
            <i :class="paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'"></i>
          </button>
          <!-- Mute music -->
          <button v-if="currentStory?.music" class="sv-icon-btn" @click="toggleMute" :title="muted ? 'Bật âm thanh' : 'Tắt tiếng'">
            <i :class="muted ? 'bi bi-volume-mute-fill' : 'bi bi-volume-up-fill'"></i>
          </button>
          <!-- Delete own story -->
          <button v-if="isMyStory" class="sv-icon-btn" @click="deleteCurrentStory" title="Xóa story này">
            <i class="bi bi-trash3"></i>
          </button>
          <!-- Close -->
          <button class="sv-icon-btn" @click="$emit('close')" title="Đóng">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      <!-- ─── STORY CANVAS ─── -->
      <div class="sv-canvas-wrap" @click="handleCanvasClick">
        <div class="sv-canvas" :style="canvasStyle">
          <!-- Video -->
          <video
            v-if="currentStory?.background?.type === 'video'"
            :src="currentStory.background.value"
            class="sv-video-bg"
            autoplay loop muted playsinline
            ref="videoRef"
          />

          <!-- Overlays -->
          <div
            v-for="ov in (currentStory?.overlays || [])"
            :key="ov.id"
            class="sv-overlay-item"
            :style="overlayStyle(ov)"
          >
            <span :style="overlayTextStyle(ov)">{{ ov.content }}</span>
          </div>

          <!-- Tap zones (left / right) -->
          <div class="sv-tap-left"  @click.stop="prevStory"></div>
          <div class="sv-tap-right" @click.stop="nextStory"></div>
        </div>
      </div>

      <!-- ─── MUSIC MARQUEE ─── -->
      <div v-if="currentStory?.music" class="sv-music-bar">
        <i class="bi bi-music-note-beamed sv-music-icon"></i>
        <div class="sv-music-marquee">
          <span>{{ currentStory.music.title }} — {{ currentStory.music.artist }}</span>
        </div>
      </div>

      <!-- ─── BOTTOM REACTIONS ─── -->
      <div class="sv-bottom-bar">
        <!-- Like reaction -->
        <button
          class="sv-react-btn"
          :class="{ liked: storyStore.isLikedByMe(currentStory?.id) }"
          @click="likeStory"
          :title="storyStore.isLikedByMe(currentStory?.id) ? 'Bỏ thích' : 'Yêu thích'"
        >
          <i :class="storyStore.isLikedByMe(currentStory?.id) ? 'bi bi-heart-fill' : 'bi bi-heart'"></i>
          <span v-if="currentStory?.likedBy?.length">{{ currentStory.likedBy.length }}</span>
        </button>

        <!-- Reply placeholder -->
        <div class="sv-reply-wrap">
          <input class="sv-reply-input" placeholder="Phản hồi story..." readonly @click="handleReply">
          <button class="sv-send-btn" @click="handleReply"><i class="bi bi-send-fill"></i></button>
        </div>
      </div>

      <!-- ─── PREV / NEXT GROUP ─── -->
      <button v-if="hasPrevGroup" class="sv-nav-btn sv-nav-prev" @click="prevGroup">
        <i class="bi bi-chevron-left"></i>
      </button>
      <button v-if="hasNextGroup" class="sv-nav-btn sv-nav-next" @click="nextGroup">
        <i class="bi bi-chevron-right"></i>
      </button>

    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useStoryStore } from '../stores/stories'
import { useAuthStore } from '../stores/auth'
import { Howl } from 'howler'

const props = defineProps({
  group:     { type: Object, required: true },
  allGroups: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'change-group'])

const storyStore = useStoryStore()
const authStore = useAuthStore()

// ── State ─────────────────────────────────────────────────────────────────────
const currentGroup = ref(props.group)
const currentStoryIdx = ref(0)
const progress = ref(0)   // 0–100
const paused = ref(false)
const muted = ref(false)
let timer = null
let howl = null
const STORY_DURATION = 5000

// ── Computed ──────────────────────────────────────────────────────────────────
const currentStory = computed(() => currentGroup.value.stories[currentStoryIdx.value] || null)
const isMyStory = computed(() => authStore.user && currentStory.value &&
  String(currentStory.value.authorId) === String(authStore.user.id))

const groupIdx = computed(() => props.allGroups.findIndex(g => g.authorId === currentGroup.value.authorId))
const hasPrevGroup = computed(() => groupIdx.value > 0)
const hasNextGroup = computed(() => groupIdx.value < props.allGroups.length - 1)

// ── Canvas style ──────────────────────────────────────────────────────────────
const effectFilters = {
  none: '', grayscale: 'grayscale(1)', sepia: 'sepia(.85)',
  vintage: 'sepia(.4) saturate(1.4) contrast(1.1) brightness(.95)',
  neon: 'saturate(1.8) contrast(1.2) brightness(1.1) hue-rotate(15deg)',
  bloom: 'brightness(1.15) saturate(1.3) contrast(.95)',
}

const canvasStyle = computed(() => {
  const story = currentStory.value
  if (!story) return {}
  const s = {}
  const bg = story.background
  if (bg) {
    if (bg.type === 'color' || bg.type === 'gradient') s.background = bg.value
    else if (bg.type === 'image') { s.backgroundImage = `url(${bg.value})`; s.backgroundSize = 'cover'; s.backgroundPosition = 'center' }
  }
  const filter = effectFilters[story.effect] || ''
  if (filter) s.filter = filter
  return s
})

const overlayStyle = (ov) => ({
  position: 'absolute',
  left: ov.x + '%',
  top: ov.y + '%',
  transform: `translate(-50%, -50%) rotate(${ov.rotation}deg)`,
  pointerEvents: 'none',
})
const overlayTextStyle = (ov) => ({
  fontFamily: ov.fontFamily,
  fontSize: ov.fontSize + 'px',
  color: ov.color,
  textShadow: ov.shadow ? '0 2px 8px rgba(0,0,0,.6)' : 'none',
  userSelect: 'none',
  lineHeight: 1.2,
  whiteSpace: 'pre-wrap',
  display: 'block',
  textAlign: 'center',
})

// ── Progress bars ─────────────────────────────────────────────────────────────
const progressBarStyle = (idx) => {
  if (idx < currentStoryIdx.value)  return { width: '100%' }
  if (idx === currentStoryIdx.value) return { width: progress.value + '%', transition: 'none' }
  return { width: '0%' }
}

// ── Timer ─────────────────────────────────────────────────────────────────────
let lastTs = null
let animId = null

const startTimer = () => {
  lastTs = null
  cancelAnimationFrame(animId)
  const step = (ts) => {
    if (!lastTs) lastTs = ts
    if (!paused.value) {
      const delta = ts - lastTs
      progress.value += (delta / STORY_DURATION) * 100
      if (progress.value >= 100) { nextStory(); return }
    }
    lastTs = ts
    animId = requestAnimationFrame(step)
  }
  animId = requestAnimationFrame(step)
}

const stopTimer = () => {
  cancelAnimationFrame(animId)
  lastTs = null
}

const togglePause = () => { paused.value = !paused.value }

// ── Music ─────────────────────────────────────────────────────────────────────
const startMusic = () => {
  stopMusic()
  const music = currentStory.value?.music
  if (!music?.streamUrl) return
  howl = new Howl({
    src: [music.streamUrl],
    html5: true,
    volume: muted.value ? 0 : 0.65,
    loop: true,
  })
  howl.play()
}
const stopMusic = () => { if (howl) { howl.stop(); howl.unload(); howl = null } }
const toggleMute = () => {
  muted.value = !muted.value
  if (howl) howl.volume(muted.value ? 0 : 0.65)
}

// ── Navigate stories ──────────────────────────────────────────────────────────
const loadStory = (idx) => {
  stopTimer()
  stopMusic()
  progress.value = 0
  currentStoryIdx.value = idx
  const story = currentGroup.value.stories[idx]
  if (story) storyStore.markViewed(story.id)
  startTimer()
  startMusic()
}

const nextStory = () => {
  if (currentStoryIdx.value < currentGroup.value.stories.length - 1) {
    loadStory(currentStoryIdx.value + 1)
  } else {
    nextGroup()
  }
}
const prevStory = () => {
  if (currentStoryIdx.value > 0) {
    loadStory(currentStoryIdx.value - 1)
  } else {
    prevGroup()
  }
}

// ── Navigate groups ───────────────────────────────────────────────────────────
const nextGroup = () => {
  const idx = groupIdx.value
  if (idx < props.allGroups.length - 1) {
    currentGroup.value = props.allGroups[idx + 1]
    loadStory(0)
    emit('change-group', currentGroup.value)
  } else {
    emit('close')
  }
}
const prevGroup = () => {
  const idx = groupIdx.value
  if (idx > 0) {
    currentGroup.value = props.allGroups[idx - 1]
    loadStory(0)
    emit('change-group', currentGroup.value)
  }
}

// Canvas click handler
const handleCanvasClick = () => {} // taps handled by tap-left/right divs

// ── Delete ────────────────────────────────────────────────────────────────────
const deleteCurrentStory = () => {
  if (!confirm('Bạn có chắc muốn xóa story này?')) return
  storyStore.deleteStory(currentStory.value.id)
  if (currentGroup.value.stories.length <= 1) { emit('close'); return }
  currentGroup.value = storyStore.storiesGroupedByAuthor.find(g => g.authorId === currentGroup.value.authorId)
  loadStory(Math.min(currentStoryIdx.value, currentGroup.value?.stories.length - 1 || 0))
}

// ── Like ──────────────────────────────────────────────────────────────────────
const likeStory = () => {
  if (!authStore.user) return
  storyStore.toggleLike(currentStory.value?.id)
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const timeAgo = (iso) => {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'vừa xong'
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  return `${Math.floor(h / 24)} ngày trước`
}

const privacyIcon = (p) => ({ public: '🌍', friends: '👥', only_me: '🔒' }[p] || '')

const handleReply = () => {
  // Notification only — no backend
  alert('Tính năng phản hồi story sẽ được ra mắt sớm!')
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => { loadStory(0) })
onBeforeUnmount(() => { stopTimer(); stopMusic() })

// Keyboard nav
const onKey = (e) => {
  if (e.key === 'ArrowRight') nextStory()
  if (e.key === 'ArrowLeft')  prevStory()
  if (e.key === 'Escape')     emit('close')
  if (e.key === ' ')          togglePause()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.sv-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  background: rgba(0,0,0,.92);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Progress bars ── */
.sv-progress-bars {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  width: min(400px, 96vw);
  display: flex;
  gap: 4px;
  z-index: 3100;
  padding: 0 8px;
}
.sv-progress-track {
  flex: 1;
  height: 3px;
  background: rgba(255,255,255,.3);
  border-radius: 2px;
  overflow: hidden;
}
.sv-progress-fill {
  height: 100%;
  background: #fff;
  border-radius: 2px;
  transition: width .05s linear;
}

/* ── Header ── */
.sv-header {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  width: min(400px, 96vw);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  z-index: 3100;
  margin-top: 12px;
}
.sv-author {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sv-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,.7);
  object-fit: cover;
}
.sv-author-name {
  font-size: .88rem;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0,0,0,.5);
}
.sv-author-time {
  font-size: .72rem;
  color: rgba(255,255,255,.75);
  display: flex;
  align-items: center;
  gap: 4px;
}
.sv-privacy-badge { font-size: .85rem; }

.sv-header-actions { display: flex; align-items: center; gap: 4px; }
.sv-icon-btn {
  background: rgba(255,255,255,.12);
  backdrop-filter: blur(4px);
  border: none;
  color: #fff;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background .15s;
  font-size: .95rem;
}
.sv-icon-btn:hover { background: rgba(255,255,255,.25); }

/* ── Canvas ── */
.sv-canvas-wrap {
  width: min(400px, 92vw);
  max-height: 90vh;
}
.sv-canvas {
  position: relative;
  width: 100%;
  aspect-ratio: 9/16;
  border-radius: 18px;
  overflow: hidden;
  background: #222;
  box-shadow: 0 20px 80px rgba(0,0,0,.9);
}
.sv-video-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.sv-overlay-item {
  position: absolute;
  z-index: 5;
  pointer-events: none;
}

/* Tap zones */
.sv-tap-left, .sv-tap-right {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 40%;
  z-index: 10;
  cursor: pointer;
}
.sv-tap-left  { left: 0; }
.sv-tap-right { right: 0; }

/* ── Music bar ── */
.sv-music-bar {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: min(400px, 92vw);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: rgba(0,0,0,.45);
  backdrop-filter: blur(6px);
  border-radius: 30px;
  z-index: 3100;
  overflow: hidden;
}
.sv-music-icon { color: #fff; flex-shrink: 0; animation: musicBounce 1s ease-in-out infinite alternate; }
@keyframes musicBounce { from { transform: scale(.9); } to { transform: scale(1.1); } }
.sv-music-marquee {
  overflow: hidden;
  flex: 1;
}
.sv-music-marquee span {
  display: inline-block;
  white-space: nowrap;
  color: #fff;
  font-size: .78rem;
  animation: marquee 12s linear infinite;
}
@keyframes marquee {
  0%   { transform: translateX(0%); }
  100% { transform: translateX(-60%); }
}

/* ── Bottom bar ── */
.sv-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(400px, 96vw);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 24px;
  z-index: 3100;
  background: linear-gradient(to top, rgba(0,0,0,.6), transparent);
}
.sv-react-btn {
  background: rgba(255,255,255,.12);
  backdrop-filter: blur(4px);
  border: none;
  color: #fff;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: .9rem;
  gap: 1px;
  transition: background .15s, transform .15s;
  flex-shrink: 0;
}
.sv-react-btn:hover { background: rgba(255,255,255,.25); transform: scale(1.08); }
.sv-react-btn.liked { color: #ef4444; background: rgba(239,68,68,.15); }
.sv-react-btn span { font-size: .6rem; }

.sv-reply-wrap {
  display: flex;
  align-items: center;
  flex: 1;
  background: rgba(255,255,255,.12);
  backdrop-filter: blur(4px);
  border-radius: 30px;
  overflow: hidden;
  border: 1.5px solid rgba(255,255,255,.2);
}
.sv-reply-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  padding: 9px 12px;
  font-size: .85rem;
  cursor: pointer;
}
.sv-reply-input::placeholder { color: rgba(255,255,255,.6); }
.sv-send-btn {
  background: none;
  border: none;
  color: #fff;
  padding: 9px 12px;
  cursor: pointer;
  transition: color .15s;
}
.sv-send-btn:hover { color: #405de6; }

/* ── Group nav buttons ── */
.sv-nav-btn {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,.15);
  backdrop-filter: blur(4px);
  border: none;
  color: #fff;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3100;
  transition: background .15s;
  font-size: 1rem;
}
.sv-nav-btn:hover { background: rgba(255,255,255,.3); }
.sv-nav-prev { left: calc(50% - 220px); }
.sv-nav-next { right: calc(50% - 220px); }

@media (max-width: 480px) {
  .sv-nav-prev { left: 4px; }
  .sv-nav-next { right: 4px; }
}
</style>
