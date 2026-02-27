/**
 * Follow Store
 * Manages following and unfollowing logic
 */

import { defineStore } from 'pinia'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS } from '../utils/constants'
import { useAuthStore } from './auth'

export const useFollowStore = defineStore('follow', () => {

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

    return {
        getFollowing, getFollowers, isFollowing, followUser, unfollowUser, toggleFollow
    }
})
