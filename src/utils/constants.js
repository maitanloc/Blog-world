/**
 * Application-wide constants
 * Centralized configuration to avoid magic numbers and strings
 */

// Validation Rules
export const VALIDATION_RULES = {
  // Password
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_LOWERCASE: true,
  PASSWORD_REQUIRE_NUMBER: true,
  PASSWORD_REQUIRE_SPECIAL: false,

  // User
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  BIO_MAX_LENGTH: 500,

  // Post
  POST_TITLE_MIN_LENGTH: 3,
  POST_TITLE_MAX_LENGTH: 200,
  POST_CONTENT_MIN_LENGTH: 10,
  POST_CONTENT_MAX_LENGTH: 50000,

  // Comment
  COMMENT_MIN_LENGTH: 1,
  COMMENT_MAX_LENGTH: 5000,

  // Email
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
}

// Error Messages
export const ERROR_MESSAGES = {
  // Auth
  INVALID_EMAIL: 'Email không hợp lệ',
  INVALID_PASSWORD: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa và chữ thường',
  PASSWORDS_NOT_MATCH: 'Mật khẩu xác nhận không khớp',
  EMAIL_ALREADY_EXISTS: 'Email này đã được đăng ký',
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa do đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút',
  SESSION_EXPIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại',
  
  // Posts
  POST_TITLE_REQUIRED: 'Tiêu đề không được để trống',
  POST_TITLE_TOO_SHORT: `Tiêu đề phải có ít nhất ${VALIDATION_RULES.POST_TITLE_MIN_LENGTH} ký tự`,
  POST_TITLE_TOO_LONG: `Tiêu đề không được vượt quá ${VALIDATION_RULES.POST_TITLE_MAX_LENGTH} ký tự`,
  POST_CONTENT_REQUIRED: 'Nội dung không được để trống',
  POST_CONTENT_TOO_SHORT: `Nội dung phải có ít nhất ${VALIDATION_RULES.POST_CONTENT_MIN_LENGTH} ký tự`,
  POST_CONTENT_TOO_LONG: `Nội dung không được vượt quá ${VALIDATION_RULES.POST_CONTENT_MAX_LENGTH} ký tự`,
  POST_NOT_FOUND: 'Không tìm thấy bài viết',
  POST_UNAUTHORIZED: 'Bạn không có quyền chỉnh sửa bài viết này',

  // Comments
  COMMENT_REQUIRED: 'Bình luận không được để trống',
  COMMENT_TOO_LONG: `Bình luận không được vượt quá ${VALIDATION_RULES.COMMENT_MAX_LENGTH} ký tự`,

  // General
  REQUIRED_FIELD: 'Trường này là bắt buộc',
  NETWORK_ERROR: 'Có lỗi xảy ra. Vui lòng thử lại',
  UNAUTHORIZED: 'Bạn cần đăng nhập để thực hiện hành động này',
}

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Đăng nhập thành công!',
  REGISTER_SUCCESS: 'Đăng ký thành công! Chào mừng bạn đến với Blog World',
  LOGOUT_SUCCESS: 'Đã đăng xuất',
  POST_CREATED: 'Bài viết đã được tạo thành công',
  POST_UPDATED: 'Bài viết đã được cập nhật',
  POST_DELETED: 'Bài viết đã được xóa',
  COMMENT_ADDED: 'Đã thêm bình luận',
  DRAFT_SAVED: 'Đã lưu bản nháp',
  STORY_CREATED: '🎉 Story đã được đăng thành công!',
  STORY_DELETED: 'Story đã được xóa',
}

// Rate Limiting
export const RATE_LIMITS = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  MAX_POSTS_PER_DAY: 10,
  MAX_COMMENTS_PER_MINUTE: 5,
}

// Storage Keys
export const STORAGE_KEYS = {
  USER: 'blog_world_user',
  USERS: 'blog_world_users',
  POSTS: 'blog_world_posts',
  DRAFTS: 'blog_world_drafts',
  NOTIFICATIONS: 'blog_world_notifications',
  LOGIN_ATTEMPTS: 'blog_world_login_attempts',
  BOOKMARKS: 'blog_world_bookmarks',
  SESSION: 'blog_world_session',
  LIKED_POSTS: 'blog_world_liked_posts',
  FOLLOWS: 'blog_world_follows',
  STORIES: 'blog_world_stories',
  STORY_SEEN: 'blog_world_story_seen',
}

// App Settings
export const APP_SETTINGS = {
  SESSION_DURATION: 7 * 24 * 60 * 60 * 1000, // 7 days
  AUTO_SAVE_INTERVAL: 30 * 1000, // 30 seconds
  NOTIFICATION_AUTO_DISMISS: 5000, // 5 seconds
  MAX_NOTIFICATIONS: 50,
  POSTS_PER_PAGE: 10,
}

// Bad Words Filter (example - expand as needed)
export const BAD_WORDS = [
  'spam',
  'scam',
  // Add more as needed
]

// Notification Types
export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
}

// Post Sort Options
export const POST_SORT_OPTIONS = {
  LATEST: 'latest',
  TOP: 'top',
  OLDEST: 'oldest',
}

// Salt for password hashing (in production, use proper salt per user)
export const PASSWORD_SALT = 'blog_world_secure_salt_2024'

// Post Moods
export const MOODS = [
  { id: 'happy', icon: '😊', label: 'Vui vẻ', color: '#f59e0b', bg: '#fef3c7' },
  { id: 'sad', icon: '😢', label: 'Buồn', color: '#3b82f6', bg: '#dbeafe' },
  { id: 'excited', icon: '🤩', label: 'Hào hứng', color: '#10b981', bg: '#d1fae5' },
  { id: 'chill', icon: '☕', label: 'Thư giãn', color: '#8b5cf6', bg: '#ede9fe' },
  { id: 'creative', icon: '🎨', label: 'Sáng tạo', color: '#ec4899', bg: '#fce7f3' },
  { id: 'tired', icon: '😫', label: 'Mệt mỏi', color: '#64748b', bg: '#f1f5f9' },
]
