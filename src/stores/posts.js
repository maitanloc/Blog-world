/**
 * Posts Store (Fixed)
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as postService from '../services/postService'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS, SUCCESS_MESSAGES, POST_SORT_OPTIONS } from '../utils/constants'
import { handleError } from '../utils/errorHandler'
import { useNotificationStore } from './notifications'
import { useAuthStore } from './auth'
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

    // ─── Computed ─────────────────────────────────────────────────────────

    /** Posts visible in the feed (filtered + sorted) */
    const filteredAndSortedPosts = computed(() => {
        let result = [...posts.value]

        // Search
        if (searchQuery.value && searchQuery.value.trim()) {
            const q = searchQuery.value.toLowerCase().trim()
            result = result.filter(p =>
                (p.title || '').toLowerCase().includes(q) ||
                (p.content || '').toLowerCase().includes(q) ||
                (p.authorName || '').toLowerCase().includes(q) ||
                (p.tags || []).some(t => t.toLowerCase().includes(q))
            )
        }

        // Filter by tag (currentFilter is a raw tag string)
        if (currentFilter.value) {
            result = result.filter(p =>
                p.tags && p.tags.includes(currentFilter.value)
            )
        }

        // Sort
        result = postService.sortPosts(result, currentSort.value)

        return result
    })

    /** Raw ref exposed as allPosts (for profile/user pages) */
    const allPosts = computed(() => posts.value)

    // ─── Getters ──────────────────────────────────────────────────────────

    const getPostById = (id) =>
        posts.value.find(p => String(p.id) === String(id))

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
        }
        return result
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
    const setFilter = (tag)   => { currentFilter.value = tag || null }
    const setSort   = (sort)  => { currentSort.value = sort || POST_SORT_OPTIONS.LATEST }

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

    // ─── Boot ─────────────────────────────────────────────────────────────
    initializePosts()

    return {
        // State
        posts: filteredAndSortedPosts,   // filtered list (used by HomeFeed)
        allPosts,                         // raw list (used by profile/user pages)
        loading,
        error,
        searchQuery,
        currentFilter,
        currentSort,
        // Getters (plain functions - not computed wrappers)
        getPostById,
        getPostsByAuthor,
        // Actions
        addPost,
        updatePost,
        deletePost,
        toggleLike,
        addComment,
        toggleCommentReaction,
        isLikedByUser,
        setSearch,
        setFilter,
        setSort,
        saveDraft,
        getDrafts,
        deleteDraft,
    }
})
