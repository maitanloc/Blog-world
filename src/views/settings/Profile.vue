<template>
  <div class="post-card p-4 p-md-5">
    <!-- Header -->
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-person-fill me-2" style="color: var(--primary)"></i>Thông tin cá nhân
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Cập nhật thông tin hiển thị công khai của bạn.</p>
    </div>

    <form @submit.prevent="save" novalidate>
      <!-- Avatar -->
      <div class="mb-5 d-flex align-items-center gap-4">
        <div class="position-relative flex-shrink-0">
          <img :src="avatarPreview || currentUser?.avatar || defaultAvatar" class="rounded-circle border" style="width:90px;height:90px;object-fit:cover;border-color: var(--border) !important;" alt="Avatar">
          <label class="avatar-upload-btn" title="Đổi ảnh">
            <i class="bi bi-camera-fill"></i>
            <input type="file" accept="image/*" class="d-none" @change="pickAvatar">
          </label>
        </div>
        <div>
          <div class="fw-semibold mb-1" style="color: var(--text-primary)">Ảnh đại diện</div>
          <div class="text-xs mb-2" style="color: var(--text-muted)">JPG, PNG tối đa 2 MB</div>
          <button type="button" class="btn btn-light btn-sm rounded-pill fw-semibold" @click="removeAvatar" v-if="form.avatar">
            <i class="bi bi-trash me-1"></i>Xóa ảnh
          </button>
        </div>
      </div>

      <!-- Name -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Tên hiển thị</label>
        <div class="position-relative">
          <i class="bi bi-person input-icon"></i>
          <input type="text" v-model="form.name" class="form-control form-control-auth" placeholder="Nguyễn Văn A" maxlength="50">
        </div>
        <div class="text-xs mt-1" style="color: var(--text-muted)">{{ form.name?.length || 0 }}/50 ký tự</div>
      </div>

      <!-- Bio -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Giới thiệu bản thân</label>
        <textarea v-model="form.bio" class="form-control rounded-3" rows="3" placeholder="Kể vài điều về bạn..." maxlength="160" style="background: var(--bg); color: var(--text-primary); border-color: var(--border); resize: none;"></textarea>
        <div class="text-xs mt-1" style="color: var(--text-muted)">{{ form.bio?.length || 0 }}/160 ký tự</div>
      </div>

      <!-- Website -->
      <div class="mb-3">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Website</label>
        <div class="position-relative">
          <i class="bi bi-link-45deg input-icon"></i>
          <input type="url" v-model="form.website" class="form-control form-control-auth" placeholder="https://yoursite.com">
        </div>
      </div>

      <!-- Gender -->
      <div class="mb-4">
        <label class="fw-semibold text-sm mb-1 d-block" style="color: var(--text-primary)">Giới tính</label>
        <select v-model="form.gender" class="form-select rounded-pill" style="background: var(--bg); color: var(--text-primary); border-color: var(--border); height: 48px; padding-left: 1rem;">
          <option value="">Không muốn chia sẻ</option>
          <option value="male">Nam</option>
          <option value="female">Nữ</option>
          <option value="other">Khác</option>
        </select>
      </div>

      <!-- Submit -->
      <div class="d-flex align-items-center gap-3">
        <button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold d-flex align-items-center gap-2" :disabled="saving">
          <span v-if="saving" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-check-lg"></i>
          Lưu thay đổi
        </button>
        <Transition name="success-fade">
          <span v-if="saved" class="text-sm fw-semibold" style="color: var(--success)">
            <i class="bi bi-check-circle-fill me-1"></i>Đã lưu!
          </span>
        </Transition>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()
const currentUser = computed(() => authStore.user)

const defaultAvatar = computed(() =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.value?.name || 'U')}&background=405DE6&color=fff&size=128`
)

const form = reactive({
  name:    currentUser.value?.name    || '',
  bio:     currentUser.value?.bio     || '',
  website: currentUser.value?.website || '',
  gender:  currentUser.value?.gender  || '',
  avatar:  currentUser.value?.avatar  || '',
})

const avatarPreview = ref(null)
const saving = ref(false)
const saved = ref(false)

const pickAvatar = (e) => {
  const file = e.target.files[0]
  if (!file || file.size > 2 * 1024 * 1024) return alert('Ảnh phải nhỏ hơn 2 MB')
  const reader = new FileReader()
  reader.onload = (ev) => {
    avatarPreview.value = ev.target.result
    form.avatar = ev.target.result
  }
  reader.readAsDataURL(file)
}

const removeAvatar = () => { avatarPreview.value = null; form.avatar = '' }

const save = async () => {
  saving.value = true
  await new Promise(r => setTimeout(r, 500))
  // Patch auth store user
  if (authStore.user) {
    Object.assign(authStore.user, {
      name:    form.name,
      bio:     form.bio,
      website: form.website,
      gender:  form.gender,
      avatar:  form.avatar || authStore.user.avatar,
    })
    authStore.persist?.()
  }
  saving.value = false
  saved.value = true
  setTimeout(() => { saved.value = false }, 3000)
}
</script>

<style scoped>
.avatar-upload-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 30px;
  height: 30px;
  background: var(--primary);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: .8rem;
  cursor: pointer;
  border: 2px solid #fff;
  transition: background .15s;
}
.avatar-upload-btn:hover { background: var(--primary-dark); }

.success-fade-enter-active, .success-fade-leave-active { transition: opacity .3s; }
.success-fade-enter-from, .success-fade-leave-to { opacity: 0; }
</style>
