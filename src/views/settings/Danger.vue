<template>
  <div class="post-card p-4 p-md-5">
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: #ef4444">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>Vùng nguy hiểm
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Những hành động này không thể hoàn tác. Vui lòng cân nhắc kỹ trước khi thực hiện.</p>
    </div>

    <!-- Deactivate -->
    <div class="danger-card p-4 rounded-3 mb-3" style="border: 1px solid rgba(245,158,11,.3); background: rgba(245,158,11,.05);">
      <div class="d-flex align-items-start gap-3 mb-3">
        <div class="danger-icon-wrap warning flex-shrink-0">
          <i class="bi bi-pause-circle-fill"></i>
        </div>
        <div>
          <div class="fw-bold mb-1" style="color: var(--text-primary)">Tạm vô hiệu hóa tài khoản</div>
          <p class="text-sm mb-0" style="color: var(--text-muted)">
            Tài khoản sẽ bị ẩn trong 30 ngày. Bạn có thể đăng nhập lại để khôi phục bất kỳ lúc nào.
          </p>
        </div>
      </div>
      <button class="btn btn-sm rounded-pill px-4 fw-bold d-flex align-items-center gap-2" style="background: rgba(245,158,11,.15); color: #d97706; border: 1px solid rgba(245,158,11,.3);" @click="deactivateMode = !deactivateMode">
        <i class="bi bi-pause-fill"></i>Vô hiệu hóa tạm thời
      </button>

      <Transition name="expand">
        <div v-if="deactivateMode" class="mt-3 pt-3 border-top" style="border-color: rgba(245,158,11,.3) !important;">
          <p class="text-sm mb-3" style="color: var(--text-muted)">Nhập email của bạn để xác nhận:</p>
          <input type="email" v-model="deactivateEmail" class="form-control form-control-auth mb-3" placeholder="Địa chỉ email của bạn">
          <div class="d-flex gap-2">
            <button class="btn btn-sm rounded-pill px-4 fw-bold" style="background: #f59e0b; color: #fff;" :disabled="!emailMatch || deactivating" @click="deactivate">
              <span v-if="deactivating" class="spinner-border spinner-border-sm me-1"></span>
              Xác nhận vô hiệu hóa
            </button>
            <button class="btn btn-light btn-sm rounded-pill" @click="deactivateMode = false">Hủy</button>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Delete account -->
    <div class="danger-card p-4 rounded-3" style="border: 1px solid rgba(239,68,68,.3); background: rgba(239,68,68,.04);">
      <div class="d-flex align-items-start gap-3 mb-3">
        <div class="danger-icon-wrap delete flex-shrink-0">
          <i class="bi bi-person-x-fill"></i>
        </div>
        <div>
          <div class="fw-bold mb-1" style="color: var(--text-primary)">Xóa tài khoản vĩnh viễn</div>
          <p class="text-sm mb-0" style="color: var(--text-muted)">
            Toàn bộ bài viết, bình luận và dữ liệu sẽ bị xóa vĩnh viễn và <strong>không thể khôi phục</strong>.
          </p>
        </div>
      </div>
      <button class="btn btn-sm rounded-pill px-4 fw-bold d-flex align-items-center gap-2" style="background: rgba(239,68,68,.12); color: #ef4444; border: 1px solid rgba(239,68,68,.3);" @click="deleteMode = !deleteMode">
        <i class="bi bi-trash3-fill"></i>Xóa tài khoản
      </button>

      <Transition name="expand">
        <div v-if="deleteMode" class="mt-3 pt-3 border-top" style="border-color: rgba(239,68,68,.3) !important;">
          <div class="alert py-2 text-sm mb-3" style="background: rgba(239,68,68,.08); color: #ef4444; border: 1px solid rgba(239,68,68,.2); border-radius: 10px;">
            <i class="bi bi-exclamation-circle-fill me-2"></i>
            Hành động này <strong>không thể hoàn tác</strong>. Toàn bộ dữ liệu sẽ bị xóa vĩnh viễn.
          </div>
          <p class="text-sm mb-2" style="color: var(--text-muted)">Nhập <strong>{{ authStore.user?.email }}</strong> để xác nhận:</p>
          <input type="email" v-model="deleteEmail" class="form-control form-control-auth mb-2" :class="{ 'border-danger': deleteEmail && !deleteEmailMatch }" placeholder="Địa chỉ email của bạn">
          <p class="text-sm mb-2" style="color: var(--text-muted)">Nhập mật khẩu để xác nhận:</p>
          <div class="position-relative mb-3">
            <i class="bi bi-lock input-icon"></i>
            <input :type="showDeletePw ? 'text' : 'password'" v-model="deletePassword" class="form-control form-control-auth" placeholder="Mật khẩu">
            <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showDeletePw = !showDeletePw" style="z-index:10">
              <i :class="showDeletePw ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
          <div v-if="deleteError" class="text-danger text-sm mb-2">{{ deleteError }}</div>
          <div class="d-flex gap-2">
            <button
              class="btn btn-sm rounded-pill px-4 fw-bold"
              style="background: #ef4444; color: #fff;"
              :disabled="!deleteEmailMatch || !deletePassword || deleting"
              @click="deleteAccount"
            >
              <span v-if="deleting" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-trash3-fill me-1"></i>Xóa vĩnh viễn
            </button>
            <button class="btn btn-light btn-sm rounded-pill" @click="deleteMode = false">Hủy</button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

// Deactivate
const deactivateMode  = ref(false)
const deactivateEmail = ref('')
const deactivating    = ref(false)
const emailMatch = computed(() => deactivateEmail.value === authStore.user?.email)

const deactivate = async () => {
  deactivating.value = true
  await new Promise(r => setTimeout(r, 700))
  authStore.logout()
  router.push('/login')
}

// Delete
const deleteMode      = ref(false)
const deleteEmail     = ref('')
const deletePassword  = ref('')
const showDeletePw    = ref(false)
const deleting        = ref(false)
const deleteError     = ref('')

const deleteEmailMatch = computed(() => deleteEmail.value === authStore.user?.email)

const deleteAccount = async () => {
  deleteError.value = ''
  if (authStore.user?.password && deletePassword.value !== authStore.user.password) {
    deleteError.value = 'Mật khẩu không đúng'
    return
  }
  deleting.value = true
  await new Promise(r => setTimeout(r, 800))

  // Clear all user data from localStorage
  const keys = Object.keys(localStorage).filter(k => k.startsWith('blog_world_'))
  keys.forEach(k => localStorage.removeItem(k))
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.danger-icon-wrap {
  width: 44px; height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  flex-shrink: 0;
}
.danger-icon-wrap.warning { background: rgba(245,158,11,.15); color: #d97706; }
.danger-icon-wrap.delete  { background: rgba(239,68,68,.12);  color: #ef4444; }

.expand-enter-active, .expand-leave-active {
  transition: opacity .25s ease, max-height .3s ease;
  max-height: 400px;
  overflow: hidden;
}
.expand-enter-from, .expand-leave-to { opacity: 0; max-height: 0; }
</style>
