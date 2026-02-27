/**
 * Achievements Store
 * Awards badges automatically based on user activity.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'
import { usePostStore } from './posts'
import { useUserStore } from './user'
import { useFollowStore } from './follow'
import { useSeriesStore } from './series'

const key = (uid) => `bw_achievements_${uid}`

const BADGE_DEFS = [
  { id: 'first_post',  icon: '✍️', label: 'Tác giả đầu tiên',  desc: 'Đăng bài viết đầu tiên',         color: '#405de6' },
  { id: 'post_5',      icon: '📚', label: 'Nhà văn tiềm năng', desc: 'Đăng 5 bài viết',                 color: '#833ab4' },
  { id: 'post_10',     icon: '🏅', label: 'Blogger chuyên nghiệp', desc: 'Đăng 10 bài viết',            color: '#f59e0b' },
  { id: 'likes_10',    icon: '❤️', label: 'Được yêu thích',    desc: 'Nhận tổng cộng 10 lượt thích',    color: '#e1306c' },
  { id: 'likes_50',    icon: '🔥', label: 'Viral!',            desc: 'Nhận tổng cộng 50 lượt thích',    color: '#ef4444' },
  { id: 'comments_5',  icon: '💬', label: 'Người truyền cảm hứng', desc: 'Nhận 5 bình luận',           color: '#10b981' },
  { id: 'streak_3',    icon: '⚡', label: 'Chuỗi 3 ngày',      desc: 'Viết bài 3 ngày liên tiếp',       color: '#f59e0b' },
  { id: 'streak_7',    icon: '🌟', label: 'Chuỗi 7 ngày',      desc: 'Viết bài 7 ngày liên tiếp',       color: '#405de6' },
  { id: 'friend_first',icon: '🤝', label: 'Kết nối đầu tiên',  desc: 'Thêm người bạn đầu tiên',         color: '#833ab4' },
  { id: 'follower_1',  icon: '👥', label: 'Có fan đầu tiên',   desc: 'Có 1 người theo dõi',             color: '#c13584' },
  { id: 'series_first',icon: '📖', label: 'Tác giả series',    desc: 'Tạo series bài viết đầu tiên',    color: '#0ea5e9' },
  { id: 'bookmarked',  icon: '🔖', label: 'Đáng đọc lại',      desc: 'Được ai đó bookmark bài của bạn', color: '#64748b' },
]

export const useAchievementStore = defineStore('achievements', () => {
    const authStore = useAuthStore()
    const earnedIds = ref([])
    const pendingToast = ref(null)  // badge to show in toast

    const loadForUser = (uid) => {
        if (!uid) { earnedIds.value = []; return }
        try { earnedIds.value = JSON.parse(localStorage.getItem(key(uid)) || '[]') } catch { earnedIds.value = [] }
    }

    const _save = () => {
        const uid = authStore.user?.id
        if (!uid) return
        localStorage.setItem(key(uid), JSON.stringify(earnedIds.value))
    }

    const earned = computed(() => BADGE_DEFS.filter(b => earnedIds.value.includes(b.id)))
    const allBadges = BADGE_DEFS

    const getEarnedForUser = (uid) => {
        if (!uid) return []
        try {
            const ids = JSON.parse(localStorage.getItem(key(uid)) || '[]')
            return BADGE_DEFS.filter(b => ids.includes(b.id))
        } catch { return [] }
    }

    /**
     * Check and award new badges based on current stats.
     * Call this after any user action (post create, receive like, etc.)
     */
    const checkAndAward = (stats = {}) => {
        const { postCount = 0, totalLikes = 0, totalComments = 0, streak = 0, friends = 0, followers = 0, hasSeries = false } = stats
        const toCheck = []

        if (postCount >= 1)  toCheck.push('first_post')
        if (postCount >= 5)  toCheck.push('post_5')
        if (postCount >= 10) toCheck.push('post_10')
        if (totalLikes >= 10) toCheck.push('likes_10')
        if (totalLikes >= 50) toCheck.push('likes_50')
        if (totalComments >= 5) toCheck.push('comments_5')
        if (streak >= 3) toCheck.push('streak_3')
        if (streak >= 7) toCheck.push('streak_7')
        if (friends >= 1) toCheck.push('friend_first')
        if (followers >= 1) toCheck.push('follower_1')
        if (hasSeries) toCheck.push('series_first')

        toCheck.forEach(id => {
            if (!earnedIds.value.includes(id)) {
                earnedIds.value = [...earnedIds.value, id]
                const badge = BADGE_DEFS.find(b => b.id === id)
                if (badge) pendingToast.value = badge
                _save()
            }
        })
    }

    const awardManual = (badgeId) => {
        if (!earnedIds.value.includes(badgeId)) {
            earnedIds.value = [...earnedIds.value, badgeId]
            const badge = BADGE_DEFS.find(b => b.id === badgeId)
            if (badge) pendingToast.value = badge
            _save()
        }
    }

    const clearToast = () => { pendingToast.value = null }

    /**
     * Gathers all stats from other stores and evaluates if any new badge should be awarded.
     */
    const evaluateAchievements = () => {
        if (!authStore.user) return
        
        const postStore = usePostStore()
        const userStore = useUserStore()
        const followStore = useFollowStore()
        const seriesStore = useSeriesStore()

        const uid = authStore.user.id
        
        // My posts
        const myPosts = postStore.allPosts.filter(p => p.authorId === uid)
        const postCount = myPosts.length
        
        let totalLikes = 0
        let totalComments = 0
        myPosts.forEach(p => {
            // Count reactions (likes/hearts/etc)
            const rx = postStore.allReactionsData?.[String(p.id)] || {}
            totalLikes += Object.values(rx).length
            // Fallback to p.likes if rx is empty
            if (Object.keys(rx).length === 0) totalLikes += (p.likes || 0)

            totalComments += (p.comments || []).length
        })

        // Streak
        const postDates = new Set(myPosts.map(p => (p.createdAt || '').slice(0, 10)))
        let streak = 0
        const d = new Date()
        while (true) {
            const ds = d.toISOString().slice(0, 10)
            if (postDates.has(ds)) { streak++; d.setDate(d.getDate() - 1) }
            else break
        }

        const friends = userStore.getMyFriends().length
        const followers = followStore.getFollowers(uid).length
        const hasSeries = seriesStore.mySeries.length > 0

        checkAndAward({ postCount, totalLikes, totalComments, streak, friends, followers, hasSeries })
    }

    // Initialize
    loadForUser(authStore.user?.id)

    return { earned, allBadges, earnedIds, pendingToast, loadForUser, getEarnedForUser, checkAndAward, awardManual, clearToast, evaluateAchievements }
})
