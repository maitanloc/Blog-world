/**
 * Notifications Store - Enhanced with social notifications
 * Types: toast (auto-dismiss) | social (persistent, linked to posts)
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS, NOTIFICATION_TYPES, APP_SETTINGS } from '../utils/constants'

export const useNotificationStore = defineStore('notifications', () => {
    // Toast notifications (the small pop-ups)
    const toasts = ref([])

    // Social/activity notifications (bell icon list)
    const activities = ref([])

    // Initialize from storage
    const init = () => {
        activities.value = storageService.getItem('blog_world_activities', [])
        // Clean >30 day old
        const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
        activities.value = activities.value.filter(n => new Date(n.createdAt).getTime() > cutoff)
        _saveActivities()
    }

    const _saveActivities = () => storageService.setItem('blog_world_activities', activities.value)

    // ── Computed ────────────────────────────────────────────────────────
    const unreadCount = computed(() => activities.value.filter(n => !n.read).length)

    // ── Toast (system pop-up) notifications ───────────────────────────
    /**
     * @param {string} message
     * @param {'info'|'success'|'warning'|'error'} type
     */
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

    // Keep legacy compat
    const notifications = computed(() => toasts.value)
    const unreadNotifications = computed(() => toasts.value.filter(n => !n.read))
    const markAsRead = (id) => { const n = toasts.value.find(x => x.id === id); if (n) n.read = true }
    const markAllAsRead = () => { toasts.value.forEach(n => n.read = true); activities.value.forEach(n => n.read = true); _saveActivities() }
    const clearAll = () => { toasts.value = []; activities.value = []; _saveActivities() }
    const clearOld = () => {}

    // ── Social / Activity notifications ───────────────────────────────
    /**
     * @param {'like'|'comment'|'share'|'friend_request'|'friend_accept'} type
     * @param {object} opts
     */
    const addActivity = (type, { postId = null, postTitle = '', fromUserId, fromUserName, fromUserAvatar = '', targetUserId, message = '' } = {}) => {
        // Don't notify yourself
        if (!targetUserId || fromUserId === targetUserId) return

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
            targetUserId,
            read: false,
            createdAt: new Date().toISOString(),
        }

        // Deduplicate: don't add same type+post+from within 1 minute
        const oneMinuteAgo = Date.now() - 60_000
        const isDuplicate = activities.value.some(a =>
            a.type === type &&
            a.postId === postId &&
            a.fromUserId === fromUserId &&
            new Date(a.createdAt).getTime() > oneMinuteAgo
        )
        if (isDuplicate) return

        activities.value.unshift(activity)
        if (activities.value.length > 100) activities.value = activities.value.slice(0, 100)
        _saveActivities()

        // Also show a toast
        addNotification(activity.message, NOTIFICATION_TYPES.INFO)

        return activity
    }

    const markActivityRead = (id) => {
        const a = activities.value.find(x => x.id === id)
        if (a) { a.read = true; _saveActivities() }
    }

    const markAllActivitiesRead = () => {
        activities.value.forEach(a => a.read = true)
        _saveActivities()
    }

    const dismissActivity = (id) => {
        activities.value = activities.value.filter(a => a.id !== id)
        _saveActivities()
    }

    init()

    return {
        // legacy toast compat
        notifications,
        toasts,
        unreadNotifications,
        // social activities
        activities,
        unreadCount,
        // actions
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
