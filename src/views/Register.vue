<template>
  <AuthLayout>
    <!-- Tab Switch -->
    <div class="d-flex p-1 rounded-pill mb-5" style="background: var(--bg);">
      <RouterLink to="/login" class="btn rounded-pill fw-semibold flex-grow-1 py-2 border-0 text-decoration-none" style="color: var(--text-muted);">
        Đăng nhập
      </RouterLink>
      <button class="btn rounded-pill fw-bold flex-grow-1 py-2 shadow-sm" style="background: #fff; color: var(--primary);" disabled>
        Đăng ký
      </button>
    </div>

    <!-- Heading -->
    <div class="mb-4">
      <h2 class="fw-extrabold mb-1" style="color: var(--text-primary)">Tạo tài khoản</h2>
      <p class="text-sm" style="color: var(--text-muted)">Điền thông tin để bắt đầu.</p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleRegister" novalidate>
      <!-- Name -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Họ và tên</label>
        <div class="position-relative">
          <i class="bi bi-person input-icon"></i>
          <input
            type="text"
            class="form-control form-control-auth"
            :class="{ 'border-danger': errors.name }"
            v-model="form.name"
            @blur="validateField('name')"
            placeholder="Nguyễn Văn A"
            autocomplete="name"
          >
        </div>
        <div v-if="errors.name" class="text-danger text-xs mt-1 ms-2">{{ errors.name }}</div>
      </div>

      <!-- Email -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Email</label>
        <div class="position-relative">
          <i class="bi bi-envelope input-icon"></i>
          <input
            type="email"
            class="form-control form-control-auth"
            :class="{ 'border-danger': errors.email }"
            v-model="form.email"
            @blur="validateField('email')"
            placeholder="your@email.com"
            autocomplete="email"
          >
        </div>
        <div v-if="errors.email" class="text-danger text-xs mt-1 ms-2">{{ errors.email }}</div>
      </div>

      <!-- Password -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Mật khẩu</label>
        <div class="position-relative">
          <i class="bi bi-lock input-icon"></i>
          <input
            :type="showPassword ? 'text' : 'password'"
            class="form-control form-control-auth"
            :class="{ 'border-danger': errors.password }"
            v-model="form.password"
            @blur="validateField('password')"
            placeholder="Tối thiểu 8 ký tự, chữ hoa + thường"
            autocomplete="new-password"
          >
          <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showPassword = !showPassword" style="z-index:10;">
            <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
          </button>
        </div>
        <div v-if="errors.password" class="text-danger text-xs mt-1 ms-2">{{ errors.password }}</div>
      </div>

      <!-- Confirm Password -->
      <div class="mb-4">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Xác nhận mật khẩu</label>
        <div class="position-relative">
          <i class="bi bi-lock-fill input-icon"></i>
          <input
            :type="showConfirmPassword ? 'text' : 'password'"
            class="form-control form-control-auth"
            :class="{ 'border-danger': errors.confirmPassword }"
            v-model="form.confirmPassword"
            @blur="validateField('confirmPassword')"
            placeholder="Nhập lại mật khẩu"
            autocomplete="new-password"
          >
          <button type="button" class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted" @click="showConfirmPassword = !showConfirmPassword" style="z-index:10;">
            <i class="bi" :class="showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
          </button>
        </div>
        <div v-if="errors.confirmPassword" class="text-danger text-xs mt-1 ms-2">{{ errors.confirmPassword }}</div>
      </div>

      <!-- Error -->
      <div v-if="errors.general" class="alert alert-danger text-sm py-2 mb-3">{{ errors.general }}</div>

      <!-- Submit -->
      <button
        type="submit"
        class="btn btn-primary w-100 rounded-pill py-3 fw-bold d-flex align-items-center justify-content-center gap-2"
        :disabled="loading"
      >
        <span v-if="loading" class="spinner-border spinner-border-sm"></span>
        <span v-else>Tạo tài khoản</span>
        <i v-if="!loading" class="bi bi-arrow-right"></i>
      </button>
    </form>

    <p class="text-center text-sm mt-3 mb-0" style="color: var(--text-muted)">
      Đã có tài khoản?
      <RouterLink to="/login" class="fw-semibold text-decoration-none" style="color: var(--primary)">Đăng nhập</RouterLink>
    </p>
    <p class="text-center text-xs mt-3" style="color: var(--text-muted)">
      Bằng cách đăng ký, bạn đồng ý với
      <a href="#" style="color: var(--primary)" class="text-decoration-none">Điều khoản</a> và
      <a href="#" style="color: var(--primary)" class="text-decoration-none">Chính sách bảo mật</a>.
    </p>
  </AuthLayout>

  <!-- Welcome overlay -->
  <WelcomeOverlay
    :visible="showWelcome"
    :userName="welcomeName"
    :isNew="true"
    :onBefore="preNavigateHome"
    @done="showWelcome = false"
  />
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AuthLayout from '../components/AuthLayout.vue'
import WelcomeOverlay from '../components/WelcomeOverlay.vue'
import { validateRegistration } from '../services/validationService'

const router    = useRouter()
const authStore = useAuthStore()

const form                = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const errors              = reactive({ name: '', email: '', password: '', confirmPassword: '', general: '' })
const loading             = ref(false)
const showPassword        = ref(false)
const showConfirmPassword = ref(false)
const showWelcome         = ref(false)
const welcomeName         = ref('')

const validateField = (field) => {
  const v = validateRegistration(form)
  errors[field] = (v.errors && v.errors[field]) ? v.errors[field] : ''
}

const handleRegister = async () => {
  Object.assign(errors, { name: '', email: '', password: '', confirmPassword: '', general: '' })
  const v = validateRegistration(form)
  if (!v.isValid) { Object.assign(errors, v.errors); return }
  loading.value = true
  try {
    const result = await authStore.register(form)
    if (result.success) {
      welcomeName.value = authStore.user?.name || form.name
      showWelcome.value = true
    } else {
      errors.general = result.error
    }
  } catch {
    errors.general = 'Đã xảy ra lỗi. Vui lòng thử lại'
  } finally {
    loading.value = false
  }
}

const preNavigateHome = () => { router.push('/') }
const goHome = () => { showWelcome.value = false }
</script>
