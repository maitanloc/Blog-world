<template>
  <div class="stats-page">
    <!-- Header -->
    <div class="post-card p-4 p-md-5 mb-3">
      <div class="d-flex align-items-center gap-3 mb-1">
        <div class="stats-hero-icon">
          <i class="bi bi-bar-chart-line-fill"></i>
        </div>
        <div>
          <h5 class="fw-extrabold mb-0" style="color: var(--text-primary)">Dashboard cá nhân</h5>
          <p class="text-sm mb-0" style="color: var(--text-muted)">Tổng quan tương tác và xu hướng tài khoản của bạn</p>
        </div>
        <span class="ms-auto badge-tag fw-semibold text-xs" style="background: rgba(64,93,230,.1); color: var(--primary);">
          <i class="bi bi-clock me-1"></i>{{ today }}
        </span>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="row g-3 mb-3">
      <div class="col-6 col-md-3" v-for="kpi in kpis" :key="kpi.label">
        <div class="kpi-card post-card p-3 h-100">
          <div class="kpi-icon-wrap mb-2" :style="{ background: kpi.bg }">
            <i :class="kpi.icon" :style="{ color: kpi.color }"></i>
          </div>
          <div class="kpi-value">{{ kpi.value }}</div>
          <div class="kpi-label">{{ kpi.label }}</div>
          <div v-if="kpi.sub" class="kpi-sub">{{ kpi.sub }}</div>
        </div>
      </div>
    </div>

    <!-- Row: Activity chart + Reaction breakdown -->
    <div class="row g-3 mb-3">
      <!-- 30-day posting activity -->
      <div class="col-12 col-md-7">
        <div class="post-card p-4 h-100">
          <div class="chart-title mb-3">
            <i class="bi bi-activity me-2" style="color: var(--primary)"></i>
            Hoạt động 30 ngày gần nhất
          </div>
          <div class="bar-chart" v-if="activityData.some(d => d.v > 0)">
            <div class="bar-group" v-for="d in activityData" :key="d.label">
              <div class="bar-wrap">
                <div
                  class="bar"
                  :style="{
                    height: (d.v / maxActivity * 100) + '%',
                    background: d.v > 0 ? 'var(--primary)' : 'var(--border)'
                  }"
                  :title="`${d.label}: ${d.v} bài`"
                ></div>
              </div>
              <div class="bar-label">{{ d.label }}</div>
            </div>
          </div>
          <div v-else class="empty-chart">
            <i class="bi bi-pencil-square fs-2 mb-2"></i>
            <p class="text-sm">Chưa có bài viết nào trong 30 ngày qua.<br>Hãy bắt đầu viết!</p>
          </div>
        </div>
      </div>

      <!-- Reaction breakdown -->
      <div class="col-12 col-md-5">
        <div class="post-card p-4 h-100">
          <div class="chart-title mb-3">
            <i class="bi bi-emoji-smile me-2" style="color: var(--primary)"></i>
            Phân loại cảm xúc nhận được
          </div>
          <div v-if="totalReactionsReceived > 0" class="d-flex flex-column gap-2">
            <div v-for="r in reactionBreakdown" :key="r.key" class="reaction-row">
              <span class="r-emoji">{{ r.emoji }}</span>
              <div class="r-bar-wrap">
                <div
                  class="r-bar"
                  :style="{ width: (r.count / totalReactionsReceived * 100) + '%', background: r.color }"
                ></div>
              </div>
              <span class="r-count text-xs fw-bold">{{ r.count }}</span>
            </div>
          </div>
          <div v-else class="empty-chart">
            <i class="bi bi-heart fs-2 mb-2"></i>
            <p class="text-sm">Chưa có ai thả cảm xúc cho bài viết của bạn.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Row: Writing streak + Top posts -->
    <div class="row g-3 mb-3">
      <!-- Writing streak + weekly -->
      <div class="col-12 col-md-4">
        <div class="post-card p-4 h-100">
          <div class="chart-title mb-3">
            <i class="bi bi-fire me-2 text-warning"></i>Chuỗi hoạt động
          </div>
          <div class="streak-display text-center py-2">
            <div class="streak-number">{{ writingStreak }}</div>
            <div class="streak-label">ngày liên tiếp</div>
          </div>
          <hr style="border-color: var(--border)">
          <!-- Weekly heatmap (7 squares) -->
          <div class="chart-title mb-2 mt-2">
            <i class="bi bi-calendar3-week me-2" style="color: var(--primary)"></i>7 ngày vừa qua
          </div>
          <div class="week-grid">
            <div
              v-for="(d, i) in weekActivity"
              :key="i"
              class="week-cell"
              :class="d.active ? 'active' : ''"
              :title="d.label + (d.active ? ': có hoạt động' : ': không có')"
            >
              <span>{{ d.day }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top posts -->
      <div class="col-12 col-md-8">
        <div class="post-card p-4 h-100">
          <div class="chart-title mb-3">
            <i class="bi bi-trophy-fill me-2" style="color: #f59e0b;"></i>Bài viết nổi bật nhất
          </div>
          <div v-if="topPosts.length" class="d-flex flex-column gap-2">
            <RouterLink
              v-for="(post, i) in topPosts"
              :key="post.id"
              :to="`/post/${post.id}`"
              class="top-post-item text-decoration-none d-flex align-items-center gap-3"
            >
              <div class="top-rank" :class="`rank-${i+1}`">{{ i + 1 }}</div>
              <div class="flex-grow-1 min-width-0">
                <div class="fw-semibold text-sm line-clamp-1" style="color: var(--text-primary)">{{ post.title }}</div>
                <div class="text-xs d-flex gap-3 mt-1" style="color: var(--text-muted)">
                  <span><i class="bi bi-heart-fill me-1" style="color:#e1306c"></i>{{ post.likes || 0 }}</span>
                  <span><i class="bi bi-chat-fill me-1" style="color:var(--primary)"></i>{{ post.comments?.length || 0 }}</span>
                  <span><i class="bi bi-eye-fill me-1"></i>{{ post.views || 0 }}</span>
                </div>
              </div>
              <i class="bi bi-chevron-right text-xs flex-shrink-0" style="color: var(--text-muted)"></i>
            </RouterLink>
          </div>
          <div v-else class="empty-chart">
            <i class="bi bi-file-earmark-text fs-2 mb-2"></i>
            <p class="text-sm">Bạn chưa có bài viết nào. Hãy tạo bài đầu tiên!</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Engagement rate card -->
    <div class="post-card p-4">
      <div class="chart-title mb-3">
        <i class="bi bi-graph-up-arrow me-2" style="color: var(--primary)"></i>Tỉ lệ tương tác
      </div>
      <div class="row g-3">
        <div class="col-12 col-sm-4" v-for="m in engagementMetrics" :key="m.label">
          <div class="engagement-metric p-3 rounded-3" style="border: 1px solid var(--border); background: var(--bg);">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-sm fw-semibold" style="color: var(--text-secondary)">{{ m.label }}</span>
              <i :class="m.icon" style="color: var(--primary)"></i>
            </div>
            <!-- Mini progress bar -->
            <div class="eng-bar-wrap">
              <div class="eng-bar" :style="{ width: Math.min(m.pct, 100) + '%', background: m.color }"></div>
            </div>
            <div class="mt-1 fw-bold text-sm" :style="{ color: m.color }">{{ m.display }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePostStore } from '../../stores/posts'
import { useAuthStore } from '../../stores/auth'

const postStore  = usePostStore()
const authStore  = useAuthStore()
const uid        = computed(() => authStore.user?.id)

const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' })

// My posts (raw list, not filtered)
const myPosts = computed(() =>
  (postStore.allPosts || postStore.posts).filter(p => String(p.authorId) === String(uid.value))
)

// ─── KPIs ─────────────────────────────────────────────────────────────
const totalPosts    = computed(() => myPosts.value.length)
const totalLikes    = computed(() => myPosts.value.reduce((s, p) => s + (p.likes || 0), 0))
const totalComments = computed(() => myPosts.value.reduce((s, p) => s + (p.comments?.length || 0), 0))
const totalViews    = computed(() => myPosts.value.reduce((s, p) => s + (p.views || 0), 0))

// Reaction data from localStorage (all posts)
const allReactionsData = computed(() => {
  try { return JSON.parse(localStorage.getItem('blog_world_post_reactions') || '{}') } catch { return {} }
})

// Count reactions received on MY posts
const totalReactionsReceived = computed(() => {
  let count = 0
  myPosts.value.forEach(p => {
    const postReactions = allReactionsData.value[String(p.id)] || {}
    count += Object.keys(postReactions).length
  })
  return count
})

const kpis = computed(() => [
  { label: 'Bài viết',       value: totalPosts.value,    icon: 'bi bi-file-earmark-text-fill', bg: 'rgba(64,93,230,.1)',  color: '#405de6', sub: 'đã đăng' },
  { label: 'Lượt cảm xúc',  value: totalReactionsReceived.value, icon: 'bi bi-emoji-smile-fill', bg: 'rgba(225,48,108,.1)', color: '#e1306c', sub: 'nhận được' },
  { label: 'Bình luận',      value: totalComments.value, icon: 'bi bi-chat-dots-fill',          bg: 'rgba(16,185,129,.1)', color: '#10b981', sub: 'nhận được' },
  { label: 'Lượt xem',       value: totalViews.value,    icon: 'bi bi-eye-fill',                bg: 'rgba(245,158,11,.1)', color: '#f59e0b', sub: 'tổng cộng' },
])

// ─── 30-day activity bar chart ─────────────────────────────────────────
const activityData = computed(() => {
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().slice(0, 10)
    const label = i === 0 ? 'Hôm nay' : i === 1 ? 'Hôm qua' : `${d.getDate()}/${d.getMonth()+1}`
    const v = myPosts.value.filter(p => (p.createdAt || '').startsWith(dateStr)).length
    // Show every 5th label + today to avoid clutter
    days.push({ label: (i % 5 === 0 || i === 0) ? label : '', v })
  }
  return days
})
const maxActivity = computed(() => Math.max(1, ...activityData.value.map(d => d.v)))

// ─── Reaction breakdown ────────────────────────────────────────────────
const REACTIONS_DEF = [
  { key: 'heart',  emoji: '❤️', color: '#e1306c' },
  { key: 'haha',   emoji: '😆', color: '#f59e0b' },
  { key: 'wow',    emoji: '😮', color: '#f59e0b' },
  { key: 'sad',    emoji: '😢', color: '#0ea5e9' },
  { key: 'angry',  emoji: '😡', color: '#ef4444' },
  { key: 'care',   emoji: '👏', color: '#10b981' },
]

const reactionBreakdown = computed(() => {
  const counts = {}
  myPosts.value.forEach(p => {
    const pr = allReactionsData.value[String(p.id)] || {}
    Object.values(pr).forEach(r => { counts[r] = (counts[r] || 0) + 1 })
  })
  return REACTIONS_DEF
    .map(r => ({ ...r, count: counts[r.key] || 0 }))
    .filter(r => r.count > 0)
    .sort((a, b) => b.count - a.count)
})

// ─── Writing streak ────────────────────────────────────────────────────
const writingStreak = computed(() => {
  const postDates = new Set(myPosts.value.map(p => (p.createdAt || '').slice(0, 10)))
  let streak = 0
  const d = new Date()
  while (true) {
    const ds = d.toISOString().slice(0, 10)
    if (postDates.has(ds)) { streak++; d.setDate(d.getDate() - 1) }
    else break
  }
  return streak
})

// ─── Week heatmap (last 7 days) ────────────────────────────────────────
const weekActivity = computed(() => {
  const postDates = new Set(myPosts.value.map(p => (p.createdAt || '').slice(0, 10)))
  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const ds = d.toISOString().slice(0, 10)
    return {
      day: days[d.getDay()],
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      active: postDates.has(ds)
    }
  })
})

// ─── Top posts ─────────────────────────────────────────────────────────
const topPosts = computed(() =>
  [...myPosts.value]
    .sort((a, b) => ((b.likes || 0) + (b.comments?.length || 0) * 2) - ((a.likes || 0) + (a.comments?.length || 0) * 2))
    .slice(0, 5)
)

// ─── Engagement metrics ────────────────────────────────────────────────
const engagementMetrics = computed(() => {
  const posts = totalPosts.value || 1
  return [
    {
      label: 'Cảm xúc / bài viết',
      display: (totalReactionsReceived.value / posts).toFixed(1),
      pct: Math.min((totalReactionsReceived.value / posts) * 20, 100),
      icon: 'bi bi-heart-fill',
      color: '#e1306c'
    },
    {
      label: 'Bình luận / bài viết',
      display: (totalComments.value / posts).toFixed(1),
      pct: Math.min((totalComments.value / posts) * 20, 100),
      icon: 'bi bi-chat-dots-fill',
      color: '#405de6'
    },
    {
      label: 'Lượt xem / bài viết',
      display: Math.round(totalViews.value / posts).toLocaleString(),
      pct: Math.min((totalViews.value / posts) / 5, 100),
      icon: 'bi bi-eye-fill',
      color: '#f59e0b'
    },
  ]
})
</script>

<style scoped>
.stats-hero-icon {
  width: 48px; height: 48px;
  border-radius: 14px;
  background: rgba(64,93,230,.12);
  color: var(--primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.4rem;
  flex-shrink: 0;
}

/* ── KPI Cards ── */
.kpi-card { transition: box-shadow .15s; }
.kpi-card:hover { box-shadow: var(--shadow-soft); }
.kpi-icon-wrap {
  width: 36px; height: 36px;
  border-radius: 10px;
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 1.1rem;
}
.kpi-value { font-size: 1.7rem; font-weight: 900; color: var(--text-primary); line-height: 1.1; }
.kpi-label { font-size: .75rem; font-weight: 700; color: var(--text-secondary); margin-top: 2px; text-transform: uppercase; letter-spacing: .04em; }
.kpi-sub   { font-size: .7rem; color: var(--text-muted); }

/* ── Chart header ── */
.chart-title {
  font-weight: 700;
  font-size: .875rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}

/* ── Bar chart ── */
.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 140px;
}
.bar-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}
.bar-wrap {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
}
.bar {
  width: 100%;
  min-height: 3px;
  border-radius: 3px 3px 0 0;
  transition: height .3s ease;
  opacity: .85;
}
.bar:hover { opacity: 1; }
.bar-label { font-size: .55rem; color: var(--text-muted); margin-top: 2px; text-align: center; white-space: nowrap; }

/* ── Empty state ── */
.empty-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 120px;
  color: var(--text-muted);
  text-align: center;
}

/* ── Reaction rows ── */
.reaction-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.r-emoji { font-size: 1.2rem; width: 26px; flex-shrink: 0; }
.r-bar-wrap {
  flex: 1;
  height: 8px;
  background: var(--border);
  border-radius: 100px;
  overflow: hidden;
}
.r-bar {
  height: 100%;
  border-radius: 100px;
  transition: width .4s cubic-bezier(.22,1,.36,1);
}
.r-count { width: 24px; text-align: right; flex-shrink: 0; color: var(--text-muted); }

/* ── Streak ── */
.streak-display { }
.streak-number {
  font-size: 3rem;
  font-weight: 900;
  line-height: 1;
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.streak-label { font-size: .8rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: .05em; }

/* ── Week heatmap ── */
.week-grid {
  display: flex;
  gap: 6px;
}
.week-cell {
  flex: 1;
  aspect-ratio: 1;
  border-radius: 8px;
  background: var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: .65rem;
  font-weight: 700;
  color: var(--text-muted);
  transition: background .2s;
}
.week-cell.active {
  background: var(--primary);
  color: #fff;
}

/* ── Top posts ── */
.top-post-item {
  padding: 10px 12px;
  border-radius: 10px;
  transition: background .15s;
}
.top-post-item:hover { background: var(--bg); }

.top-rank {
  width: 28px; height: 28px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: .85rem;
  font-weight: 900;
  flex-shrink: 0;
  background: var(--border);
  color: var(--text-muted);
}
.top-rank.rank-1 { background: linear-gradient(135deg,#f59e0b,#fd7e14); color: #fff; }
.top-rank.rank-2 { background: linear-gradient(135deg,#94a3b8,#64748b); color: #fff; }
.top-rank.rank-3 { background: linear-gradient(135deg,#d97706,#92400e); color: #fff; }

/* ── Engagement ── */
.eng-bar-wrap {
  height: 6px;
  background: var(--border);
  border-radius: 100px;
  overflow: hidden;
}
.eng-bar {
  height: 100%;
  border-radius: 100px;
  transition: width .5s ease;
}
</style>
