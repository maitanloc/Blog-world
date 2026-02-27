/**
 * Gemini AI Store
 * Manages chat history and state for the floating assistant.
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { sendMessage } from '../services/geminiService'

const CHAT_KEY = 'bw_gemini_chat_history'

const _load = () => { try { return JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]') } catch { return [] } }
const _save = (d) => sessionStorage.setItem(CHAT_KEY, JSON.stringify(d))

export const useGeminiStore = defineStore('gemini', () => {
    // Array of { id, role: 'user'|'model', text: string, timestamp: string }
    const messages = ref(_load())
    const isLoading = ref(false)
    const error = ref(null)
    const isOpen = ref(false)

    // Initial greeting if empty
    if (messages.value.length === 0) {
        messages.value.push({
            id: Date.now(),
            role: 'model',
            text: 'Xin chào! Tôi là trợ lý AI của BlogWorld. Tôi có thể giúp bạn viết bài, tóm tắt nội dung, dịch bài hoặc trả lời câu hỏi về nền tảng này.',
            timestamp: new Date().toISOString()
        })
        _save(messages.value)
    }

    const clearHistory = () => {
        messages.value = []
        messages.value.push({
            id: Date.now(),
            role: 'model',
            text: 'Lịch sử trò chuyện đã được xóa. Tôi có thể giúp gì cho bạn hôm nay?',
            timestamp: new Date().toISOString()
        })
        _save(messages.value)
    }

    const askGemini = async (userText) => {
        if (!userText.trim()) return

        // 1. Add user message
        messages.value.push({
            id: Date.now(),
            role: 'user',
            text: userText,
            timestamp: new Date().toISOString()
        })
        _save(messages.value)

        isLoading.value = true
        error.value = null

        try {
            // 2. Call API
            const historyForApi = messages.value.map(m => ({ role: m.role, text: m.text }))
            const responseText = await sendMessage(historyForApi)

            // 3. Add model response
            messages.value.push({
                id: Date.now() + 1,
                role: 'model',
                text: responseText,
                timestamp: new Date().toISOString()
            })
            _save(messages.value)
        } catch (err) {
            error.value = err.message
            messages.value.push({
                id: Date.now() + 1,
                role: 'model',
                text: 'Xin lỗi, tôi gặp lỗi khi cố gắng trả lời bạn: ' + err.message,
                timestamp: new Date().toISOString()
            })
            _save(messages.value)
        } finally {
            isLoading.value = false
        }
    }

    return { messages, isLoading, error, isOpen, askGemini, clearHistory }
})
