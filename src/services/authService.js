/**
 * Authentication Service
 * Business logic for user authentication and authorization
 */

import { validateLogin, validateRegistration, validateEmail } from './validationService'
import { setItem, getItem } from './storageService'
import { 
  STORAGE_KEYS, 
  PASSWORD_SALT, 
  RATE_LIMITS, 
  ERROR_MESSAGES,
  APP_SETTINGS 
} from '../utils/constants'
import { AppError } from '../utils/errorHandler'

/**
 * Hash password (simulation - in production use bcrypt)
 * @param {string} password 
 * @returns {string} Hashed password
 */
export function hashPassword(password) {
  // In production, use bcrypt or similar
  // For demo, we'll use btoa with salt
  return btoa(password + PASSWORD_SALT)
}

/**
 * Verify password against hash
 * @param {string} password Plain text password
 * @param {string} hash Hashed password
 * @returns {boolean}
 */
export function verifyPassword(password, hash) {
  return hashPassword(password) === hash
}

/**
 * Generate session token (simulation)
 * @returns {string}
 */
export function generateToken() {
  return btoa(Date.now() + Math.random().toString()).substring(0, 32)
}

/**
 * Check if account is locked due to failed login attempts
 * @param {string} email 
 * @returns {Object} { isLocked: boolean, remainingTime: number }
 */
export function checkLoginAttempts(email) {
  const attempts = getItem(STORAGE_KEYS.LOGIN_ATTEMPTS, {})
  const userAttempts = attempts[email]

  if (!userAttempts) {
    return { isLocked: false, remainingTime: 0 }
  }

  const { count, lockedUntil } = userAttempts

  // Check if still locked
  if (lockedUntil && new Date(lockedUntil) > new Date()) {
    const remainingTime = new Date(lockedUntil) - new Date()
    return { isLocked: true, remainingTime }
  }

  // Check if exceeded attempts
  if (count >= RATE_LIMITS.MAX_LOGIN_ATTEMPTS) {
    return { isLocked: true, remainingTime: 0 }
  }

  return { isLocked: false, remainingTime: 0 }
}

/**
 * Record failed login attempt
 * @param {string} email 
 */
export function recordFailedLogin(email) {
  const attempts = getItem(STORAGE_KEYS.LOGIN_ATTEMPTS, {})
  
  if (!attempts[email]) {
    attempts[email] = { count: 1, lockedUntil: null }
  } else {
    attempts[email].count++
  }

  // Lock account if exceeded
  if (attempts[email].count >= RATE_LIMITS.MAX_LOGIN_ATTEMPTS) {
    const lockUntil = new Date(Date.now() + RATE_LIMITS.LOCKOUT_DURATION)
    attempts[email].lockedUntil = lockUntil.toISOString()
  }

  setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, attempts)
}

/**
 * Clear login attempts for user (after successful login)
 * @param {string} email 
 */
export function clearLoginAttempts(email) {
  const attempts = getItem(STORAGE_KEYS.LOGIN_ATTEMPTS, {})
  delete attempts[email]
  setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, attempts)
}

/**
 * Login user
 * @param {Object} credentials { email, password }
 * @returns {Object} { success: boolean, user: Object|null, error: string|null }
 */
export async function login(credentials) {
  // Simulate async (in production, this would be API call)
  await new Promise(resolve => setTimeout(resolve, 500))

  // Validate input
  const validation = validateLogin(credentials)
  if (!validation.isValid) {
    return { 
      success: false, 
      user: null, 
      error: Object.values(validation.errors)[0] 
    }
  }

  // Check if account locked
  const lockStatus = checkLoginAttempts(credentials.email)
  if (lockStatus.isLocked) {
    const minutes = Math.ceil(lockStatus.remainingTime / 60000)
    return {
      success: false,
      user: null,
      error: minutes > 0 
        ? `Tài khoản đã bị khóa. Vui lòng thử lại sau ${minutes} phút`
        : ERROR_MESSAGES.ACCOUNT_LOCKED
    }
  }

  // Get users from storage
  const users = getItem(STORAGE_KEYS.USERS, [])
  
  // Find user by email
  const user = users.find(u => u.email === credentials.email)

  if (!user) {
    recordFailedLogin(credentials.email)
    return {
      success: false,
      user: null,
      error: ERROR_MESSAGES.INVALID_CREDENTIALS
    }
  }

  // Verify password
  if (!verifyPassword(credentials.password, user.password)) {
    recordFailedLogin(credentials.email)
    return {
      success: false,
      user: null,
      error: ERROR_MESSAGES.INVALID_CREDENTIALS
    }
  }

  // Clear failed attempts
  clearLoginAttempts(credentials.email)

  // Create session
  const session = {
    token: generateToken(),
    userId: user.id,
    expiresAt: new Date(Date.now() + APP_SETTINGS.SESSION_DURATION).toISOString()
  }
  setItem(STORAGE_KEYS.SESSION, session)

  // Return user (without password)
  const { password, ...userWithoutPassword } = user

  return {
    success: true,
    user: userWithoutPassword,
    error: null
  }
}

/**
 * Register new user
 * @param {Object} userData { name, email, password }
 * @returns {Object} { success: boolean, user: Object|null, error: string|null }
 */
export async function register(userData) {
  // Simulate async
  await new Promise(resolve => setTimeout(resolve, 500))

  // Validate input
  const validation = validateRegistration(userData)
  if (!validation.isValid) {
    return {
      success: false,
      user: null,
      error: Object.values(validation.errors)[0]
    }
  }

  // Get existing users
  const users = getItem(STORAGE_KEYS.USERS, [])

  // Check if email already exists
  if (users.find(u => u.email === userData.email)) {
    return {
      success: false,
      user: null,
      error: ERROR_MESSAGES.EMAIL_ALREADY_EXISTS
    }
  }

  // Create new user
  const newUser = {
    id: Date.now(),
    name: userData.name.trim(),
    email: userData.email.toLowerCase(),
    password: hashPassword(userData.password),
    avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random`,
    bio: '',
    createdAt: new Date().toISOString(),
  }

  // Save to storage
  users.push(newUser)
  setItem(STORAGE_KEYS.USERS, users)

  // Create session
  const session = {
    token: generateToken(),
    userId: newUser.id,
    expiresAt: new Date(Date.now() + APP_SETTINGS.SESSION_DURATION).toISOString()
  }
  setItem(STORAGE_KEYS.SESSION, session)

  // Return user (without password)
  const { password, ...userWithoutPassword } = newUser

  return {
    success: true,
    user: userWithoutPassword,
    error: null
  }
}

/**
 * Validate current session
 * @returns {boolean}
 */
export function validateSession() {
  const session = getItem(STORAGE_KEYS.SESSION)
  
  if (!session) return false
  
  const expiresAt = new Date(session.expiresAt)
  const now = new Date()
  
  return expiresAt > now
}

/**
 * Refresh session (extend expiry)
 */
export function refreshSession() {
  const session = getItem(STORAGE_KEYS.SESSION)
  
  if (session) {
    session.expiresAt = new Date(Date.now() + APP_SETTINGS.SESSION_DURATION).toISOString()
    setItem(STORAGE_KEYS.SESSION, session)
  }
}

/**
 * Logout user
 */
export function logout() {
  setItem(STORAGE_KEYS.USER, null)
  setItem(STORAGE_KEYS.SESSION, null)
}

/**
 * Request password reset (simulation)
 * @param {string} email 
 * @returns {Object} { success: boolean, message: string }
 */
export async function requestPasswordReset(email) {
  // Simulate async
  await new Promise(resolve => setTimeout(resolve, 800))

  const emailValidation = validateEmail(email)
  if (!emailValidation.isValid) {
    return {
      success: false,
      message: emailValidation.error
    }
  }

  const users = getItem(STORAGE_KEYS.USERS, [])
  const user = users.find(u => u.email === email)

  // For security, always return success (don't reveal if email exists)
  return {
    success: true,
    message: 'Nếu email tồn tại, bạn sẽ nhận được link reset password'
  }
}

export default {
  hashPassword,
  verifyPassword,
  generateToken,
  checkLoginAttempts,
  recordFailedLogin,
  clearLoginAttempts,
  login,
  register,
  validateSession,
  refreshSession,
  logout,
  requestPasswordReset,
}
