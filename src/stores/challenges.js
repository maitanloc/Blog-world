/**
 * Writing Challenges Store
 * Provides daily writing prompts to inspire users.
 */
import { defineStore } from 'pinia'
import { computed } from 'vue'

const PROMPTS = [
  { id: 'c1', title: 'Kỷ niệm tuổi thơ', desc: 'Hồi tưởng và viết về một kỷ niệm tuổi thơ sâu sắc nhất của bạn. Điều gì làm nó trở nên đặc biệt?', rewardTag: 'Ký Ức', color: '#405de6' },
  { id: 'c2', title: 'Thói quen mỗi sáng', desc: 'Làm thế nào bạn bắt đầu một ngày mới năng suất? Hãy chia sẻ chu trình buổi sáng của bạn.', rewardTag: 'Năng Lượng', color: '#f59e0b' },
  { id: 'c3', title: 'Cuốn sách đổi đời', desc: 'Viết một bài cảm nhận về cuốn sách đã thay đổi cách nhìn của bạn về cuộc sống.', rewardTag: 'Sách Hay', color: '#8b5cf6' },
  { id: 'c4', title: 'Bài học thất bại', desc: 'Một lần vấp ngã đáng nhớ và bài học lớn nhất bạn rút ra được từ nó là gì?', rewardTag: 'Bài Học', color: '#ec4899' },
  { id: 'c5', title: 'Gửi bản thân 5 năm sau', desc: 'Viết một lá thư cho chính mình ở thì tương lai. Bạn mong muốn đạt được điều gì?', rewardTag: 'Tương Lai', color: '#10b981' },
]

export const useChallengeStore = defineStore('challenges', () => {
    // Pick challenge based on current date using a simple hash
    const currentChallenge = computed(() => {
        const today = new Date()
        const dateStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`
        let hash = 0
        for (let i = 0; i < dateStr.length; i++) {
            hash = dateStr.charCodeAt(i) + ((hash << 5) - hash)
        }
        const index = Math.abs(hash) % PROMPTS.length
        return PROMPTS[index]
    })

    const allChallenges = computed(() => PROMPTS)
    
    const getChallengeById = (id) => PROMPTS.find(c => c.id === id)

    return { currentChallenge, allChallenges, getChallengeById }
})
