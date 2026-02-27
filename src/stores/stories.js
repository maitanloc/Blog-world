/**
 * Stories Store
 * Manages Facebook-like Stories with privacy, music, effects, stickers
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'
import { useNotificationStore } from './notifications'
import { STORAGE_KEYS, SUCCESS_MESSAGES } from '../utils/constants'

// ── helpers ──────────────────────────────────────────────────────────────────

const getItem = (key, fallback = null) => {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch { return fallback }
}

const setItem = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* quota exceeded */ }
}

// Seed stories for demo (shown even before any user creates one)
const SEED_STORIES = [
    {
        id: 'seed-1',
        authorId: 'seed-user-1',
        authorName: 'Minh Anh',
        authorAvatar: 'https://ui-avatars.com/api/?name=Minh+Anh&background=405DE6&color=fff',
        background: { type: 'gradient', value: 'linear-gradient(135deg,#405de6,#833ab4,#c13584,#e1306c)' },
        overlays: [
            { id: 'o1', type: 'text', content: 'Chào buổi sáng! ☀️', x: 50, y: 40, rotation: 0, fontSize: 32, color: '#ffffff', fontFamily: 'Outfit', shadow: true }
        ],
        music: { id: 'm1', title: 'Happy Vibes', artist: 'Bensound', streamUrl: 'https://www.bensound.com/bensound-music/bensound-sunny.mp3', coverUrl: '' },
        effect: 'none',
        duration: 5000,
        privacy: 'public',
        viewers: [],
        likedBy: [],
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 'seed-2',
        authorId: 'seed-user-2',
        authorName: 'Quang Huy',
        authorAvatar: 'https://ui-avatars.com/api/?name=Quang+Huy&background=e1306c&color=fff',
        background: { type: 'color', value: '#0f0c29' },
        overlays: [
            { id: 'o2', type: 'text', content: '🌙 Late night coding...', x: 50, y: 50, rotation: -5, fontSize: 28, color: '#a78bfa', fontFamily: 'Roboto Mono', shadow: true },
            { id: 'o3', type: 'emoji', content: '💻', x: 70, y: 65, rotation: 10, fontSize: 48, color: '#ffffff', fontFamily: 'serif', shadow: false }
        ],
        music: null,
        effect: 'neon',
        duration: 5000,
        privacy: 'public',
        viewers: [],
        likedBy: [],
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(Date.now() + 19 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 'seed-3',
        authorId: 'seed-user-3',
        authorName: 'Thu Lan',
        authorAvatar: 'https://ui-avatars.com/api/?name=Thu+Lan&background=fd7235&color=fff',
        background: { type: 'gradient', value: 'linear-gradient(135deg,#f6d365,#fda085)' },
        overlays: [
            { id: 'o4', type: 'text', content: 'Sắp tới hè rồi! 🏖️', x: 50, y: 45, rotation: 0, fontSize: 30, color: '#fff', fontFamily: 'Outfit', shadow: true }
        ],
        music: null,
        effect: 'none',
        duration: 5000,
        privacy: 'public',
        viewers: [],
        likedBy: [],
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString()
    }
]

// ── store ─────────────────────────────────────────────────────────────────────

export const useStoryStore = defineStore('stories', () => {
    const stories = ref([])
    const loading = ref(false)
    const error = ref(null)

    // ── Initialize ────────────────────────────────────────────────────────────
    const initializeStories = () => {
        const stored = getItem(STORAGE_KEYS.STORIES)
        if (stored && stored.length > 0) {
            // Merge seed stories with user stories (keep seed ones if not expired)
            const now = Date.now()
            const valid = stored.filter(s => new Date(s.expiresAt).getTime() > now)
            // Add any seed stories not already in storage
            const existingIds = new Set(valid.map(s => s.id))
            const seedsToAdd = SEED_STORIES.filter(s =>
                !existingIds.has(s.id) && new Date(s.expiresAt).getTime() > now
            )
            stories.value = [...seedsToAdd, ...valid]
        } else {
            stories.value = [...SEED_STORIES]
            setItem(STORAGE_KEYS.STORIES, stories.value)
        }
    }

    // ── Computed ──────────────────────────────────────────────────────────────

    /** Stories still within 24h window */
    const activeStories = computed(() => {
        const now = Date.now()
        return stories.value.filter(s => new Date(s.expiresAt).getTime() > now)
    })

    /**
     * Stories grouped by author (for story bar display).
     * Filters based on current viewer's relationship with author.
     */
    const storiesGroupedByAuthor = computed(() => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id || null
        const now = Date.now()

        // Get the "friends" of the viewer based on interaction history
        const friendIds = getFriendIds(viewerId)

        // Filter active stories by privacy
        const visible = stories.value.filter(s => {
            if (new Date(s.expiresAt).getTime() <= now) return false
            if (s.privacy === 'public') return true
            if (s.privacy === 'only_me') return viewerId && s.authorId === viewerId
            if (s.privacy === 'friends') {
                if (!viewerId) return false
                return s.authorId === viewerId || friendIds.has(s.authorId)
            }
            return true
        })

        // Group by authorId
        const groups = {}
        visible.forEach(story => {
            if (!groups[story.authorId]) {
                groups[story.authorId] = {
                    authorId: story.authorId,
                    authorName: story.authorName,
                    authorAvatar: story.authorAvatar,
                    stories: []
                }
            }
            groups[story.authorId].stories.push(story)
        })

        // Sort within each group by createdAt
        Object.values(groups).forEach(g => {
            g.stories.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        })

        // Sort groups: logged-in user first, then unseen, then seen
        return Object.values(groups).sort((a, b) => {
            if (viewerId) {
                if (a.authorId === viewerId) return -1
                if (b.authorId === viewerId) return 1
            }
            const aUnseen = a.stories.some(s => !s.viewers.includes(viewerId))
            const bUnseen = b.stories.some(s => !s.viewers.includes(viewerId))
            if (aUnseen && !bUnseen) return -1
            if (!aUnseen && bUnseen) return 1
            return 0
        })
    })

    /** Get "friend" IDs — users who have interacted in posts store (mutual comment/like) */
    const getFriendIds = (viewerId) => {
        if (!viewerId) return new Set()
        try {
            const posts = JSON.parse(localStorage.getItem('blog_world_posts') || '[]')
            const friends = new Set()
            // Users who liked/commented on viewer's posts
            posts.forEach(post => {
                if (String(post.authorId) === String(viewerId)) {
                    ;(post.likedBy || []).forEach(uid => friends.add(String(uid)))
                    ;(post.comments || []).forEach(c => friends.add(String(c.userId)))
                }
                // Posts the viewer liked/commented on → those authors
                if ((post.likedBy || []).includes(viewerId)) {
                    friends.add(String(post.authorId))
                }
                if ((post.comments || []).some(c => String(c.userId) === String(viewerId))) {
                    friends.add(String(post.authorId))
                }
            })
            friends.delete(String(viewerId))
            return friends
        } catch { return new Set() }
    }

    // ── Seen ──────────────────────────────────────────────────────────────────

    const hasSeenAllStories = (authorId) => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id
        if (!viewerId) return false
        const group = storiesGroupedByAuthor.value.find(g => g.authorId === authorId)
        if (!group) return false
        return group.stories.every(s => s.viewers.includes(String(viewerId)))
    }

    const markViewed = (storyId) => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id
        if (!viewerId) return
        const story = stories.value.find(s => s.id === storyId)
        if (story && !story.viewers.includes(String(viewerId))) {
            story.viewers.push(String(viewerId))
            persist()
        }
    }

    // ── Like ──────────────────────────────────────────────────────────────────

    const toggleLike = (storyId) => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id
        if (!viewerId) return
        const story = stories.value.find(s => s.id === storyId)
        if (!story) return
        const idx = story.likedBy.indexOf(String(viewerId))
        if (idx === -1) story.likedBy.push(String(viewerId))
        else story.likedBy.splice(idx, 1)
        persist()
    }

    const isLikedByMe = (storyId) => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id
        if (!viewerId) return false
        const story = stories.value.find(s => s.id === storyId)
        return story ? story.likedBy.includes(String(viewerId)) : false
    }

    // ── Add Story ─────────────────────────────────────────────────────────────

    const addStory = async (storyData) => {
        loading.value = true
        error.value = null
        try {
            const authStore = useAuthStore()
            if (!authStore.user) throw new Error('Not authenticated')

            const story = {
                id: `story-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                authorId: String(authStore.user.id),
                authorName: authStore.user.name,
                authorAvatar: authStore.user.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user.name)}&background=405DE6&color=fff`,
                background: storyData.background || { type: 'color', value: '#405de6' },
                overlays: storyData.overlays || [],
                music: storyData.music || null,
                effect: storyData.effect || 'none',
                duration: 5000,
                privacy: storyData.privacy || 'public',
                viewers: [],
                likedBy: [],
                createdAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            }

            stories.value = [story, ...stories.value]
            persist()

            useNotificationStore().addNotification(SUCCESS_MESSAGES.STORY_CREATED, 'success')
            return { success: true, story }
        } catch (err) {
            error.value = err.message
            return { success: false, error: err.message }
        } finally {
            loading.value = false
        }
    }

    // ── Delete Story ──────────────────────────────────────────────────────────

    const deleteStory = (storyId) => {
        const authStore = useAuthStore()
        const viewerId = authStore.user?.id
        const story = stories.value.find(s => s.id === storyId)
        if (!story) return { success: false, error: 'Story not found' }
        if (String(story.authorId) !== String(viewerId)) return { success: false, error: 'Unauthorized' }
        stories.value = stories.value.filter(s => s.id !== storyId)
        persist()
        useNotificationStore().addNotification(SUCCESS_MESSAGES.STORY_DELETED, 'info')
        return { success: true }
    }

    // ── Persist ───────────────────────────────────────────────────────────────

    const persist = () => {
        // Only store non-seed stories? No — store all so seeds are not re-added each refresh
        const toStore = stories.value.map(s => ({
            ...s,
            // strip large base64 images from overlays to save space (optional)
        }))
        setItem(STORAGE_KEYS.STORIES, toStore)
    }

    // ── Boot ──────────────────────────────────────────────────────────────────

    initializeStories()

    return {
        stories,
        loading,
        error,
        activeStories,
        storiesGroupedByAuthor,
        addStory,
        deleteStory,
        markViewed,
        toggleLike,
        isLikedByMe,
        hasSeenAllStories,
    }
})
