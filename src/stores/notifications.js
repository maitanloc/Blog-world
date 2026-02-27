/**
 * Notifications Store - Per-account activity notifications
 * Each user's activities stored under their own key.
 * Types: toast (auto-dismiss) | activity (persistent bell list)
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS, NOTIFICATION_TYPES, APP_SETTINGS } from '../utils/constants'

// Get per-user storage key
const activitiesKey = (userId) => `blog_world_activities_${userId}`

export const useNotificationStore = defineStore('notifications', () => {
    // Toast notifications (small pop-ups)
    const toasts = ref([])
    // Social/activity notifications (bell icon list) — per current user
    const activities = ref([])
    // Which userId is currently loaded
    let _loadedUserId = null

    /** Load activities for a specific user */
    const loadForUser = (userId) => {
        if (!userId) { activities.value = []; _loadedUserId = null; return }
        if (_loadedUserId === String(userId)) return  // already loaded
        _loadedUserId = String(userId)
        const stored = storageService.getItem(activitiesKey(_loadedUserId), [])
        // Drop entries older than 30 days
        const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
        activities.value = (stored || []).filter(n => new Date(n.createdAt).getTime() > cutoff)
        _persistActivities()
    }

    const _persistActivities = () => {
        if (!_loadedUserId) return
        storageService.setItem(activitiesKey(_loadedUserId), activities.value)
    }

    // ── Computed ──────────────────────────────────────────────────────
    const unreadCount = computed(() => activities.value.filter(n => !n.read).length)

    // ── Toast (system pop-up) notifications ───────────────────────────
    const addNotification = (message, type = NOTIFICATION_TYPES.INFO) => {
        const id = Date.now() + Math.random()
        toasts.value.unshift({ id, message, type, read: false, createdAt: new Date().toISOString() })
        if (toasts.value.length > 10) toasts.value = toasts.value.slice(0, 10)

        if (type !== NOTIFICATION_TYPES.ERROR) {
            setTimeout(() => dismissNotification(id), APP_SETTINGS.NOTIFICATION_AUTO_DISMISS)
        }
        return id
    }

    const dismissNotification = (id) => {
        toasts.value = toasts.value.filter(n => n.id !== id)
    }

    // Legacy compat
    const notifications = computed(() => toasts.value)
    const unreadNotifications = computed(() => toasts.value.filter(n => !n.read))
    const markAsRead = (id) => { const n = toasts.value.find(x => x.id === id); if (n) n.read = true }
    const markAllAsRead = () => {
        toasts.value.forEach(n => n.read = true)
        activities.value.forEach(n => n.read = true)
        _persistActivities()
    }
    const clearAll = () => { toasts.value = []; activities.value = []; _persistActivities() }
    const clearOld = () => {}

    // ── Social / Activity notifications ───────────────────────────────
    const addActivity = (type, { postId = null, postTitle = '', fromUserId, fromUserName, fromUserAvatar = '', targetUserId, message = '' } = {}) => {
        if (!targetUserId || fromUserId === targetUserId) return

        // Make sure target user activities are loaded
        // (activities might be loaded for a different user — we write directly to their storage key)
        const targetKey = activitiesKey(String(targetUserId))
        const targetActivities = storageService.getItem(targetKey, [])

        const icons = {
            like:           '❤️',
            comment:        '💬',
            share:          '📤',
            friend_request: '👋',
            friend_accept:  '🤝',
            reply:          '↩️',
        }

        const defaultMessages = {
            like:           `${fromUserName} đã thích bài viết của bạn`,
            comment:        `${fromUserName} đã bình luận bài viết của bạn`,
            share:          `${fromUserName} đã chia sẻ bài viết của bạn`,
            friend_request: `${fromUserName} muốn kết bạn với bạn`,
            friend_accept:  `${fromUserName} đã chấp nhận lời kết bạn`,
            reply:          `${fromUserName} đã trả lời bình luận của bạn`,
        }

        const activity = {
            id: Date.now() + Math.random(),
            type,
            icon: icons[type] || '🔔',
            message: message || defaultMessages[type] || '',
            postId,
            postTitle,
            fromUserId,
            fromUserName,
            fromUserAvatar,
            targetUserId: String(targetUserId),
            read: false,
            createdAt: new Date().toISOString(),
        }

        // Deduplicate: don't add same type+post+from within 1 minute
        const oneMinuteAgo = Date.now() - 60_000
        const isDuplicate = targetActivities.some(a =>
            a.type === type &&
            a.postId === postId &&
            a.fromUserId === fromUserId &&
            new Date(a.createdAt).getTime() > oneMinuteAgo
        )
        if (isDuplicate) return

        targetActivities.unshift(activity)
        if (targetActivities.length > 100) targetActivities.splice(100)
        storageService.setItem(targetKey, targetActivities)

        // If target user is currently logged in (viewing), update in-memory too
        if (_loadedUserId === String(targetUserId)) {
            activities.value = [...targetActivities]
        }

        // Show toast only to the current logged-in user (same user)
        // We show it always as a toast — the toast is ephemeral anyway
        addNotification(activity.message, NOTIFICATION_TYPES.INFO)

        return activity
    }

    const markActivityRead = (id) => {
        const a = activities.value.find(x => x.id === id)
        if (a) { a.read = true; _persistActivities() }
    }

    const markAllActivitiesRead = () => {
        activities.value.forEach(a => a.read = true)
        _persistActivities()
    }

    const dismissActivity = (id) => {
        activities.value = activities.value.filter(a => a.id !== id)
        _persistActivities()
    }

    return {
        // legacy toast compat
        notifications,
        toasts,
        unreadNotifications,
        // social activities
        activities,
        unreadCount,
        // actions
        loadForUser,
        addNotification,
        dismissNotification,
        addActivity,
        markActivityRead,
        markAllActivitiesRead,
        markAllAsRead,
        dismissActivity,
        clearAll,
        clearOld,
        markAsRead,
    }
})
