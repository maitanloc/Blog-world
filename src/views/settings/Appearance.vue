<template>
  <div class="post-card p-4 p-md-5">
    <div class="mb-4 pb-3 border-bottom" style="border-color: var(--border) !important;">
      <h5 class="fw-extrabold mb-1" style="color: var(--text-primary)">
        <i class="bi bi-palette-fill me-2" style="color: var(--primary)"></i>Giao diện
      </h5>
      <p class="text-sm mb-0" style="color: var(--text-muted)">Tùy chỉnh cách Blog World hiển thị với bạn.</p>
    </div>

    <!-- Theme -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-moon-stars-fill me-2"></i>Chủ đề</div>
      <div class="d-flex gap-3 flex-wrap">
        <button
          v-for="t in themes"
          :key="t.value"
          class="theme-card d-flex flex-column align-items-center gap-2 p-3 rounded-3"
          :class="{ active: currentTheme === t.value }"
          @click="setTheme(t.value)"
        >
          <div class="theme-preview" :style="t.preview"></div>
          <span class="text-xs fw-semibold">{{ t.label }}</span>
          <i v-if="currentTheme === t.value" class="bi bi-check-circle-fill" style="color: var(--primary); font-size: .85rem;"></i>
        </button>
      </div>
    </div>

    <!-- Profile Theme -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-window-sidebar me-2"></i>Theme Trang Cá Nhân</div>
      <div class="d-flex gap-3 flex-wrap">
        <button
          v-for="pt in profileThemes"
          :key="pt.value"
          class="theme-card d-flex flex-column align-items-center gap-2 p-3 rounded-3"
          :class="{ active: settings.profileTheme === pt.value }"
          @click="settings.profileTheme = pt.value"
        >
          <div class="theme-preview" :style="{ background: pt.gradient || 'var(--bg-card)', border: pt.gradient ? 'none' : '1px solid var(--border)' }"></div>
          <span class="text-xs fw-semibold">{{ pt.label }}</span>
          <i v-if="settings.profileTheme === pt.value" class="bi bi-check-circle-fill" style="color: var(--primary); font-size: .85rem;"></i>
        </button>
      </div>
    </div>

    <hr style="border-color: var(--border)">

    <!-- Accent Color -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-droplet-fill me-2"></i>Màu nhấn</div>
      <div class="d-flex gap-2 flex-wrap">
        <button
          v-for="c in accentColors"
          :key="c.value"
          class="color-swatch"
          :style="{ background: c.value, outline: settings.accentColor === c.value ? `3px solid ${c.value}` : 'none', outlineOffset: '3px' }"
          :title="c.label"
          @click="settings.accentColor = c.value"
        ></button>
      </div>
    </div>

    <hr style="border-color: var(--border)">

    <!-- Font Size -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-type me-2"></i>Cỡ chữ bài viết</div>
      <div class="d-flex gap-2">
        <button
          v-for="f in fontSizes"
          :key="f.value"
          class="btn btn-sm rounded-pill px-3 fw-semibold"
          :class="settings.fontSize === f.value ? 'btn-primary' : 'btn-light'"
          @click="settings.fontSize = f.value"
        >{{ f.label }}</button>
      </div>
    </div>

    <!-- Line Spacing -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-text-paragraph me-2"></i>Khoảng cách dòng</div>
      <div class="d-flex gap-2">
        <button
          v-for="s in spacings"
          :key="s.value"
          class="btn btn-sm rounded-pill px-3 fw-semibold"
          :class="settings.lineSpacing === s.value ? 'btn-primary' : 'btn-light'"
          @click="settings.lineSpacing = s.value"
        >{{ s.label }}</button>
      </div>
    </div>

    <!-- Reading Font -->
    <div class="settings-group mb-4">
      <div class="settings-group-label"><i class="bi bi-fonts me-2"></i>Font bài viết</div>
      <div class="d-flex gap-2 flex-wrap">
        <button
          v-for="f in fonts"
          :key="f.value"
          class="btn btn-sm rounded-pill px-3 fw-semibold"
          :class="settings.readingFont === f.value ? 'btn-primary' : 'btn-light'"
          :style="{ fontFamily: f.family }"
          @click="settings.readingFont = f.value"
        >{{ f.label }}</button>
      </div>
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
import { ref, reactive, computed } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { useThemeStore } from '../../stores/theme'

const settingsStore = useSettingsStore()
const themeStore    = useThemeStore()
const settings      = reactive({ ...settingsStore.settings })
const saved         = ref(false)

const currentTheme  = computed(() => themeStore.theme)

const themes = [
  { value: 'light',  label: 'Sáng',   preview: { background: '#fafafa', border: '1px solid #dbdbdb', width: '60px', height: '40px', borderRadius: '8px' } },
  { value: 'dark',   label: 'Tối',    preview: { background: '#0f0f13', border: '1px solid #2e2e3e', width: '60px', height: '40px', borderRadius: '8px' } },
  { value: 'system', label: 'Hệ thống', preview: { background: 'linear-gradient(135deg,#fafafa 50%,#0f0f13 50%)', border: '1px solid #dbdbdb', width: '60px', height: '40px', borderRadius: '8px' } },
]

const setTheme = (val) => {
  if (val === 'system') {
    const prefer = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    themeStore.setTheme(prefer)
  } else {
    themeStore.setTheme(val)
  }
}

const accentColors = [
  { value: '#405de6', label: 'Tím Blue (mặc định)' },
  { value: '#e1306c', label: 'Hồng Instagram' },
  { value: '#1877f2', label: 'Xanh Facebook' },
  { value: '#10b981', label: 'Xanh lá' },
  { value: '#f59e0b', label: 'Vàng cam' },
  { value: '#ef4444', label: 'Đỏ' },
  { value: '#8b5cf6', label: 'Tím' },
  { value: '#0ea5e9', label: 'Xanh dương' },
]

const profileThemes = [
  { value: 'default', label: 'Cơ bản', gradient: '' },
  { value: 'ocean', label: 'Đại dương', gradient: 'linear-gradient(135deg, #0ea5e9, #3b82f6)' },
  { value: 'sunset', label: 'Hoàng hôn', gradient: 'linear-gradient(135deg, #f59e0b, #e11d48)' },
  { value: 'aurora', label: 'Cực quang', gradient: 'linear-gradient(135deg, #10b981, #0ea5e9)' },
  { value: 'midnight', label: 'Đêm đen', gradient: 'linear-gradient(135deg, #8b5cf6, #312e81)' },
]

const fontSizes = [
  { value: 'sm', label: 'Nhỏ' },
  { value: 'md', label: 'Vừa' },
  { value: 'lg', label: 'Lớn' },
]

const spacings = [
  { value: 'compact',     label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
]

const fonts = [
  { value: 'sans',  label: 'Sans-serif', family: 'Inter, sans-serif' },
  { value: 'serif', label: 'Serif',      family: 'Georgia, serif' },
  { value: 'mono',  label: 'Mono',       family: 'monospace' },
]

const saveAll = () => {
  settingsStore.update({ ...settings })
  saved.value = true
  setTimeout(() => { saved.value = false }, 3000)
}
</script>

<style scoped>
.settings-group-label {
  font-weight: 700;
  font-size: .875rem;
  color: var(--text-secondary);
  margin-bottom: .75rem;
  display: flex;
  align-items: center;
}
.theme-card {
  background: var(--bg);
  border: 2px solid var(--border);
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
  min-width: 90px;
  color: var(--text-secondary);
}
.theme-card:hover { border-color: var(--primary); }
.theme-card.active { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(64,93,230,.15); color: var(--primary); }

.color-swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: transform .15s;
}
.color-swatch:hover { transform: scale(1.15); }

.sfade-enter-active, .sfade-leave-active { transition: opacity .3s; }
.sfade-enter-from, .sfade-leave-to { opacity: 0; }
</style>
