/**
 * Post Service
 * Business logic for post management
 */

import { validatePost, validateComment, sanitizeHTML, filterBadWords } from './validationService'
import { setItem, getItem } from './storageService'
import { STORAGE_KEYS, POST_SORT_OPTIONS, ERROR_MESSAGES } from '../utils/constants'
import { AppError } from '../utils/errorHandler'

/**
 * Get all posts
 * @returns {Array}
 */
export function getAllPosts() {
  return getItem(STORAGE_KEYS.POSTS, [])
}

/**
 * Get post by ID
 * @param {number|string} id 
 * @returns {Object|null}
 */
export function getPostById(id) {
  const posts = getAllPosts()
  return posts.find(p => String(p.id) === String(id))
}

/**
 * Get posts by author ID
 * @param {number} authorId 
 * @returns {Array}
 */
export function getPostsByAuthor(authorId) {
  const posts = getAllPosts()
  return posts.filter(p => p.authorId === authorId)
}

/**
 * Create new post
 * @param {Object} postData Post data
 * @param {Object} author Current user
 * @returns {Object} { success: boolean, post: Object|null, error: string|null }
 */
export function createPost(postData, author) {
  // Validate
  const validation = validatePost(postData)
  if (!validation.isValid) {
    return {
      success: false,
      post: null,
      error: Object.values(validation.errors)[0]
    }
  }

  // Sanitize content
  const sanitizedTitle = sanitizeHTML(postData.title.trim())
  const sanitizedContent = filterBadWords(postData.content.trim())

  // Create post object
  const newPost = {
    id: Date.now(),
    title: sanitizedTitle,
    content: sanitizedContent,
    image: postData.image || '',
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatar,
    authorHandle: author.handle || `@${author.name.replace(/\s+/g, '').toLowerCase()}`,
    likes: 0,
    views: 0,
    tags: postData.tags || ['general'],
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  // Save
  const posts = getAllPosts()
  posts.unshift(newPost) // Add to beginning
  setItem(STORAGE_KEYS.POSTS, posts)

  return {
    success: true,
    post: newPost,
    error: null
  }
}

/**
 * Update existing post
 * @param {number|string} postId 
 * @param {Object} updates 
 * @param {number} userId Current user ID
 * @returns {Object} { success: boolean, post: Object|null, error: string|null }
 */
export function updatePost(postId, updates, userId) {
  const posts = getAllPosts()
  const index = posts.findIndex(p => String(p.id) === String(postId))

  if (index === -1) {
    return {
      success: false,
      post: null,
      error: ERROR_MESSAGES.POST_NOT_FOUND
    }
  }

  // Check ownership
  if (posts[index].authorId !== userId) {
    return {
      success: false,
      post: null,
      error: ERROR_MESSAGES.POST_UNAUTHORIZED
    }
  }

  // Validate if title/content changed
  const validation = validatePost({
    title: updates.title || posts[index].title,
    content: updates.content || posts[index].content
  })

  if (!validation.isValid) {
    return {
      success: false,
      post: null,
      error: Object.values(validation.errors)[0]
    }
  }

  // Sanitize if provided
  if (updates.title) {
    updates.title = sanitizeHTML(updates.title.trim())
  }
  if (updates.content) {
    updates.content = filterBadWords(updates.content.trim())
  }

  // Update post
  const updatedPost = {
    ...posts[index],
    ...updates,
    updatedAt: new Date().toISOString()
  }

  posts[index] = updatedPost
  setItem(STORAGE_KEYS.POSTS, posts)

  return {
    success: true,
    post: updatedPost,
    error: null
  }
}

/**
 * Delete post
 * @param {number|string} postId 
 * @param {number} userId Current user ID
 * @returns {Object} { success: boolean, error: string|null }
 */
export function deletePost(postId, userId) {
  const posts = getAllPosts()
  const post = posts.find(p => String(p.id) === String(postId))

  if (!post) {
    return {
      success: false,
      error: ERROR_MESSAGES.POST_NOT_FOUND
    }
  }

  // Check ownership
  if (post.authorId !== userId) {
    return {
      success: false,
      error: ERROR_MESSAGES.POST_UNAUTHORIZED
    }
  }

  // Remove post
  const filtered = posts.filter(p => String(p.id) !== String(postId))
  setItem(STORAGE_KEYS.POSTS, filtered)

  return {
    success: true,
    error: null
  }
}

/**
 * Toggle like on post
 * @param {number|string} postId 
 * @param {number} userId 
 * @returns {Object} { success: boolean, isLiked: boolean, likes: number }
 */
export function toggleLike(postId, userId) {
  const posts = getAllPosts()
  const post = posts.find(p => String(p.id) === String(postId))

  if (!post) {
    return { success: false, isLiked: false, likes: 0 }
  }

  // Get user's liked posts
  const likedPosts = getItem(STORAGE_KEYS.LIKED_POSTS, {})
  const userLiked = likedPosts[userId] || []

  // Check if already liked
  const isLiked = userLiked.includes(String(postId))

  if (isLiked) {
    // Unlike
    post.likes = Math.max(0, post.likes - 1)
    likedPosts[userId] = userLiked.filter(id => id !== String(postId))
  } else {
    // Like
    post.likes += 1
    userLiked.push(String(postId))
    likedPosts[userId] = userLiked
  }

  // Save
  setItem(STORAGE_KEYS.POSTS, posts)
  setItem(STORAGE_KEYS.LIKED_POSTS, likedPosts)

  return {
    success: true,
    liked: !isLiked,
    isLiked: !isLiked,
    likes: post.likes
  }
}

/**
 * Add comment to post
 * @param {number|string} postId 
 * @param {Object} commentData 
 * @param {Object} author 
 * @returns {Object} { success: boolean, comment: Object|null, error: string|null }
 */
export function addComment(postId, commentData, author) {
  // Validate
  const validation = validateComment(commentData.content)
  if (!validation.isValid) {
    return {
      success: false,
      comment: null,
      error: validation.error
    }
  }

  const posts = getAllPosts()
  const post = posts.find(p => String(p.id) === String(postId))

  if (!post) {
    return {
      success: false,
      comment: null,
      error: ERROR_MESSAGES.POST_NOT_FOUND
    }
  }

  // Sanitize content
  const sanitizedContent = filterBadWords(commentData.content.trim())

  // Create comment
  const newComment = {
    id: Date.now() + Math.random(),
    content: sanitizedContent,
    authorName: author.name,
    authorAvatar: author.avatar || '',
    authorId: author.id,
    userId: author.id,
    parentId: commentData.parentId || null,
    reactions: {},   // { '❤️': [userId1, ...], '👍': [...] }
    createdAt: new Date().toISOString()
  }

  if (!post.comments) post.comments = []
  post.comments.push(newComment)
  setItem(STORAGE_KEYS.POSTS, posts)

  return {
    success: true,
    comment: newComment,
    error: null
  }
}

/**
 * Toggle emoji reaction on a comment
 * @param {string|number} postId
 * @param {string|number} commentId
 * @param {string} emoji - e.g. '❤️'
 * @param {string|number} userId
 */
export function toggleCommentReaction(postId, commentId, emoji, userId) {
  const posts = getAllPosts()
  const post = posts.find(p => String(p.id) === String(postId))
  if (!post) return { success: false }

  const comment = post.comments?.find(c => String(c.id) === String(commentId))
  if (!comment) return { success: false }

  if (!comment.reactions) comment.reactions = {}
  if (!comment.reactions[emoji]) comment.reactions[emoji] = []

  const uid = String(userId)
  const idx = comment.reactions[emoji].indexOf(uid)
  if (idx >= 0) comment.reactions[emoji].splice(idx, 1)
  else comment.reactions[emoji].push(uid)

  // clean up empty
  if (comment.reactions[emoji].length === 0) delete comment.reactions[emoji]

  setItem(STORAGE_KEYS.POSTS, posts)
  return { success: true, reactions: comment.reactions }
}

/**
 * Search posts
 * @param {string} query 
 * @returns {Array}
 */
export function searchPosts(query) {
  if (!query || !query.trim()) {
    return getAllPosts()
  }

  const posts = getAllPosts()
  const lowerQuery = query.toLowerCase().trim()

  return posts.filter(post => {
    return (
      post.title.toLowerCase().includes(lowerQuery) ||
      post.content.toLowerCase().includes(lowerQuery) ||
      post.authorName.toLowerCase().includes(lowerQuery) ||
      (post.tags && post.tags.some(tag => tag.toLowerCase().includes(lowerQuery)))
    )
  })
}

/**
 * Sort posts
 * @param {Array} posts 
 * @param {string} sortBy 
 * @returns {Array}
 */
export function sortPosts(posts, sortBy = POST_SORT_OPTIONS.LATEST) {
  const sorted = [...posts]

  switch (sortBy) {
    case POST_SORT_OPTIONS.LATEST:
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    case POST_SORT_OPTIONS.TOP:
      return sorted.sort((a, b) => b.likes - a.likes)
    
    case POST_SORT_OPTIONS.OLDEST:
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    
    default:
      return sorted
  }
}

/**
 * Filter posts by criteria
 * @param {Array} posts 
 * @param {Object} criteria 
 * @returns {Array}
 */
export function filterPosts(posts, criteria = {}) {
  let filtered = [...posts]

  // Filter by media (has image)
  if (criteria.hasMedia) {
    filtered = filtered.filter(p => p.image)
  }

  // Filter by tag
  if (criteria.tag) {
    filtered = filtered.filter(p => p.tags && p.tags.includes(criteria.tag))
  }

  // Filter by author
  if (criteria.authorId) {
    filtered = filtered.filter(p => p.authorId === criteria.authorId)
  }

  return filtered
}

/**
 * Save draft
 * @param {Object} draftData 
 * @param {number} userId 
 * @returns {Object}
 */
export function saveDraft(draftData, userId) {
  const drafts = getItem(STORAGE_KEYS.DRAFTS, {})
  const userDrafts = drafts[userId] || []

  const draft = {
    id: draftData.id || Date.now(),
    title: draftData.title || '',
    content: draftData.content || '',
    image: draftData.image || '',
    savedAt: new Date().toISOString()
  }

  // Update existing or add new
  const existingIndex = userDrafts.findIndex(d => d.id === draft.id)
  if (existingIndex >= 0) {
    userDrafts[existingIndex] = draft
  } else {
    userDrafts.unshift(draft)
  }

  // Keep only last 5 drafts
  drafts[userId] = userDrafts.slice(0, 5)
  setItem(STORAGE_KEYS.DRAFTS, drafts)

  return draft
}

/**
 * Get user drafts
 * @param {number} userId 
 * @returns {Array}
 */
export function getDrafts(userId) {
  const drafts = getItem(STORAGE_KEYS.DRAFTS, {})
  return drafts[userId] || []
}

/**
 * Delete draft
 * @param {number} draftId 
 * @param {number} userId 
 */
export function deleteDraft(draftId, userId) {
  const drafts = getItem(STORAGE_KEYS.DRAFTS, {})
  const userDrafts = drafts[userId] || []

  drafts[userId] = userDrafts.filter(d => d.id !== draftId)
  setItem(STORAGE_KEYS.DRAFTS, drafts)
}

export default {
  getAllPosts,
  getPostById,
  getPostsByAuthor,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  searchPosts,
  sortPosts,
  filterPosts,
  saveDraft,
  getDrafts,
  deleteDraft,
}
