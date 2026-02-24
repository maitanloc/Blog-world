/**
 * Validation Service
 * Centralized validation logic for all user inputs
 */

import { VALIDATION_RULES, ERROR_MESSAGES, BAD_WORDS } from '../utils/constants'

/**
 * Validate email format
 * @param {string} email 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validateEmail(email) {
  if (!email) {
    return { isValid: false, error: ERROR_MESSAGES.REQUIRED_FIELD }
  }

  if (!VALIDATION_RULES.EMAIL_REGEX.test(email)) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_EMAIL }
  }

  return { isValid: true, error: null }
}

/**
 * Validate password strength
 * @param {string} password 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validatePassword(password) {
  if (!password) {
    return { isValid: false, error: ERROR_MESSAGES.REQUIRED_FIELD }
  }

  if (password.length < VALIDATION_RULES.PASSWORD_MIN_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_PASSWORD }
  }

  if (password.length > VALIDATION_RULES.PASSWORD_MAX_LENGTH) {
    return { isValid: false, error: 'Mật khẩu quá dài' }
  }

  if (VALIDATION_RULES.PASSWORD_REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_PASSWORD }
  }

  if (VALIDATION_RULES.PASSWORD_REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_PASSWORD }
  }

  if (VALIDATION_RULES.PASSWORD_REQUIRE_NUMBER && !/[0-9]/.test(password)) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_PASSWORD }
  }

  if (VALIDATION_RULES.PASSWORD_REQUIRE_SPECIAL && !/[!@#$%^&*]/.test(password)) {
    return { isValid: false, error: 'Mật khẩu phải chứa ký tự đặc biệt' }
  }

  return { isValid: true, error: null }
}

/**
 * Validate name
 * @param {string} name 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validateName(name) {
  if (!name || !name.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.REQUIRED_FIELD }
  }

  const trimmedName = name.trim()

  if (trimmedName.length < VALIDATION_RULES.NAME_MIN_LENGTH) {
    return { isValid: false, error: `Tên phải có ít nhất ${VALIDATION_RULES.NAME_MIN_LENGTH} ký tự` }
  }

  if (trimmedName.length > VALIDATION_RULES.NAME_MAX_LENGTH) {
    return { isValid: false, error: `Tên không được vượt quá ${VALIDATION_RULES.NAME_MAX_LENGTH} ký tự` }
  }

  return { isValid: true, error: null }
}

/**
 * Validate post title
 * @param {string} title 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validatePostTitle(title) {
  if (!title || !title.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.POST_TITLE_REQUIRED }
  }

  const trimmedTitle = title.trim()

  if (trimmedTitle.length < VALIDATION_RULES.POST_TITLE_MIN_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.POST_TITLE_TOO_SHORT }
  }

  if (trimmedTitle.length > VALIDATION_RULES.POST_TITLE_MAX_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.POST_TITLE_TOO_LONG }
  }

  return { isValid: true, error: null }
}

/**
 * Strip base64 encoded images from HTML before measuring length.
 * base64 data URIs can be hundreds of thousands of chars for a single image,
 * which makes the 50000-char content limit fire even with short text.
 * @param {string} html
 * @returns {string}
 */
function stripBase64Images(html) {
  if (!html) return ''
  // Replace data:image/...;base64,<data> with a short placeholder
  return html.replace(/src="data:[^"]+"/gi, 'src="[image]"')
             .replace(/src='data:[^']+'/gi, "src='[image]'")
}

/**
 * Validate post content
 * @param {string} content 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validatePostContent(content) {
  if (!content || !content.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.POST_CONTENT_REQUIRED }
  }

  // Strip base64 image data before checking character count – images are stored
  // as data URIs which can be millions of chars but are NOT user-typed text.
  const countable = stripBase64Images(content).trim()

  if (countable.length < VALIDATION_RULES.POST_CONTENT_MIN_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.POST_CONTENT_TOO_SHORT }
  }

  if (countable.length > VALIDATION_RULES.POST_CONTENT_MAX_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.POST_CONTENT_TOO_LONG }
  }

  return { isValid: true, error: null }
}

/**
 * Validate comment
 * @param {string} comment 
 * @returns {{isValid: boolean, error: string|null}}
 */
export function validateComment(comment) {
  if (!comment || !comment.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.COMMENT_REQUIRED }
  }

  const trimmedComment = comment.trim()

  if (trimmedComment.length < VALIDATION_RULES.COMMENT_MIN_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.COMMENT_REQUIRED }
  }

  if (trimmedComment.length > VALIDATION_RULES.COMMENT_MAX_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.COMMENT_TOO_LONG }
  }

  return { isValid: true, error: null }
}

/**
 * Sanitize HTML to prevent XSS attacks
 * @param {string} html 
 * @returns {string} Sanitized HTML
 */
export function sanitizeHTML(html) {
  if (!html) return ''

  // Create a temporary div to parse HTML
  const temp = document.createElement('div')
  temp.textContent = html // This automatically escapes HTML

  return temp.innerHTML
}

/**
 * Filter bad words from content
 * @param {string} text 
 * @returns {string} Filtered text
 */
export function filterBadWords(text) {
  if (!text) return ''

  let filtered = text
  BAD_WORDS.forEach(word => {
    const regex = new RegExp(word, 'gi')
    filtered = filtered.replace(regex, '***')
  })

  return filtered
}

/**
 * Validate entire post
 * @param {Object} post 
 * @returns {{isValid: boolean, errors: Object}}
 */
export function validatePost(post) {
  const errors = {}

  const titleValidation = validatePostTitle(post.title)
  if (!titleValidation.isValid) {
    errors.title = titleValidation.error
  }

  const contentValidation = validatePostContent(post.content)
  if (!contentValidation.isValid) {
    errors.content = contentValidation.error
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate user registration data
 * @param {Object} userData 
 * @returns {{isValid: boolean, errors: Object}}
 */
export function validateRegistration(userData) {
  const errors = {}

  const nameValidation = validateName(userData.name)
  if (!nameValidation.isValid) {
    errors.name = nameValidation.error
  }

  const emailValidation = validateEmail(userData.email)
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error
  }

  const passwordValidation = validatePassword(userData.password)
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error
  }

  if (userData.confirmPassword && userData.password !== userData.confirmPassword) {
    errors.confirmPassword = ERROR_MESSAGES.PASSWORDS_NOT_MATCH
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate login data
 * @param {Object} credentials 
 * @returns {{isValid: boolean, errors: Object}}
 */
export function validateLogin(credentials) {
  const errors = {}

  const emailValidation = validateEmail(credentials.email)
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error
  }

  if (!credentials.password) {
    errors.password = ERROR_MESSAGES.REQUIRED_FIELD
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}
