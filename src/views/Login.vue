<template>
  <AuthLayout>
    <!-- Tab Switch -->
    <div class="d-flex p-1 rounded-pill mb-5" style="background: var(--bg);">
      <button class="btn rounded-pill fw-bold flex-grow-1 py-2 shadow-sm" style="background: #fff; color: var(--primary);" disabled>
        Đăng nhập
      </button>
      <RouterLink to="/register" class="btn rounded-pill fw-semibold flex-grow-1 py-2 border-0 text-decoration-none" style="color: var(--text-muted);">
        Đăng ký
      </RouterLink>
    </div>

    <!-- Heading -->
    <div class="mb-4">
      <h2 class="fw-extrabold mb-1" style="color: var(--text-primary)">Chào mừng trở lại</h2>
      <p class="text-sm" style="color: var(--text-muted)">Nhập thông tin để tiếp tục.</p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleLogin" novalidate>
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
      <div class="mb-4">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Mật khẩu</label>
        <div class="position-relative">
          <i class="bi bi-lock input-icon"></i>
          <input
            :type="showPassword ? 'text' : 'password'"
            class="form-control form-control-auth"
            :class="{ 'border-danger': errors.password }"
            v-model="form.password"
            placeholder="Nhập mật khẩu"
            autocomplete="current-password"
          >
          <button
            type="button"
            class="btn btn-link position-absolute end-0 top-50 translate-middle-y pe-3 text-muted"
            @click="showPassword = !showPassword"
            style="z-index: 10;"
          >
            <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
          </button>
        </div>
        <div v-if="errors.password" class="text-danger text-xs mt-1 ms-2">{{ errors.password }}</div>
      </div>

      <!-- Remember + Forgot -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div class="form-check">
          <input class="form-check-input" type="checkbox" v-model="rememberMe" id="rememberMe">
          <label class="form-check-label text-sm" for="rememberMe" style="color: var(--text-secondary)">Ghi nhớ tôi</label>
        </div>
        <RouterLink to="/forgot-password" class="text-sm fw-semibold text-decoration-none" style="color: var(--primary)">Quên mật khẩu?</RouterLink>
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
        <span v-else>Đăng nhập</span>
        <i v-if="!loading" class="bi bi-arrow-right"></i>
      </button>
    </form>

    <p class="text-center text-sm mt-4 mb-0" style="color: var(--text-muted)">
      Chưa có tài khoản?
      <RouterLink to="/register" class="fw-semibold text-decoration-none" style="color: var(--primary)">Đăng ký ngay</RouterLink>
    </p>
  </AuthLayout>

  <!-- Welcome overlay -->
  <WelcomeOverlay
    :visible="showWelcome"
    :userName="welcomeName"
    :isNew="false"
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
import { validateLogin } from '../services/validationService'

const router    = useRouter()
const authStore = useAuthStore()

const form         = reactive({ email: '', password: '' })
const errors       = reactive({ email: '', password: '', general: '' })
const loading      = ref(false)
const showPassword = ref(false)
const rememberMe   = ref(false)
const showWelcome  = ref(false)
const welcomeName  = ref('')

const validateField = (field) => {
  const v = validateLogin(form)
  errors[field] = (v.errors && v.errors[field]) ? v.errors[field] : ''
}

const handleLogin = async () => {
  errors.email = ''; errors.password = ''; errors.general = ''
  const v = validateLogin(form)
  if (!v.isValid) { Object.assign(errors, v.errors); return }
  loading.value = true
  try {
    const result = await authStore.login(form)
    if (result.success) {
      welcomeName.value  = authStore.user?.name || 'bạn'
      showWelcome.value  = true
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
