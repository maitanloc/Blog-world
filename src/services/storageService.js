/**
 * Storage Service
 * Wrapper around localStorage with error handling, validation, and optional encryption
 */

import { STORAGE_KEYS } from '../utils/constants'

/**
 * Set item in localStorage
 * @param {string} key 
 * @param {any} value 
 * @returns {boolean} Success status
 */
export function setItem(key, value) {
  try {
    const serialized = JSON.stringify(value)
    localStorage.setItem(key, serialized)
    return true
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error)
    
    // Check if quota exceeded
    if (error.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded. Clearing old data...')
      clearOldData()
    }
    
    return false
  }
}

/**
 * Get item from localStorage
 * @param {string} key 
 * @param {any} defaultValue Default value if not found or error
 * @returns {any} Retrieved value or default
 */
export function getItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    
    if (item === null) {
      return defaultValue
    }
    
    return JSON.parse(item)
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error)
    
    // If corrupted, remove it
    localStorage.removeItem(key)
    
    return defaultValue
  }
}

/**
 * Remove item from localStorage
 * @param {string} key 
 * @returns {boolean} Success status
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error)
    return false
  }
}

/**
 * Clear all app data from localStorage
 * @returns {boolean} Success status
 */
export function clearAll() {
  try {
    // Only clear app-specific keys
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
    return true
  } catch (error) {
    console.error('Error clearing localStorage:', error)
    return false
  }
}

/**
 * Clear old notifications to free up space
 */
function clearOldData() {
  try {
    // Clear notifications older than 7 days
    const notifications = getItem(STORAGE_KEYS.NOTIFICATIONS, [])
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const filtered = notifications.filter(notif => {
      const createdAt = new Date(notif.createdAt)
      return createdAt > sevenDaysAgo
    })
    
    setItem(STORAGE_KEYS.NOTIFICATIONS, filtered)
    
    console.log('Old data cleared successfully')
  } catch (error) {
    console.error('Error clearing old data:', error)
  }
}

/**
 * Check if localStorage is available
 * @returns {boolean}
 */
export function isStorageAvailable() {
  try {
    const test = '__storage_test__'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch (error) {
    return false
  }
}

/**
 * Get storage usage information
 * @returns {Object} Storage usage stats
 */
export function getStorageInfo() {
  try {
    let totalSize = 0
    const sizes = {}
    
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const item = localStorage.getItem(key)
      const size = item ? new Blob([item]).size : 0
      sizes[name] = size
      totalSize += size
    })
    
    return {
      totalSize,
      totalSizeKB: (totalSize / 1024).toFixed(2),
      sizes,
      // Typical localStorage limit is 5MB
      percentUsed: ((totalSize / (5 * 1024 * 1024)) * 100).toFixed(2)
    }
  } catch (error) {
    console.error('Error getting storage info:', error)
    return null
  }
}

/**
 * Migrate old data format to new format if needed
 */
export function migrateData() {
  try {
    // Check for old 'user' key (without prefix)
    const oldUser = localStorage.getItem('user')
    if (oldUser && !localStorage.getItem(STORAGE_KEYS.USER)) {
      localStorage.setItem(STORAGE_KEYS.USER, oldUser)
      localStorage.removeItem('user')
      console.log('Migrated user data')
    }

    // Check for old 'users' key
    const oldUsers = localStorage.getItem('users')
    if (oldUsers && !localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, oldUsers)
      localStorage.removeItem('users')
      console.log('Migrated users data')
    }
  } catch (error) {
    console.error('Error migrating data:', error)
  }
}

// Auto-migrate on import
migrateData()

export default {
  setItem,
  getItem,
  removeItem,
  clearAll,
  isStorageAvailable,
  getStorageInfo,
}
