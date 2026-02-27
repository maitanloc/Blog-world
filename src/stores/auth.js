/**
 * Auth Store (Refactored)
 * Using authService for business logic
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as authService from '../services/authService'
import * as storageService from '../services/storageService'
import { STORAGE_KEYS, SUCCESS_MESSAGES } from '../utils/constants'
import { handleError } from '../utils/errorHandler'
import { useNotificationStore } from './notifications'
import { MOCK_USERS, MOCK_POSTS } from '../utils/mockUsers'

export const useAuthStore = defineStore('auth', () => {
    // State
    const user = ref(null)
    const loading = ref(false)
    const error = ref(null)

    // Initialize from storage
    const initializeAuth = () => {
        // --- SEED OR LOAD MOCK USERS ---
        let existingUsers = storageService.getItem(STORAGE_KEYS.USERS, [])
        if (!Array.isArray(existingUsers)) existingUsers = []
        // Update existing mock users to fresh data & add missing ones
        let updatedUsers = existingUsers.map(eu => {
            const freshMock = MOCK_USERS.find(mu => mu.id === eu.id)
            if (freshMock) {
                return { ...eu, ...freshMock, password: btoa(freshMock.password + 'BLOG_WORLD_SALT_2024') }
            }
            return eu
        })
        const missingMockUsers = MOCK_USERS.filter(mockU => 
            !updatedUsers.some(u => u.id === mockU.id)
        )
        if (missingMockUsers.length > 0) {
            const mockUsersHashed = missingMockUsers.map(u => ({
                ...u,
                password: btoa(u.password + 'BLOG_WORLD_SALT_2024') 
            }))
            updatedUsers = [...updatedUsers, ...mockUsersHashed]
        }
        storageService.setItem(STORAGE_KEYS.USERS, updatedUsers)

        // --- SEED OR LOAD MOCK POSTS ---
        let existingPosts = storageService.getItem(STORAGE_KEYS.POSTS, [])
        if (!Array.isArray(existingPosts)) existingPosts = []

        // Update existing mock posts
        let updatedPosts = existingPosts.map(ep => {
            const freshMock = MOCK_POSTS.find(mp => mp.id === ep.id)
            if (freshMock) return { ...ep, ...freshMock }
            return ep
        })

        const missingMockPosts = MOCK_POSTS.filter(mockP => 
            !updatedPosts.some(p => p.id === mockP.id)
        )

        if (missingMockPosts.length > 0) {
            updatedPosts = [...missingMockPosts, ...updatedPosts]
        }
        storageService.setItem(STORAGE_KEYS.POSTS, updatedPosts)

        const storedUser = storageService.getItem(STORAGE_KEYS.USER)
        
        if (storedUser && authService.validateSession()) {
            user.value = storedUser
            authService.refreshSession()
            // Load this user's notifications
            useNotificationStore().loadForUser(storedUser.id)
        } else {
            user.value = null
            storageService.removeItem(STORAGE_KEYS.USER)
            storageService.removeItem(STORAGE_KEYS.SESSION)
        }
    }

    // Computed
    const isAuthenticated = computed(() => !!user.value)

    // Actions
    const login = async (credentials) => {
        loading.value = true
        error.value = null

        try {
            const result = await authService.login(credentials)

            if (result.success) {
                user.value = result.user
                storageService.setItem(STORAGE_KEYS.USER, result.user)

                const notifStore = useNotificationStore()
                notifStore.loadForUser(result.user.id)  // load this account's notifications
                notifStore.addNotification(SUCCESS_MESSAGES.LOGIN_SUCCESS, 'success')

                return { success: true }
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

    const register = async (userData) => {
        loading.value = true
        error.value = null

        try {
            const result = await authService.register(userData)

            if (result.success) {
                user.value = result.user
                storageService.setItem(STORAGE_KEYS.USER, result.user)

                const notifStore = useNotificationStore()
                notifStore.loadForUser(result.user.id)  // fresh account — empty list
                notifStore.addNotification(SUCCESS_MESSAGES.REGISTER_SUCCESS, 'success')

                return { success: true }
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

    const logout = () => {
        user.value = null
        authService.logout()

        const notifStore = useNotificationStore()
        notifStore.loadForUser(null)  // clear activities from memory
        notifStore.addNotification(SUCCESS_MESSAGES.LOGOUT_SUCCESS, 'info')
    }

    const updateProfile = (updates) => {
        if (!user.value) return

        user.value = {
            ...user.value,
            ...updates
        }

        storageService.setItem(STORAGE_KEYS.USER, user.value)

        // Update in users list too
        const users = storageService.getItem(STORAGE_KEYS.USERS, [])
        const index = users.findIndex(u => u.id === user.value.id)
        if (index >= 0) {
            users[index] = {
                ...users[index],
                ...updates
            }
            storageService.setItem(STORAGE_KEYS.USERS, users)
        }
    }

    const checkSession = () => {
        if (user.value && !authService.validateSession()) {
            // Session expired
            logout()
            const notifStore = useNotificationStore()
            notifStore.addNotification('Phiên đăng nhập đã hết hạn', 'warning')
            return false
        }
        return true
    }

    // Initialize on store creation
    initializeAuth()

    return {
        user,
        loading,
        error,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile,
        checkSession,
    }
})
