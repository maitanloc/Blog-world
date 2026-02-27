<template>
  <div class="vh-100 w-100 d-flex flex-row" style="background-color: var(--bg); overflow: hidden;">
    
    <div class="card border-0 rounded-0 overflow-hidden d-flex flex-row w-100 h-100">
      
      <!-- Cột trái: Sidebar Cuộc trò chuyện -->
      <div class="border-end bg-card d-flex flex-column h-100" style="width: 350px; flex-shrink: 0;">
        <!-- Header Sidebar -->
        <div class="p-3 border-bottom d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-light rounded-circle me-1" @click="$router.push('/')" title="Quay lại Trang chủ">
              <i class="bi bi-arrow-left"></i>
            </button>
            <h5 class="fw-bold mb-0 d-flex align-items-center gap-2" style="color: var(--primary)">
              <i class="bi bi-send-fill fs-5"></i> Trạm Thư
            </h5>
          </div>
          <button class="btn btn-sm btn-light rounded-circle" title="Tạo tin nhắn mới">
            <i class="bi bi-pencil-square"></i>
          </button>
        </div>
        
        <!-- Search bar -->
        <div class="p-3">
          <div class="position-relative">
            <i class="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            <input type="text" class="form-control rounded-pill ps-5 bg-light border-0" placeholder="Tìm kiếm...">
          </div>
        </div>

        <!-- Danh sách cuộc trò chuyện -->
        <div class="flex-grow-1 overflow-auto no-scrollbar pb-3">
          <div v-if="conversations.length === 0" class="text-center p-4 text-muted text-sm">
            Tất cả cuộc hội thoại của bạn sẽ nằm ở đây. Bắt đầu nhắn tin với bạn bè ngay!
          </div>
          
          <div 
            v-for="conv in conversations" 
            :key="conv.id" 
            class="d-flex align-items-center gap-3 p-3 cursor-pointer user-select-none chat-item border-bottom"
            :class="{ 'bg-primary-subtle border-start border-primary border-4': activeConvId === conv.id }"
            @click="selectConversation(conv.id)"
          >
            <!-- Avatar -->
            <div class="position-relative flex-shrink-0">
              <img :src="getOtherUser(conv).avatar" class="avatar avatar-md rounded-circle object-fit-cover shadow-sm" alt="">
              <!-- Mock Online Status (Random) -->
              <span class="position-absolute bottom-0 end-0 p-1 bg-success border border-white rounded-circle">
                <span class="visually-hidden">New alerts</span>
              </span>
            </div>
            
            <!-- Info -->
            <div class="flex-grow-1 min-width-0">
              <div class="d-flex justify-content-between align-items-baseline mb-1">
                <span class="fw-bold text-sm text-truncate" :style="{ color: 'var(--text-primary)' }">
                  {{ getOtherUser(conv).name }}
                </span>
                <span class="text-xs text-muted ms-2">{{ formatDate(conv.updatedAt) }}</span>
              </div>
              <div class="text-xs d-flex align-items-center gap-1" :class="hasUnread(conv) ? 'fw-bold text-dark' : 'text-muted'">
                <i v-if="getLastMsg(conv.id)?.senderId === authStore.user?.id" class="bi bi-arrow-right-short flex-shrink-0"></i>
                <span class="text-truncate">{{ getLastMsgCopy(conv.id) }}</span>
              </div>
            </div>
            
            <div v-if="hasUnread(conv)" class="ms-2">
               <span class="badge bg-danger rounded-pill">Mới</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Cột phải: Khung nội dung Tin Nhắn -->
      <div class="bg-card d-flex flex-column position-relative h-100 flex-grow-1" style="background: var(--bg) !important; min-width: 0;">
        <template v-if="activeConvId">
          <!-- Chat Header -->
          <div class="p-3 border-bottom d-flex align-items-center justify-content-between bg-card z-1 shadow-sm">
             <div class="d-flex align-items-center gap-3">
               <div class="d-flex align-items-center gap-3 cursor-pointer" @click="$router.push(`/user/${activeOtherUser.id}`)">
                 <img :src="activeOtherUser.avatar" class="avatar avatar-sm rounded-circle shadow-sm" alt="">
                 <div>
                    <div class="fw-bold text-sm" style="color: var(--text-primary); font-size: 1.05rem;">{{ activeOtherUser.name }}</div>
                 </div>
               </div>
             </div>
             <div>
                <button class="nav-icon-btn"><i class="bi bi-telephone text-primary"></i></button>
                <button class="nav-icon-btn ms-2"><i class="bi bi-camera-video text-primary"></i></button>
                <button class="nav-icon-btn ms-2"><i class="bi bi-info-circle text-primary"></i></button>
             </div>
          </div>

          <!-- Chat History -->
          <div class="flex-grow-1 overflow-auto p-4 d-flex flex-column no-scrollbar" ref="chatHistoryRef">
             <div class="text-center mb-4">
                <img :src="activeOtherUser.avatar" class="avatar avatar-xl rounded-circle mb-2" alt="">
                <h6 class="fw-bold text-primary">{{ activeOtherUser.name }}</h6>
                <p class="text-xs text-muted mb-0">{{ activeOtherUser.bio || 'Chưa có tiểu sử' }}</p>
                <p class="text-xs text-muted">{{ formatNumber(activeOtherUser.followers?.length || activeOtherUser.baseFollowers || 0) }} người theo dõi</p>
             </div>
             
             <ChatBubble 
                v-for="msg in activeMessages" 
                :key="msg.id" 
                :message="msg"
                :currentUserId="authStore.user?.id"
                @delete="chatStore.deleteMessage(msg.id, authStore.user?.id)"
                @react="(emoji) => chatStore.toggleReaction(msg.id, authStore.user?.id, emoji)"
                @previewImage="(url) => previewImg = url"
             />
             
             <div v-if="isTyping" class="text-muted text-xs ms-3 mt-1 fw-medium font-monospace">
                <span>{{ activeOtherUser.name }} đang gõ</span><span class="typing-dots">...</span>
             </div>
          </div>

          <!-- Component Preview Ảnh (nếu chọn) -->
          <div v-if="draftImage" class="p-2 border-top bg-light position-relative" style="height: 100px;">
             <img :src="draftImage" class="h-100 object-fit-cover rounded shadow-sm">
             <button @click="draftImage = null" class="btn btn-sm btn-danger position-absolute top-0 mt-3 ms-2 rounded-circle" style="transform: translate(-50%, -50%); padding: 0.1rem 0.35rem;"><i class="bi bi-x"></i></button>
          </div>

          <!-- Chat Input -->
          <div class="p-3 bg-card border-top mt-auto">
             <div class="d-flex align-items-end gap-2 p-2 rounded-4" style="background: var(--bg-light); border: 1px solid var(--border);">
                <!-- Các nút công cụ -->
                <div class="d-flex gap-1 pb-1 px-1">
                   <button class="btn btn-sm btn-link text-muted p-1"><i class="bi bi-plus-circle fs-5"></i></button>
                   <label class="btn btn-sm btn-link text-muted p-1 mb-0 cursor-pointer">
                      <i class="bi bi-image fs-5"></i>
                      <input type="file" class="d-none" accept="image/*" @change="handleImageAttach">
                   </label>
                   <button class="btn btn-sm btn-link text-muted p-1"><i class="bi bi-emoji-smile fs-5"></i></button>
                </div>
                
                <!-- Nhập văn bản -->
                <textarea 
                   v-model="draftText" 
                   class="form-control border-0 bg-transparent shadow-none no-scrollbar" 
                   rows="1" 
                   style="resize: none; max-height: 120px;" 
                   placeholder="Nhắn tin..."
                   @keydown.enter.exact.prevent="sendMessage"
                   @input="autoResize"
                   ref="textAreaRef"
                ></textarea>
                
                <!-- Nút gửi -->
                <button 
                  class="btn btn-primary rounded-circle pb-1 flex-shrink-0 mb-1 me-1" 
                  style="width: 36px; height: 36px; padding: 0;"
                  @click="sendMessage"
                  :disabled="!isValidMessage"
                >
                   <i class="bi bi-send-fill text-white"></i>
                </button>
             </div>
          </div>
        </template>
        
        <div v-else class="h-100 d-flex flex-column align-items-center justify-content-center text-center text-muted">
           <i class="bi bi-send p-4 rounded-circle mb-4 shadow-sm" style="font-size: 4rem; background: var(--bg-hover); color: var(--primary);"></i>
           <h4 class="fw-bold mb-2 text-dark">Trạm Thư BlogWorld</h4>
           <p class="text-sm text-muted mb-4">Gửi tin nhắn, hình ảnh riêng tư cho bạn bè trên mạng lưới.</p>
           <button class="btn btn-primary rounded-pill px-4 py-2 shadow-sm fw-bold">Gửi tin nhắn mới</button>
        </div>
      </div>
      
    </div>

    <!-- Image Preview Modal -->
    <div v-if="previewImg" class="modal-backdrop fade show" @click="previewImg = null" style="z-index: 2000; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center;">
       <img :src="previewImg" style="max-width: 90vw; max-height: 90vh; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" @click.stop>
       <button @click="previewImg = null" class="btn btn-light position-absolute top-0 end-0 m-4 rounded-circle"><i class="bi bi-x fs-4"></i></button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import { useUserStore } from '../stores/user'
import { formatNumber } from '../utils/formatters'
import ChatBubble from '../components/chat/ChatBubble.vue'

const authStore = useAuthStore()
const chatStore = useChatStore()
const userStore = useUserStore()

const activeConvId = ref(null)
const draftText = ref('')
const draftImage = ref(null)
const textAreaRef = ref(null)
const chatHistoryRef = ref(null)
const previewImg = ref(null)
const isTyping = ref(false)

// Data
const conversations = computed(() => {
  if (!authStore.user) return []
  return chatStore.getConversationsForUser(authStore.user.id)
})

const activeMessages = computed(() => {
  if (!activeConvId.value) return []
  return chatStore.getMessagesForConversation(activeConvId.value)
})

const activeConv = computed(() => conversations.value.find(c => c.id === activeConvId.value))

const getOtherUser = (conv) => {
  if (!authStore.user) return {}
  const otherId = conv.participants.find(id => id !== String(authStore.user.id))
  const u = userStore.getUserInfo(otherId) || {}
  return {
    id: otherId,
    name: u.name || 'Người dùng',
    avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'U')}&background=405DE6&color=fff`,
    bio: u.bio,
    followers: u.followers || []
  }
}

const activeOtherUser = computed(() => {
  if (!activeConv.value) return {}
  return getOtherUser(activeConv.value)
})

// Helpers
const getLastMsg = (convId) => chatStore.getLastMessage(convId)
const getLastMsgCopy = (convId) => {
  const m = getLastMsg(convId)
  if (!m) return 'Bắt đầu trò chuyện'
  if (m.isDeleted) return 'Tin nhắn bị thu hồi'
  if (m.image) return 'Đã gửi hình ảnh'
  if (m.postId) return 'Đã chia sẻ 1 bài viết'
  return m.text
}
const hasUnread = (conv) => {
  const m = getLastMsg(conv.id)
  return m && m.senderId !== String(authStore.user?.id) && !m.read
}
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`
  }
  return `${d.getDate()}/${d.getMonth()+1}`
}

// Actions
const selectConversation = (convId) => {
  activeConvId.value = convId
  chatStore.markAsRead(convId, authStore.user?.id)
  scrollToBottom()
}

const isValidMessage = computed(() => draftText.value.trim().length > 0 || draftImage.value !== null)

const sendMessage = () => {
  if (!isValidMessage.value || !activeConvId.value || !authStore.user) return
  
  chatStore.sendMessage(activeConvId.value, authStore.user.id, {
    text: draftText.value.trim(),
    image: draftImage.value
  })
  
  draftText.value = ''
  draftImage.value = null
  if (textAreaRef.value) {
    textAreaRef.value.style.height = 'auto'
  }
  
  scrollToBottom()
  
  // Fake reply mock
  mockReplyDelay()
}

// Chat Input UX
const autoResize = (e) => {
  const el = e.target
  el.style.height = 'auto'
  el.style.height = (el.scrollHeight < 120 ? el.scrollHeight : 120) + 'px'
}

const handleImageAttach = (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (!file.type.startsWith('image/')) return alert('Vui lòng chọn ảnh')
  
  const reader = new FileReader()
  reader.onload = (ev) => draftImage.value = ev.target.result
  reader.readAsDataURL(file)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatHistoryRef.value) {
      chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
    }
  })
}

// Mock Bot behavior
const mockReplyDelay = () => {
  isTyping.value = true
  setTimeout(() => {
    if (activeConvId.value) {
      chatStore.sendMessage(activeConvId.value, activeOtherUser.value.id, {
        text: 'Nền tảng BlogWorld này giao diện xịn thật đấy! Gửi tin nhắn mượt ghê 😍'
      })
      scrollToBottom()
      isTyping.value = false
    }
  }, 3000)
}

// scroll to bottom on new messages inside active conv
watch(activeMessages, () => {
  scrollToBottom()
}, { deep: true })
</script>

<style scoped>
.chat-item {
  transition: background-color 0.2s;
  border-start: 4px solid transparent;
}
.chat-item:hover {
  background-color: var(--bg-hover) !important;
}
.bg-primary-subtle {
  background-color: rgba(64,93,230,0.08) !important;
}
.typing-dots {
  animation: typing 1.5s infinite;
}
@keyframes typing {
  0% { opacity: 0.2; }
  50% { opacity: 1; }
  100% { opacity: 0.2; }
}
</style>
