/**
 * Gemini AI Service
 * Uses the Gemini REST API (gemini-2.0-flash) via fetch.
 * API key is read from VITE_GEMINI_API_KEY env variable.
 */

import { GoogleGenerativeAI } from '@google/generative-ai'

// Lấy API key động từ .env
const getApiKey = () => import.meta.env.VITE_GEMINI_API_KEY || ''

// Platform knowledge injected into every system prompt
const PLATFORM_CONTEXT = `
Bạn là trợ lý AI thông minh của nền tảng blog "BlogWorld" - một mạng xã hội viết blog cá nhân.

THÔNG TIN VỀ NỀN TẢNG:
- Tên: BlogWorld — nơi mọi người chia sẻ câu chuyện, kiến thức và cảm xúc qua bài viết
- Tính năng chính:
  • Viết và xuất bản bài viết (với ảnh bìa, tags, mood, series)
  • Cảm xúc bài viết: ❤️ Thích, 😆 Haha, 😮 Wow, 😢 Buồn, 😡 Phẫn nộ, 👏 Ủng hộ
  • Bình luận có emoji reaction
  • Bookmark bài viết yêu thích
  • Kết bạn và chia sẻ bài viết cho bạn bè
  • Follow tác giả để theo dõi nội dung
  • Dashboard thống kê cá nhân (bài viết, lượt cảm xúc, bình luận, xu hướng)
  • Huy hiệu thành tích (First Post, Popular, Streak...)
  • Series bài viết liên kết
  • Mood tags cho bài viết
  • Thách thức viết lách hàng ngày
  • Cài đặt giao diện: dark/light mode, màu chủ đạo, font chữ
  • Thông báo riêng từng tài khoản
  • AI trợ lý (chính là bạn): tóm tắt bài, dịch bài, gợi ý viết lách
- Ngôn ngữ: Tiếng Việt là chính
- Dữ liệu lưu trên localStorage (ứng dụng frontend thuần Vue.js)

VAI TRÒ CỦA BẠN:
- Trả lời câu hỏi về nền tảng BlogWorld
- Tóm tắt bài viết khi được cung cấp nội dung
- Dịch bài viết sang ngôn ngữ người dùng yêu cầu
- Gợi ý chủ đề viết bài, tiêu đề hấp dẫn
- Hỗ trợ người dùng sử dụng các tính năng của BlogWorld
- Phân tích và đưa ra nhận xét về phong cách viết

Hãy luôn thân thiện, hữu ích và ngắn gọn. Ưu tiên dùng tiếng Việt trừ khi người dùng yêu cầu ngôn ngữ khác.
`

/**
 * Send a message to Gemini and get a response.
 * @param {Array<{ role: 'user'|'model', text: string }>} history
 * @returns {Promise<string>}
 */
export async function sendMessage(history) {
    const key = getApiKey()
    if (!key) {
        console.warn('⚠️ Chưa cấu hình VITE_GEMINI_API_KEY. Đang dùng Mock AI.')
        return generateMockFallback(history)
    }

    try {
        const genAI = new GoogleGenerativeAI(key)
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: PLATFORM_CONTEXT
        })

        const contents = history.map(msg => ({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.text }]
        }))

        const result = await model.generateContent({ contents })
        const response = await result.response
        return response.text()
    } catch (error) {
        console.warn('Gemini API Fetch Error:', error)
        return generateMockFallback(history)
    }
}

function generateMockFallback(history) {
    const lastMsg = history[history.length - 1]?.text || ''
    if (lastMsg.includes('Tóm tắt')) {
        return "✨ *(AI Mock)* Bài viết này chủ yếu chia sẻ về những khoảnh khắc đáng nhớ và quan điểm cá nhân của tác giả. Thông qua đó, tác giả muốn truyền tải thông điệp tích cực và mang lại nguồn cảm hứng cho người đọc."
    }
    if (lastMsg.includes('Dịch')) {
        return "✨ *(AI Mock)* This article mainly shares memorable moments and personal perspectives. Through this, the author wants to convey a positive message and provide inspiration to readers."
    }
    if (lastMsg.includes('Gợi ý')) {
        return "✨ *(AI Mock)*\n1. Hành trình khám phá bản thân qua những chuyến đi.\n2. Bí quyết giữ tinh thần lạc quan mỗi ngày.\n3. Những bài học quý giá từ thất bại."
    }
    return "✨ *(AI Mock)* Hệ thống AI đang tạm thời đạt giới hạn (Quota Exceeded). Đây là dữ liệu giả lập để không gián đoạn trải nghiệm của bạn."
}

/**
 * Summarize a post article.
 * @param {string} title
 * @param {string} content
 * @returns {Promise<string>}
 */
export async function summarizePost(title, content) {
    const text = `Hãy tóm tắt ngắn gọn bài viết sau trong khoảng 3-5 câu, nêu bật ý chính và điểm thú vị nhất:

Tiêu đề: ${title}
Nội dung: ${content?.replace(/<[^>]+>/g, ' ').slice(0, 3000)}...`

    return sendMessage([{ role: 'user', text }])
}

/**
 * Translate a post to a target language.
 * @param {string} title
 * @param {string} content
 * @param {string} targetLang
 * @returns {Promise<string>}
 */
export async function translatePost(title, content, targetLang = 'English') {
    const text = `Hãy dịch bài viết sau sang ${targetLang}. Giữ nguyên cấu trúc và ý nghĩa:

Tiêu đề: ${title}
Nội dung: ${content?.replace(/<[^>]+>/g, ' ').slice(0, 2000)}`

    return sendMessage([{ role: 'user', text }])
}

/**
 * Get writing suggestions based on user's interests
 * @param {string[]} tags  recent tags the user uses
 * @returns {Promise<string>}
 */
export async function getWritingSuggestions(tags = []) {
    const text = `Gợi ý 5 chủ đề bài viết thú vị cho blogger${tags.length ? ` quan tâm đến: ${tags.join(', ')}` : ''}. Mỗi gợi ý gồm tiêu đề hấp dẫn và 1 câu mô tả ngắn.`
    return sendMessage([{ role: 'user', text }])
}
