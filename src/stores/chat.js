import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'blog_world_chats'

export const useChatStore = defineStore('chat', () => {
    // Structure:
    // conversations: [ { id, participants: [userId1, userId2], updatedAt, lastMessageId } ]
    // messages: [ { id, conversationId, senderId, text, image, postId, read, createdAt, reactions: { userId: emoji } } ]
    
    const conversations = ref([])
    const messages = ref([])
    const activeConversationId = ref(null)

    // Load from local storage
    const loadData = () => {
        const data = localStorage.getItem(STORAGE_KEY)
        if (data) {
            try {
                const parsed = JSON.parse(data)
                conversations.value = parsed.conversations || []
                messages.value = parsed.messages || []
            } catch (e) {
                console.error('Failed to parse chat data', e)
            }
        }
    }
    
    const saveData = () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            conversations: conversations.value,
            messages: messages.value
        }))
    }

    // Init
    loadData()

    // Getters
    const getConversationsForUser = (userId) => {
        return conversations.value
            .filter(c => c.participants.includes(String(userId)))
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    }

    const getMessagesForConversation = (conversationId) => {
        return messages.value
            .filter(m => m.conversationId === conversationId)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    }

    const getLastMessage = (conversationId) => {
        const msgs = getMessagesForConversation(conversationId)
        return msgs[msgs.length - 1] || null
    }

    const unreadCount = (userId) => {
        return conversations.value.reduce((count, conv) => {
            if (!conv.participants.includes(String(userId))) return count
            const unreadMsgs = messages.value.filter(m => 
                m.conversationId === conv.id && 
                m.senderId !== String(userId) && 
                !m.read
            )
            return count + unreadMsgs.length
        }, 0)
    }

    // Actions
    const findOrCreateConversation = (user1Id, user2Id) => {
        const u1 = String(user1Id)
        const u2 = String(user2Id)
        
        let conv = conversations.value.find(c => 
            c.participants.includes(u1) && c.participants.includes(u2)
        )
        
        if (!conv) {
            conv = {
                id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                participants: [u1, u2],
                updatedAt: new Date().toISOString()
            }
            conversations.value.push(conv)
            saveData()
        }
        return conv
    }

    const sendMessage = (conversationId, senderId, payload) => {
        // payload can have: text, image, postId, replyToId
        const msg = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            conversationId,
            senderId: String(senderId),
            ...payload,
            read: false,
            createdAt: new Date().toISOString(),
            reactions: {}
        }
        
        messages.value.push(msg)
        
        // Update conversation time
        const conv = conversations.value.find(c => c.id === conversationId)
        if (conv) {
            conv.updatedAt = msg.createdAt
            conv.lastMessageId = msg.id
        }
        
        saveData()
        return msg
    }

    const markAsRead = (conversationId, userId) => {
        let changed = false
        messages.value.forEach(m => {
            if (m.conversationId === conversationId && m.senderId !== String(userId) && !m.read) {
                m.read = true
                changed = true
            }
        })
        if (changed) saveData()
    }

    const toggleReaction = (messageId, userId, emoji) => {
        const msg = messages.value.find(m => m.id === messageId)
        if (msg) {
            if (!msg.reactions) msg.reactions = {}
            if (msg.reactions[userId] === emoji) {
                delete msg.reactions[userId] // remove if click same
            } else {
                msg.reactions[userId] = emoji
            }
            saveData()
        }
    }
    
    const deleteMessage = (messageId, userId) => {
        const idx = messages.value.findIndex(m => m.id === messageId && m.senderId === String(userId))
        if (idx !== -1) {
            messages.value[idx].text = "Tin nhắn đã bị thu hồi"
            messages.value[idx].image = null
            messages.value[idx].postId = null
            messages.value[idx].isDeleted = true
            saveData()
        }
    }

    return {
        conversations,
        messages,
        activeConversationId,
        loadData,
        getConversationsForUser,
        getMessagesForConversation,
        getLastMessage,
        unreadCount,
        findOrCreateConversation,
        sendMessage,
        markAsRead,
        toggleReaction,
        deleteMessage
    }
})
