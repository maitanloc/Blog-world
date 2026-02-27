<template>
  <div class="post-card p-4 p-md-5">
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-lock-fill me-2" style="color: var(--primary)"></i>Quyền riêng tư
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Kiểm soát ai có thể xem thông tin và tương tác với bạn.</p>
    </div>

    <!-- Toggles -->
    <div class="d-flex flex-column gap-0">
      <PrivacyToggle
        v-for="item in toggleItems"
        :key="item.key"
        :icon="item.icon"
        :label="item.label"
        :desc="item.desc"
        :modelValue="settings[item.key]"
        @update:modelValue="update(item.key, $event)"
      />
    </div>

    <hr class="my-4" style="border-color: var(--border)">

    <!-- Story default -->
    <div class="mb-4">
      <div class="fw-semibold mb-1 d-flex align-items-center gap-2" style="color: var(--text-primary)">
        <i class="bi bi-camera-video-fill" style="color: var(--primary)"></i>Story mặc định
      </div>
      <p class="text-xs mb-3" style="color: var(--text-muted)">Quyền riêng tư mặc định khi tạo story mới.</p>
      <div class="d-flex gap-2 flex-wrap">
        <button
          v-for="opt in storyOptions"
          :key="opt.value"
          class="btn btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-2"
          :class="settings.storyDefault === opt.value ? 'btn-primary' : 'btn-light'"
          @click="update('storyDefault', opt.value)"
        >
          <i :class="opt.icon"></i>{{ opt.label }}
        </button>
      </div>
    </div>

    <hr class="my-4" style="border-color: var(--border)">

    <!-- Block list -->
    <div>
      <div class="fw-semibold mb-1 d-flex align-items-center gap-2" style="color: var(--text-primary)">
        <i class="bi bi-slash-circle-fill" style="color: var(--danger)"></i>Danh sách chặn
      </div>
      <p class="text-xs mb-3" style="color: var(--text-muted)">Người dùng bị chặn không thể xem trang của bạn.</p>
      <div class="d-flex flex-column gap-2">
        <div v-if="blockedList.length === 0" class="text-sm py-2" style="color: var(--text-muted)">
          <i class="bi bi-check-circle me-2"></i>Chưa chặn ai.
        </div>
        <div v-for="u in blockedList" :key="u.id" class="d-flex align-items-center gap-3 p-2 rounded-3" style="border: 1px solid var(--border)">
          <img :src="u.avatar" class="rounded-circle" style="width:36px;height:36px;object-fit:cover" alt="">
          <span class="flex-grow-1 fw-semibold text-sm" style="color: var(--text-primary)">{{ u.name }}</span>
          <button class="btn btn-light btn-sm rounded-pill px-3 fw-semibold" @click="unblock(u.id)">
            <i class="bi bi-slash-circle me-1"></i>Bỏ chặn
          </button>
        </div>
      </div>
    </div>

    <!-- Save -->
    <div class="mt-4 d-flex align-items-center gap-3">
      <button class="btn btn-primary rounded-pill px-4 fw-bold d-flex align-items-center gap-2" @click="saveAll">
        <i class="bi bi-check-lg"></i>Lưu thay đổi
      </button>
      <Transition name="sfade">
        <span v-if="saved" class="text-sm fw-semibold" style="color: var(--success)">
          <i class="bi bi-check-circle-fill me-1"></i>Đã lưu!
        </span>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useSettingsStore } from '../../stores/settings'

const store = useSettingsStore()
const settings = reactive({ ...store.settings })
const saved = ref(false)

const update = (key, val) => { settings[key] = val }

const toggleItems = [
  { key: 'profileVisibility', icon: 'bi bi-person-lock', label: 'Hồ sơ riêng tư', desc: 'Chỉ bạn bè mới thấy bài viết và thông tin của bạn' },
  { key: 'allowComments',     icon: 'bi bi-chat-dots-fill', label: 'Cho phép bình luận', desc: 'Mọi người có thể bình luận vào bài viết của bạn' },
  { key: 'hideActivity',      icon: 'bi bi-eye-slash-fill', label: 'Ẩn hoạt động', desc: 'Ẩn bài đã like và bình luận trên trang của bạn' },
]

const storyOptions = [
  { value: 'public',   icon: 'bi bi-globe2', label: 'Công khai' },
  { value: 'friends',  icon: 'bi bi-people-fill', label: 'Bạn bè' },
  { value: 'only_me',  icon: 'bi bi-lock-fill', label: 'Chỉ mình tôi' },
]

const blockedList = ref([])
const unblock = (id) => { blockedList.value = blockedList.value.filter(u => u.id !== id) }

const saveAll = () => {
  store.update({ ...settings })
  saved.value = true
  setTimeout(() => { saved.value = false }, 3000)
}
</script>

<script>
// PrivacyToggle inline sub-component
const PrivacyToggle = {
  props: ['icon', 'label', 'desc', 'modelValue'],
  emits: ['update:modelValue'],
  template: `
    <div class="d-flex align-items-center gap-3 py-3 border-bottom" style="border-color: var(--border) !important">
      <i :class="icon" class="fs-5 flex-shrink-0" style="color: var(--primary); width: 22px; text-align: center;"></i>
      <div class="flex-grow-1">
        <div class="fw-semibold text-sm" style="color: var(--text-primary)">{{ label }}</div>
        <div class="text-xs" style="color: var(--text-muted)">{{ desc }}</div>
      </div>
      <div class="form-check form-switch mb-0 ms-2">
        <input class="form-check-input" type="checkbox" role="switch" style="width:2.4em;height:1.2em;cursor:pointer"
          :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)">
      </div>
    </div>
  `
}
export default { components: { PrivacyToggle } }
</script>

<style scoped>
.sfade-enter-active, .sfade-leave-active { transition: opacity .3s; }
.sfade-enter-from, .sfade-leave-to { opacity: 0; }
</style>
