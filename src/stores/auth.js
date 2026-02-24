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

export const useAuthStore = defineStore('auth', () => {
    // State
    const user = ref(null)
    const loading = ref(false)
    const error = ref(null)

    // Initialize from storage
    const initializeAuth = () => {
        const storedUser = storageService.getItem(STORAGE_KEYS.USER)
        
        if (storedUser && authService.validateSession()) {
            user.value = storedUser
            // Refresh session
            authService.refreshSession()
        } else {
            // Session expired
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
