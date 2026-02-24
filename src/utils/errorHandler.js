/**
 * Error Handler Utilities
 * Centralized error handling and logging
 */

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', statusCode = 500) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.timestamp = new Date().toISOString()
  }
}

/**
 * Handle and format error for user display
 * @param {Error} error 
 * @returns {string} User-friendly error message
 */
export function handleError(error) {
  // Log to console for debugging
  console.error('Error:', error)

  // Return user-friendly message
  if (error instanceof AppError) {
    return error.message
  }

  if (error.message) {
    return error.message
  }

  return 'Đã xảy ra lỗi. Vui lòng thử lại sau.'
}

/**
 * Log error to external service (placeholder)
 * In production, this would send to Sentry, LogRocket, etc.
 * @param {Error} error 
 * @param {Object} context Additional context
 */
export function logError(error, context = {}) {
  const errorLog = {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    context,
    userAgent: navigator.userAgent,
    url: window.location.href,
  }

  // In production, send to error tracking service
  console.error('Error Log:', errorLog)

  // For demo, store in sessionStorage for debug
  try {
    const logs = JSON.parse(sessionStorage.getItem('error_logs') || '[]')
    logs.push(errorLog)
    // Keep only last 50 errors
    if (logs.length > 50) logs.shift()
    sessionStorage.setItem('error_logs', JSON.stringify(logs))
  } catch (e) {
    console.error('Failed to store error log:', e)
  }
}

/**
 * Create error handler for async functions
 * @param {Function} fn Async function to wrap
 * @returns {Function} Wrapped function with error handling
 */
export function asyncErrorHandler(fn) {
  return async (...args) => {
    try {
      return await fn(...args)
    } catch (error) {
      logError(error, { function: fn.name, args })
      throw error
    }
  }
}

/**
 * Global error handler for uncaught errors
 */
export function setupGlobalErrorHandler() {
  window.addEventListener('error', (event) => {
    logError(event.error, { type: 'uncaught' })
  })

  window.addEventListener('unhandledrejection', (event) => {
    logError(new Error(event.reason), { type: 'unhandled_promise' })
  })
}

export default {
  AppError,
  handleError,
  logError,
  asyncErrorHandler,
  setupGlobalErrorHandler,
}
