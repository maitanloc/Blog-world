/**
 * Posts Store (Fixed)
 */

import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import * as postService from '../services/postService'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS, SUCCESS_MESSAGES, POST_SORT_OPTIONS } from '../utils/constants'
import { handleError } from '../utils/errorHandler'
import { useNotificationStore } from './notifications'
import { useAuthStore } from './auth'
import { useUserStore } from './user'
import { useAchievementStore } from './achievements'
import seedData from '../services/seed-data.json'

export const usePostStore = defineStore('posts', () => {
    // State
    const posts = ref([])
    const loading = ref(false)
    const error = ref(null)
    const currentFilter = ref(null)   // raw tag string or null
    const currentSort = ref(POST_SORT_OPTIONS.LATEST)
    const searchQuery = ref('')

    // ─── Initialize ───────────────────────────────────────────────────────
    const initializePosts = () => {
        const storedPosts = storageService.getItem(STORAGE_KEYS.POSTS)

        if (storedPosts && storedPosts.length > 0) {
            posts.value = storedPosts
        } else {
            posts.value = seedData.posts.map(p => ({
                ...p,
                authorHandle: p.authorHandle || ('@' + (p.authorName || 'user').replace(/\s+/g, '').toLowerCase()),
                likes: p.likes || 0,
                views: p.views || Math.floor(Math.random() * 1000),
                tags: p.tags || ['general'],
                comments: (p.comments || []).map(c => ({
                    id: c.id || Date.now() + Math.random(),
                    content: c.content,
                    authorName: c.userName || c.authorName,
                    authorAvatar: c.userAvatar || c.authorAvatar || '',
                    userId: c.userId,
                    likes: c.likes || 0,
                    createdAt: c.createdAt || new Date().toISOString()
                }))
            }))
            storageService.setItem(STORAGE_KEYS.POSTS, posts.value)
        }
    }

    // ─── Filters & Sorts ─────────────────────────────────────────────────────
    const activeFilter = ref('')
    const activeMood   = ref('')
    const sortBy       = ref(POST_SORT_OPTIONS.LATEST)

    const setFilter = (tag) => {
        activeFilter.value = activeFilter.value === tag ? '' : tag
        activeMood.value = '' // Clear mood filter if picking tag
    }

    const setMoodFilter = (moodId) => {
        activeMood.value = activeMood.value === moodId ? '' : moodId
        activeFilter.value = '' // Clear tag filter if picking mood
    }

    // Sort order helpers...
    const _sortLatest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    const _sortOldest = (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    const _sortTop = (a, b) => (b.likes || 0) - (a.likes || 0)

    const filteredPosts = computed(() => {
        let res = allPosts.value

        // Search
        if (searchQuery.value && searchQuery.value.trim()) {
            const q = searchQuery.value.toLowerCase().trim()
            res = res.filter(p =>
                (p.title || '').toLowerCase().includes(q) ||
                (p.content || '').toLowerCase().includes(q) ||
                (p.authorName || '').toLowerCase().includes(q) ||
                (p.tags || []).some(t => t.toLowerCase().includes(q))
            )
        }

        if (activeFilter.value) {
            res = res.filter(p => (p.tags || []).map(t => t.toLowerCase().trim()).includes(activeFilter.value.toLowerCase().trim()))
        }
        if (activeMood.value) {
            res = res.filter(p => p.mood === activeMood.value)
        }
        
        switch (sortBy.value) {
            case POST_SORT_OPTIONS.LATEST:
                res.sort(_sortLatest)
                break
            case POST_SORT_OPTIONS.OLDEST:
                res.sort(_sortOldest)
                break
            case POST_SORT_OPTIONS.TOP:
                res.sort(_sortTop)
                break
            default:
                res.sort(_sortLatest)
        }
        return res
    })

    // ─── Computed ─────────────────────────────────────────────────────────

    /** Raw ref exposed as allPosts (for profile/user pages) */
    const allPosts = computed(() => posts.value)

    const trendingTags = computed(() => {
        const tagCounts = {}
        allPosts.value.forEach(post => {
            (post.tags || []).forEach(tag => {
                const lowerTag = tag.toLowerCase().trim()
                tagCounts[lowerTag] = (tagCounts[lowerTag] || 0) + 1
            })
        })
        return Object.entries(tagCounts)
            .sort(([, countA], [, countB]) => countB - countA)
            .slice(0, 10) // Top 10 trending tags
            .map(([tag]) => tag)
    })

    // ─── Getters ──────────────────────────────────────────────────────────

    const getPostById = (id) =>
        posts.value.find(p => String(p.id) === String(id))

    const bookmarkedPosts = computed(() => {
        return allPosts.value.filter(p => useUserStore().bookmarkedPostIds.includes(p.id))
    })

    const getPostsBySeries = (seriesId) => {
        if (!seriesId) return []
        return allPosts.value
            .filter(p => p.seriesId === seriesId)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    }

    const getPostsByAuthor = (authorId) =>
        posts.value.filter(p => String(p.authorId) === String(authorId))

    // ─── Actions ─────────────────────────────────────────────────────────

    const addPost = async (postData) => {
        loading.value = true
        error.value = null
        try {
            const authStore = useAuthStore()
            if (!authStore.user) throw new Error('User not authenticated')

            const result = postService.createPost(postData, authStore.user)
            if (result.success) {
                posts.value = postService.getAllPosts()
                useNotificationStore().addNotification(SUCCESS_MESSAGES.POST_CREATED, 'success')
                useAchievementStore().evaluateAchievements() // Trigger achievement evaluation
                return { success: true, post: result.post }
            } else {
                error.value = result.error
                return { success: false, error: result.error }
            }
        } catch (err) {
            error.value = handleError(err)
            return { success: false, error: error.value }
        } finally {
            loading.value = false
        }
    }

    const updatePost = async (postId, updates) => {
        loading.value = true
        error.value = null
        try {
            const authStore = useAuthStore()
            if (!authStore.user) throw new Error('User not authenticated')

            const result = postService.updatePost(postId, updates, authStore.user.id)
            if (result.success) {
                posts.value = postService.getAllPosts()
                useNotificationStore().addNotification(SUCCESS_MESSAGES.POST_UPDATED, 'success')
                return { success: true, post: result.post }
            } else {
                error.value = result.error
                return { success: false, error: result.error }
            }
        } catch (err) {
            error.value = handleError(err)
            return { success: false, error: error.value }
        } finally {
            loading.value = false
        }
    }

    const deletePost = async (postId) => {
        try {
            const authStore = useAuthStore()
            if (!authStore.user) throw new Error('User not authenticated')

            const result = postService.deletePost(postId, authStore.user.id)
            if (result.success) {
                posts.value = postService.getAllPosts()
                useNotificationStore().addNotification(SUCCESS_MESSAGES.POST_DELETED, 'success')
                useAchievementStore().evaluateAchievements() // Trigger achievement evaluation
                return { success: true }
            }
            return { success: false, error: result.error }
        } catch (err) {
            return { success: false, error: handleError(err) }
        }
    }

    const toggleLike = (postId) => {
        const authStore = useAuthStore()
        if (!authStore.user) {
            useNotificationStore().addNotification('Bạn cần đăng nhập để thích bài viết', 'warning')
            return { success: false }
        }
        const result = postService.toggleLike(postId, authStore.user.id)
        if (result.success) {
            posts.value = postService.getAllPosts()
            // Notify post author (if we liked, not unliked)
            if (result.liked) {
                const post = posts.value.find(p => String(p.id) === String(postId))
                if (post && post.authorId !== authStore.user.id) {
                    useNotificationStore().addActivity('like', {
                        postId: String(postId),
                        postTitle: post.title,
                        fromUserId: authStore.user.id,
                        fromUserName: authStore.user.name,
                        fromUserAvatar: authStore.user.avatar || '',
                        targetUserId: post.authorId,
                    })
                }
            }
            useAchievementStore().evaluateAchievements() // Trigger achievement evaluation
        }
        return result
    }

    // ─── Emoji Reactions ──────────────────────────────────────────────────
    const REACTIONS_KEY = 'blog_world_post_reactions'

    // ← Reactive map: { postId: { userId: reactionType } }
    // This is what makes the UI update instantly when you react
    const reactionMap = ref((() => {
        try { return JSON.parse(localStorage.getItem(REACTIONS_KEY)) || {} } catch { return {} }
    })())

    const _saveReactions = () => localStorage.setItem(REACTIONS_KEY, JSON.stringify(reactionMap.value))

    /**
     * Toggle a reaction on a post.
     * If user already reacted the same emoji → remove it.
     * If user reacted different emoji → change to new one.
     */
    const toggleReaction = (postId, reactionType) => {
        const authStore = useAuthStore()
        if (!authStore.user) {
            useNotificationStore().addNotification('Bạn cần đăng nhập để thả cảm xúc', 'warning')
            return { success: false }
        }
        const pid = String(postId)
        const uid = String(authStore.user.id)

        // Deep-clone to ensure Vue reactivity triggers
        const updated = { ...reactionMap.value }
        if (!updated[pid]) updated[pid] = {}
        else updated[pid] = { ...updated[pid] }

        const prev = updated[pid][uid]
        if (prev === reactionType) {
            // same emoji → toggle off (unreact)
            delete updated[pid][uid]
        } else {
            if (!prev) {
                // first reaction → notify author
                const p2 = posts.value.find(p => String(p.id) === pid)
                if (p2 && p2.authorId !== authStore.user.id) {
                    useNotificationStore().addActivity('like', {
                        postId: pid,
                        postTitle: p2.title,
                        fromUserId: authStore.user.id,
                        fromUserName: authStore.user.name,
                        fromUserAvatar: authStore.user.avatar || '',
                        targetUserId: p2.authorId,
                    })
                }
            }
            updated[pid][uid] = reactionType
        }

        reactionMap.value = updated  // triggers Vue reactivity
        _saveReactions()
        useAchievementStore().evaluateAchievements() // Trigger achievement evaluation
        return { success: true }
    }

    /** Returns the reaction type string the current user has on a post, or null */
    const getUserReaction = (postId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return null
        return reactionMap.value[String(postId)]?.[String(authStore.user.id)] || null
    }

    /** Returns { reactionType: count, ... } for a post */
    const getReactionCounts = (postId) => {
        const postReactions = reactionMap.value[String(postId)] || {}
        const counts = {}
        Object.values(postReactions).forEach(r => { counts[r] = (counts[r] || 0) + 1 })
        return counts
    }

    const addComment = async (postId, content, parentId = null) => {
        try {
            const authStore = useAuthStore()
            if (!authStore.user) throw new Error('User not authenticated')

            const result = postService.addComment(postId, { content, parentId }, authStore.user)
            if (result.success) {
                posts.value = postService.getAllPosts()
                useNotificationStore().addNotification(SUCCESS_MESSAGES.COMMENT_ADDED, 'success')

                // Notify post author
                const post = posts.value.find(p => String(p.id) === String(postId))
                if (post && post.authorId !== authStore.user.id) {
                    useNotificationStore().addActivity(parentId ? 'reply' : 'comment', {
                        postId: String(postId),
                        postTitle: post.title,
                        fromUserId: authStore.user.id,
                        fromUserName: authStore.user.name,
                        fromUserAvatar: authStore.user.avatar || '',
                        targetUserId: post.authorId,
                    })
                }

                return { success: true, comment: result.comment }
            }
            return { success: false, error: result.error }
        } catch (err) {
            return { success: false, error: handleError(err) }
        }
    }

    const toggleCommentReaction = (postId, commentId, emoji) => {
        const authStore = useAuthStore()
        if (!authStore.user) return { success: false }
        const result = postService.toggleCommentReaction(postId, commentId, emoji, authStore.user.id)
        if (result.success) posts.value = postService.getAllPosts()
        return result
    }

    const isLikedByUser = (postId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return false
        const likedPosts = storageService.getItem(STORAGE_KEYS.LIKED_POSTS, {})
        const userLiked = likedPosts[authStore.user.id] || []
        return userLiked.includes(String(postId))
    }

    // Filter / sort / search setters
    const setSearch = (query) => { searchQuery.value = query || '' }
    // const setFilter = (tag)   => { currentFilter.value = tag || null } // Replaced by new setFilter
    const setSort   = (sort)  => { sortBy.value = sort || POST_SORT_OPTIONS.LATEST } // Updated to use sortBy

    // Drafts
    const saveDraft = (draftData) => {
        const authStore = useAuthStore()
        if (!authStore.user) return null
        const draft = postService.saveDraft(draftData, authStore.user.id)
        useNotificationStore().addNotification(SUCCESS_MESSAGES.DRAFT_SAVED, 'success')
        return draft
    }

    const getDrafts = () => {
        const authStore = useAuthStore()
        if (!authStore.user) return []
        return postService.getDrafts(authStore.user.id)
    }

    const deleteDraft = (draftId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return
        postService.deleteDraft(draftId, authStore.user.id)
    }

    const deleteComment = (postId, commentId) => {
        // Placeholder for deleteComment logic
        console.log(`Deleting comment ${commentId} from post ${postId}`);
        // In a real app, you'd call a service here and update posts.value
        return { success: true };
    }

    const loadDataFromLocal = () => {
        // Placeholder for loadDataFromLocal logic
        console.log("Loading data from local storage");
        initializePosts(); // Re-initialize posts from local storage or seed data
    }

    // ─── Boot ─────────────────────────────────────────────────────────────
    initializePosts()

    return {
        // State
        posts: filteredPosts,   // filtered list (used by HomeFeed)
        allPosts,                         // raw list (used by profile/user pages)
        loading,
        error,
        searchQuery, // Keep searchQuery as it's still used
        activeFilter,
        activeMood,
        sortBy,
        filteredPosts,
        trendingTags,
        bookmarkedPosts,

        // Getters (plain functions - not computed wrappers)
        getPostById,
        getPostsByAuthor,
        getPostsBySeries,
        
        // Actions
        addPost,
        updatePost,
        deletePost,
        toggleLike,
        toggleReaction,
        getUserReaction,
        getReactionCounts,
        addComment,
        deleteComment,
        toggleCommentReaction,
        isLikedByUser,
        setSearch,
        setFilter,
        setMoodFilter,
        setSort,
        saveDraft,
        getDrafts,
        deleteDraft,
        loadDataFromLocal,
    }
})
