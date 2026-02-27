<template>
  <div class="post-card p-4 p-md-5">
    <!-- Header -->
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-shield-lock-fill me-2" style="color: var(--primary)"></i>Tài khoản & Bảo mật
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Quản lý thông tin đăng nhập và phiên làm việc.</p>
    </div>

    <!-- Email section -->
    <div class="settings-section mb-4">
      <div class="settings-section-title mb-3">
        <i class="bi bi-envelope-fill me-2"></i>Địa chỉ Email
      </div>
      <div class="d-flex align-items-center gap-3 mb-3">
        <div class="flex-grow-1">
          <input type="email" class="form-control form-control-auth" :value="authStore.user?.email" readonly style="cursor: default; opacity: .75;">
        </div>
        <span class="badge rounded-pill px-3 py-2 fw-semibold" style="background: rgba(111,207,151,.15); color: #27ae60; font-size: .75rem;">
          <i class="bi bi-check-circle-fill me-1"></i>Đã xác minh
        </span>
      </div>
      <p class="text-xs" style="color: var(--text-muted)">Tính năng đổi email sẽ được hỗ trợ trong phiên bản tới.</p>
    </div>

    <hr style="border-color: var(--border)">

    <!-- Change Password -->
    <div class="settings-section mb-4">
      <div class="settings-section-title mb-3">
        <i class="bi bi-key-fill me-2"></i>Đổi mật khẩu
      </div>

      <form @submit.prevent="changePassword" novalidate>
        <div class="mb-3">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Mật khẩu hiện tại</label>
          <div class="position-relative">
            <i class="bi bi-lock input-icon"></i>
            <input :type="showOld ? 'text' : 'password'" v-model="pwForm.old" class="form-control form-control-auth" :class="{ 'border-danger': pwErrors.old }" placeholder="Nhập mật khẩu hiện tại">
            <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showOld = !showOld" style="z-index:10">
              <i :class="showOld ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
          <div v-if="pwErrors.old" class="text-danger text-xs mt-1">{{ pwErrors.old }}</div>
        </div>

        <div class="mb-3">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Mật khẩu mới</label>
          <div class="position-relative">
            <i class="bi bi-lock-fill input-icon"></i>
            <input :type="showNew ? 'text' : 'password'" v-model="pwForm.new" class="form-control form-control-auth" :class="{ 'border-danger': pwErrors.new }" placeholder="Tối thiểu 8 ký tự">
            <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showNew = !showNew" style="z-index:10">
              <i :class="showNew ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
          <div v-if="pwErrors.new" class="text-danger text-xs mt-1">{{ pwErrors.new }}</div>
        </div>

        <div class="mb-4">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Xác nhận mật khẩu mới</label>
          <div class="position-relative">
            <i class="bi bi-lock-fill input-icon"></i>
            <input :type="showConfirm ? 'text' : 'password'" v-model="pwForm.confirm" class="form-control form-control-auth" :class="{ 'border-danger': pwErrors.confirm }" placeholder="Nhập lại mật khẩu mới">
            <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showConfirm = !showConfirm" style="z-index:10">
              <i :class="showConfirm ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
          <div v-if="pwErrors.confirm" class="text-danger text-xs mt-1">{{ pwErrors.confirm }}</div>
        </div>

        <div v-if="pwSuccess" class="alert py-2 mb-3 text-sm fw-semibold" style="background: rgba(111,207,151,.1); color: #27ae60; border: 1px solid rgba(111,207,151,.3); border-radius: 12px;">
          <i class="bi bi-check-circle-fill me-2"></i>Đã đổi mật khẩu thành công!
        </div>
        <div v-if="pwError" class="alert alert-danger py-2 mb-3 text-sm">{{ pwError }}</div>

        <button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold d-flex align-items-center gap-2" :disabled="pwSaving">
          <span v-if="pwSaving" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-shield-check"></i>
          Đổi mật khẩu
        </button>
      </form>
    </div>

    <hr style="border-color: var(--border)">

    <!-- Active Sessions -->
    <div class="settings-section">
      <div class="settings-section-title mb-3">
        <i class="bi bi-laptop me-2"></i>Phiên đăng nhập
      </div>
      <div class="d-flex flex-column gap-2">
        <div v-for="s in sessions" :key="s.id" class="d-flex align-items-center gap-3 p-3 rounded-3" style="background: var(--bg); border: 1px solid var(--border);">
          <i :class="s.icon" class="fs-4 flex-shrink-0" style="color: var(--primary)"></i>
          <div class="flex-grow-1">
            <div class="fw-semibold text-sm" style="color: var(--text-primary)">{{ s.device }}</div>
            <div class="text-xs" style="color: var(--text-muted)">{{ s.time }}</div>
          </div>
          <span v-if="s.current" class="badge rounded-pill px-2" style="background: rgba(64,93,230,.1); color: var(--primary); font-size: .7rem;">Hiện tại</span>
        </div>
      </div>
      <button class="btn btn-light btn-sm rounded-pill fw-semibold mt-3 d-flex align-items-center gap-2" @click="logoutAll">
        <i class="bi bi-box-arrow-right"></i>Đăng xuất mọi thiết bị
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router    = useRouter()

// Password form
const pwForm    = reactive({ old: '', new: '', confirm: '' })
const pwErrors  = reactive({ old: '', new: '', confirm: '' })
const pwSaving  = ref(false)
const pwSuccess = ref(false)
const pwError   = ref('')
const showOld   = ref(false)
const showNew   = ref(false)
const showConfirm = ref(false)

const changePassword = async () => {
  pwErrors.old = ''; pwErrors.new = ''; pwErrors.confirm = ''; pwError.value = ''
  if (!pwForm.old) { pwErrors.old = 'Vui lòng nhập mật khẩu hiện tại'; return }
  if (pwForm.new.length < 8) { pwErrors.new = 'Mật khẩu mới tối thiểu 8 ký tự'; return }
  if (pwForm.new !== pwForm.confirm) { pwErrors.confirm = 'Hai mật khẩu không khớp'; return }

  // Validate current password against stored
  if (authStore.user?.password && pwForm.old !== authStore.user.password) {
    pwErrors.old = 'Mật khẩu hiện tại không đúng'; return
  }

  pwSaving.value = true
  await new Promise(r => setTimeout(r, 600))
  if (authStore.user) {
    authStore.user.password = pwForm.new
    authStore.persist?.()
  }
  pwSaving.value = false
  pwSuccess.value = true
  pwForm.old = ''; pwForm.new = ''; pwForm.confirm = ''
  setTimeout(() => { pwSuccess.value = false }, 4000)
}

const sessions = [
  { id: 1, icon: 'bi bi-display',    device: 'Chrome trên Windows',  time: 'Hiện tại · Việt Nam', current: true },
  { id: 2, icon: 'bi bi-phone',      device: 'Safari trên iPhone',   time: '2 giờ trước · Việt Nam', current: false },
]

const logoutAll = () => {
  if (!confirm('Đăng xuất khỏi tất cả thiết bị?')) return
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.settings-section-title {
  font-weight: 700;
  font-size: .9rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}
</style>
