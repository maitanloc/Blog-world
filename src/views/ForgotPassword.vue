<template>
  <AuthLayout>
    <div v-if="!sent">
      <div class="mb-5">
        <h2 class="fw-extrabold mb-1" style="color: var(--text-primary)">Quên mật khẩu?</h2>
        <p class="text-sm" style="color: var(--text-muted)">Nhập email và chúng tôi sẽ hướng dẫn bạn đặt lại mật khẩu.</p>
      </div>

      <form @submit.prevent="handleSubmit" novalidate>
        <div class="mb-4">
          <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Email</label>
          <div class="position-relative">
            <i class="bi bi-envelope input-icon"></i>
            <input
              type="email"
              v-model="email"
              class="form-control form-control-auth"
              :class="{ 'border-danger': error }"
              placeholder="your@email.com"
              autocomplete="email"
            >
          </div>
          <div v-if="error" class="text-danger text-xs mt-1 ms-2">{{ error }}</div>
        </div>

        <button
          type="submit"
          class="btn btn-primary w-100 rounded-pill py-3 fw-bold d-flex align-items-center justify-content-center gap-2"
          :disabled="loading"
        >
          <span v-if="loading" class="spinner-border spinner-border-sm"></span>
          <span v-else><i class="bi bi-send-fill me-2"></i>Gửi hướng dẫn</span>
        </button>
      </form>

      <p class="text-center text-sm mt-4 mb-0" style="color: var(--text-muted)">
        <RouterLink to="/login" class="fw-semibold text-decoration-none" style="color: var(--primary)">
          <i class="bi bi-arrow-left me-1"></i>Quay lại đăng nhập
        </RouterLink>
      </p>
    </div>

    <!-- Success State -->
    <div v-else class="text-center py-4">
      <div class="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
           style="width:80px;height:80px;background:rgba(111,207,151,0.15);">
        <i class="bi bi-envelope-check fs-1" style="color: #6FCF97;"></i>
      </div>
      <h3 class="fw-extrabold mb-2" style="color: var(--text-primary)">Email đã được gửi!</h3>
      <p class="text-sm mb-4" style="color: var(--text-muted)">
        Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến <strong>{{ email }}</strong>. Vui lòng kiểm tra hộp thư.
      </p>
      <RouterLink to="/login" class="btn btn-primary rounded-pill px-5 fw-bold">
        Về trang đăng nhập
      </RouterLink>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import AuthLayout from '../components/AuthLayout.vue'

const email = ref('')
const error = ref('')
const loading = ref(false)
const sent = ref(false)

const handleSubmit = async () => {
  error.value = ''
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email.value.trim()) { error.value = 'Email không được để trống'; return }
  if (!emailRegex.test(email.value)) { error.value = 'Email không hợp lệ'; return }

  loading.value = true
  // Simulate API call (demo - no actual email service)
  await new Promise(resolve => setTimeout(resolve, 1200))
  loading.value = false
  sent.value = true
}
</script>
