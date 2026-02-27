<template>
  <div class="post-card p-4 p-md-5">
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-bell-fill me-2" style="color: var(--primary)"></i>Thông báo
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Chọn loại thông báo bạn muốn nhận.</p>
    </div>

    <!-- In-app -->
    <div class="settings-group-label mb-3">
      <i class="bi bi-app me-2"></i>Thông báo trong ứng dụng
    </div>

    <div class="d-flex flex-column gap-0 mb-4">
      <NotifRow
        v-for="item in inAppItems"
        :key="item.key"
        :icon="item.icon"
        :label="item.label"
        :desc="item.desc"
        :modelValue="settings[item.key]"
        @update:modelValue="settings[item.key] = $event"
      />
    </div>

    <hr style="border-color: var(--border)">

    <!-- Email -->
    <div class="settings-group-label mb-3 mt-4">
      <i class="bi bi-envelope-fill me-2"></i>Thông báo qua Email
    </div>
    <div class="d-flex flex-column gap-0 mb-4">
      <NotifRow
        icon="bi bi-newspaper"
        label="Email tổng hợp hàng tuần"
        desc="Nhận bản tóm tắt các bài viết nổi bật mỗi tuần"
        :modelValue="settings.notifEmail"
        @update:modelValue="settings.notifEmail = $event"
      />
    </div>

    <!-- Save -->
    <div class="d-flex align-items-center gap-3">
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

const settingsStore = useSettingsStore()
const settings = reactive({ ...settingsStore.settings })
const saved = ref(false)

const inAppItems = [
  { key: 'notifLike',    icon: 'bi bi-heart-fill',     label: 'Lượt thích',    desc: 'Khi ai đó like bài viết của bạn' },
  { key: 'notifComment', icon: 'bi bi-chat-fill',       label: 'Bình luận',     desc: 'Khi có bình luận mới trên bài của bạn' },
  { key: 'notifMention', icon: 'bi bi-at',              label: 'Đề cập',        desc: 'Khi ai đó nhắc đến bạn trong bài viết' },
  { key: 'notifStory',   icon: 'bi bi-camera2',         label: 'Story',         desc: 'Nhắc nhở khi story sắp hết hạn' },
]

const saveAll = () => {
  settingsStore.update({ ...settings })
  saved.value = true
  setTimeout(() => { saved.value = false }, 3000)
}
</script>

<script>
const NotifRow = {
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
export default { components: { NotifRow } }
</script>

<style scoped>
.settings-group-label {
  font-weight: 700;
  font-size: .875rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
}
.sfade-enter-active, .sfade-leave-active { transition: opacity .3s; }
.sfade-enter-from, .sfade-leave-to { opacity: 0; }
</style>
