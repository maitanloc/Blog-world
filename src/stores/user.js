/**
 * User Store - Extended with friend request system
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS } from '../utils/constants'
import { useAuthStore } from './auth'
import { usePostStore } from './posts'

const FRIENDS_KEY = 'blog_world_friends'

export const useUserStore = defineStore('user', () => {
    const bookmarks = ref([])
    const preferences = ref({ theme: 'light', emailNotifications: true, language: 'vi' })

    const initialize = () => {
        const authStore = useAuthStore()
        if (!authStore.user) return
        const stored = storageService.getItem(STORAGE_KEYS.BOOKMARKS, {})
        bookmarks.value = stored[authStore.user.id] || []
    }

    // ── Bookmarks ─────────────────────────────────────────────────────
    const isBookmarked = computed(() => (postId) => bookmarks.value.includes(String(postId)))

    const bookmarkedPosts = computed(() => {
        const postStore = usePostStore()
        return bookmarks.value.map(id => postStore.getPostById(id)).filter(Boolean)
    })

    const userStats = computed(() => {
        const authStore = useAuthStore()
        const postStore = usePostStore()
        if (!authStore.user) return null
        const userPosts = postStore.getPostsByAuthor(authStore.user.id)
        return {
            postsCount: userPosts.length,
            totalLikes: userPosts.reduce((s, p) => s + (p.likes || 0), 0),
            totalComments: userPosts.reduce((s, p) => s + (p.comments?.length || 0), 0),
            bookmarksCount: bookmarks.value.length,
        }
    })

    const toggleBookmark = (postId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return false
        const str = String(postId)
        const idx = bookmarks.value.indexOf(str)
        if (idx >= 0) bookmarks.value.splice(idx, 1)
        else bookmarks.value.push(str)
        const all = storageService.getItem(STORAGE_KEYS.BOOKMARKS, {})
        all[authStore.user.id] = bookmarks.value
        storageService.setItem(STORAGE_KEYS.BOOKMARKS, all)
        return idx < 0
    }

    // ── Follow System ─────────────────────────────────────────────────
    const getFollowing = (userId) => {
        const data = storageService.getItem(STORAGE_KEYS.FOLLOWS, {})
        return data[String(userId)] || []
    }
    const getFollowers = (userId) => {
        const data = storageService.getItem(STORAGE_KEYS.FOLLOWS, {})
        return Object.entries(data)
            .filter(([, list]) => list.includes(String(userId)))
            .map(([uid]) => uid)
    }
    const isFollowing = (targetId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return false
        return getFollowing(authStore.user.id).includes(String(targetId))
    }
    const followUser = (targetId) => {
        const authStore = useAuthStore()
        if (!authStore.user || String(authStore.user.id) === String(targetId)) return
        const data = storageService.getItem(STORAGE_KEYS.FOLLOWS, {})
        const myId = String(authStore.user.id)
        const tid  = String(targetId)
        if (!data[myId]) data[myId] = []
        if (!data[myId].includes(tid)) { data[myId].push(tid); storageService.setItem(STORAGE_KEYS.FOLLOWS, data) }
    }
    const unfollowUser = (targetId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return
        const data = storageService.getItem(STORAGE_KEYS.FOLLOWS, {})
        const myId = String(authStore.user.id)
        const tid  = String(targetId)
        if (data[myId]) { data[myId] = data[myId].filter(id => id !== tid); storageService.setItem(STORAGE_KEYS.FOLLOWS, data) }
    }
    const toggleFollow = (targetId) => {
        if (isFollowing(targetId)) { unfollowUser(targetId); return false }
        else { followUser(targetId); return true }
    }

    // ── Friend Request System ─────────────────────────────────────────
    const _getFriendData = () => storageService.getItem(FRIENDS_KEY, { requests: [], friends: [] })
    const _saveFriendData = (data) => storageService.setItem(FRIENDS_KEY, data)

    /** Send a friend request */
    const sendFriendRequest = (targetId) => {
        const authStore = useAuthStore()
        if (!authStore.user || String(authStore.user.id) === String(targetId)) return false
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        const tid  = String(targetId)
        // Already friends or request exists?
        if (data.friends.some(f => (f[0] === myId && f[1] === tid) || (f[0] === tid && f[1] === myId))) return false
        if (data.requests.some(r => r.from === myId && r.to === tid)) return false
        data.requests.push({ from: myId, to: tid, createdAt: new Date().toISOString() })
        _saveFriendData(data)
        return true
    }

    /** Accept a friend request */
    const acceptFriendRequest = (fromId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return false
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        const fid  = String(fromId)
        const idx  = data.requests.findIndex(r => r.from === fid && r.to === myId)
        if (idx < 0) return false
        data.requests.splice(idx, 1)
        data.friends.push([myId, fid])
        _saveFriendData(data)
        return true
    }

    /** Reject / cancel a friend request */
    const rejectFriendRequest = (fromId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        const fid  = String(fromId)
        data.requests = data.requests.filter(r => !(r.from === fid && r.to === myId) && !(r.from === myId && r.to === fid))
        _saveFriendData(data)
    }

    /** Unfriend */
    const unfriend = (otherId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        const oid  = String(otherId)
        data.friends = data.friends.filter(f => !((f[0] === myId && f[1] === oid) || (f[0] === oid && f[1] === myId)))
        _saveFriendData(data)
    }

    /** Check friendship status */
    const getFriendStatus = (otherId) => {
        const authStore = useAuthStore()
        if (!authStore.user) return 'none'
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        const oid  = String(otherId)
        if (data.friends.some(f => (f[0] === myId && f[1] === oid) || (f[0] === oid && f[1] === myId))) return 'friends'
        if (data.requests.some(r => r.from === myId && r.to === oid)) return 'sent'
        if (data.requests.some(r => r.from === oid && r.to === myId)) return 'received'
        return 'none'
    }

    /** Get friend list for current user */
    const getMyFriends = () => {
        const authStore = useAuthStore()
        if (!authStore.user) return []
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        return data.friends
            .filter(f => f[0] === myId || f[1] === myId)
            .map(f => (f[0] === myId ? f[1] : f[0]))
    }

    /** Get pending requests for current user */
    const getPendingRequests = () => {
        const authStore = useAuthStore()
        if (!authStore.user) return []
        const data = _getFriendData()
        const myId = String(authStore.user.id)
        return data.requests.filter(r => r.to === myId)
    }

    // ── User Info ─────────────────────────────────────────────────────
    const getUserInfo = (userId) => {
        const users = storageService.getItem(STORAGE_KEYS.USERS, [])
        return users.find(u => String(u.id) === String(userId)) || null
    }

    // ── Preferences ───────────────────────────────────────────────────
    const updatePreferences = (newPreferences) => {
        preferences.value = { ...preferences.value, ...newPreferences }
        const authStore = useAuthStore()
        if (authStore.user) storageService.setItem(`${STORAGE_KEYS.USER}_prefs_${authStore.user.id}`, preferences.value)
    }
    const loadPreferences = () => {
        const authStore = useAuthStore()
        if (authStore.user) {
            const s = storageService.getItem(`${STORAGE_KEYS.USER}_prefs_${authStore.user.id}`)
            if (s) preferences.value = s
        }
    }

    return {
        bookmarks, preferences,
        isBookmarked, bookmarkedPosts, userStats,
        toggleBookmark,
        isFollowing, followUser, unfollowUser, toggleFollow, getFollowing, getFollowers,
        sendFriendRequest, acceptFriendRequest, rejectFriendRequest, unfriend, getFriendStatus, getMyFriends, getPendingRequests,
        getUserInfo,
        updatePreferences, loadPreferences,
        initialize,
    }
})
