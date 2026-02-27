<template>
  <div class="d-flex w-100 mb-3" :class="isMine ? 'justify-content-end' : 'justify-content-start'">
    <div class="d-flex align-items-end gap-2" :class="isMine ? 'flex-row-reverse' : ''" style="max-width: 85%;">
      
      <!-- Avatar cho người gửi (chỉ hiện nếu không phải mình) -->
      <img v-if="!isMine" :src="senderAvatar" class="avatar avatar-sm avatar-ring flex-shrink-0" :alt="senderName">
      
      <!-- Khối tin nhắn chính -->
      <div class="position-relative chat-bubble-container">
        <!-- Text/Bong bóng -->
        <div 
          class="chat-bubble p-3 rounded-4"
          :class="{
            'bg-primary text-white': isMine && !message.isDeleted,
            'bg-light text-dark': !isMine && !message.isDeleted,
            'bg-transparent border text-muted fst-italic': message.isDeleted
          }"
          :style="isMine && !message.isDeleted ? 'background: linear-gradient(135deg, var(--primary), #8b5cf6) !important;' : ''"
        >
          <!-- Nếu chia sẻ bài viết -->
          <div v-if="message.postId && !message.isDeleted" class="shared-post p-2 mb-2 rounded bg-white text-dark w-100 cursor-pointer" @click="$router.push(`/post/${message.postId}`)">
            <div class="d-flex align-items-center gap-2 mb-1">
              <i class="bi bi-file-text text-primary"></i> <span class="fw-bold text-sm">Đã chia sẻ một bài viết</span>
            </div>
          </div>
          
          <!-- Hình ảnh -->
          <img v-if="message.image && !message.isDeleted" :src="message.image" class="img-fluid rounded mb-2 d-block" style="max-height: 200px; cursor: pointer" @click="$emit('previewImage', message.image)">

          <!-- Text -->
          <span class="text-sm" style="word-break: break-word; line-height: 1.5;">{{ message.text }}</span>
        </div>
        
        <!-- Emoji Reactions (Hiển thị góc dưới tin nhắn) -->
        <div v-if="hasReactions" class="reactions-badge position-absolute d-flex gap-1" :class="isMine ? 'start-0 translate-middle-x' : 'end-0 translate-middle-x'" style="bottom: -10px; background: var(--bg-card); padding: 2px 6px; border-radius: 12px; border: 1px solid var(--border); box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
          <span v-for="(emoji, userId) in message.reactions" :key="userId" class="text-xs" :title="getUserName(userId)">{{ emoji }}</span>
        </div>

        <!-- Các nút tiện ích khi Hover -->
        <div class="chat-actions d-none position-absolute top-50 translate-middle-y" :class="isMine ? 'start-0 translate-middle-x pe-4' : 'end-0 translate-middle-x ps-4'">
          <div class="d-flex align-items-center gap-1 bg-card rounded-pill px-2 py-1 shadow-sm border border-light">
             <button class="btn btn-sm btn-link p-0 text-muted" @click="$emit('react', '❤️')">❤️</button>
             <button class="btn btn-sm btn-link p-0 text-muted" @click="$emit('react', '😆')">😆</button>
             <button class="btn btn-sm btn-link p-0 text-muted" @click="$emit('react', '😮')">😮</button>
             <button v-if="isMine && !message.isDeleted" class="btn btn-sm btn-link p-0 ms-1 text-danger" @click="$emit('delete')" title="Thu hồi"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '../../stores/user'

const props = defineProps({
  message: { type: Object, required: true },
  currentUserId: { type: [String, Number], required: true }
})

defineEmits(['delete', 'react', 'previewImage'])

const userStore = useUserStore()

const isMine = computed(() => String(props.message.senderId) === String(props.currentUserId))
const sender = computed(() => userStore.getUserInfo(props.message.senderId) || {})
const senderName = computed(() => sender.value.name || 'Người dùng')
const senderAvatar = computed(() => sender.value.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(senderName.value)}&background=405DE6&color=fff`)

const hasReactions = computed(() => props.message.reactions && Object.keys(props.message.reactions).length > 0)

const getUserName = (id) => userStore.getUserInfo(id)?.name || 'Ai đó'
</script>

<style scoped>
.chat-bubble-container:hover .chat-actions {
  display: flex !important;
}
.chat-bubble {
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  position: relative;
}
.shared-post {
  border: 1px solid rgba(0,0,0,0.1);
  transition: transform 0.2s ease;
}
.shared-post:hover {
  transform: translateY(-2px);
}
.chat-actions {
  z-index: 10;
  background: var(--bg-card);
}
</style>
