<template>
  <Teleport to="body">
    <Transition name="welcome">
      <div v-if="visible" class="welcome-overlay">
        <div class="welcome-content">

          <!-- Animated ring + check -->
          <div class="welcome-ring-wrap">
            <!-- Spinning gradient arc -->
            <svg class="welcome-arc" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="44" stroke="url(#wGrad)" stroke-width="5"
                stroke-linecap="round" stroke-dasharray="220" :stroke-dashoffset="arcOffset"
                style="transition: stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1);"
              />
              <defs>
                <linearGradient id="wGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%"   stop-color="#405de6"/>
                  <stop offset="50%"  stop-color="#c13584"/>
                  <stop offset="100%" stop-color="#fd1d1d"/>
                </linearGradient>
              </defs>
            </svg>
            <!-- Center icon -->
            <div class="welcome-icon-wrap">
              <Transition name="icon-flip" mode="out-in">
                <i v-if="!done" key="spin" class="bi bi-camera2 welcome-icon-inner spinning"></i>
                <i v-else key="check" class="bi bi-check-lg welcome-icon-inner check"></i>
              </Transition>
            </div>
          </div>

          <!-- Text -->
          <div class="welcome-text">
            <Transition name="text-swap" mode="out-in">
              <div v-if="!done" key="loading" class="welcome-loading-text">
                <div class="welcome-bar-wrap">
                  <div class="welcome-bar" :style="{ width: progress + '%' }"></div>
                </div>
                <p class="text-xs mt-2 mb-0" style="color: #8e8e8e">{{ statusText }}</p>
              </div>
              <div v-else key="hello" class="text-center">
                <h2 class="welcome-hello">
                  {{ isNew ? '🎉 Chào mừng,' : '👋 Xin chào,' }}
                </h2>
                <p class="welcome-name">{{ userName }}</p>
                <p class="welcome-sub">{{ isNew ? 'Tài khoản đã được tạo thành công!' : 'Rất vui được gặp lại bạn!' }}</p>
              </div>
            </Transition>
          </div>

          <!-- Brand -->
          <div class="welcome-brand">
            <span style="background: linear-gradient(135deg,#405de6,#833ab4); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;">Blog</span><span style="background: linear-gradient(135deg,#c13584,#fd1d1d); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;">World</span>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  visible:  { type: Boolean, default: false },
  userName: { type: String,  default: '' },
  isNew:    { type: Boolean, default: false }, // true = register, false = login
  onBefore: { type: Function, default: null }, // called BEFORE overlay hides (to pre-navigate)
})
const emit = defineEmits(['done'])

const done       = ref(false)
const progress   = ref(0)
const arcOffset  = ref(276) // full hidden (circumference = 2π*44 ≈ 276)

const loadingTexts = [
  'Đang xác thực...',
  'Tải dữ liệu của bạn...',
  'Chuẩn bị mọi thứ...',
  'Gần xong rồi...',
]
const textIdx  = ref(0)
const statusText = computed(() => loadingTexts[textIdx.value] || loadingTexts[0])

watch(() => props.visible, (v) => {
  if (!v) return
  done.value    = false
  progress.value = 0
  arcOffset.value = 276
  textIdx.value  = 0

  // Animate progress bar + arc
  const step = () => {
    if (progress.value < 80) {
      progress.value += 2
      arcOffset.value = 276 - (276 * progress.value / 100)
      textIdx.value   = Math.min(3, Math.floor(progress.value / 25))
      setTimeout(step, 28)
    }
  }
  setTimeout(step, 80)

  // At 1.3s: show "done" state, fill arc to 100%
  setTimeout(() => {
    progress.value  = 100
    arcOffset.value = 0
    done.value      = true
  }, 1400)

  // At 2.3s: pre-navigate (home loads BEHIND overlay so no flash)
  setTimeout(() => {
    if (props.onBefore) props.onBefore()
  }, 2300)

  // At 2.6s: emit done → parent can clean up showWelcome
  setTimeout(() => {
    emit('done')
  }, 2700)
}, { immediate: false })
</script>

<style scoped>
.welcome-overlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(255, 255, 255, .97);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  animation: wIn .4s cubic-bezier(.22,1,.36,1) both;
}
@keyframes wIn {
  from { opacity: 0; transform: scale(.88) translateY(16px); }
  to   { opacity: 1; transform: scale(1)   translateY(0); }
}

/* ── ring ── */
.welcome-ring-wrap {
  position: relative;
  width: 120px; height: 120px;
}
.welcome-arc {
  position: absolute;
  inset: 0;
  width: 100%; height: 100%;
  animation: arcRotate 1.6s linear infinite;
  transform-origin: center;
}
@keyframes arcRotate {
  to { transform: rotate(360deg); }
}

.welcome-icon-wrap {
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(64,93,230,.12);
}
.welcome-icon-inner {
  font-size: 2.2rem;
}
.welcome-icon-inner.spinning {
  background: linear-gradient(135deg,#405de6,#c13584);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.welcome-icon-inner.check {
  background: linear-gradient(135deg,#6fcf97, #27ae60);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* ── progress bar ── */
.welcome-bar-wrap {
  width: 160px; height: 4px;
  background: #efefef;
  border-radius: 99px;
  overflow: hidden;
  margin: 0 auto;
}
.welcome-bar {
  height: 100%;
  background: linear-gradient(90deg, #405de6, #c13584, #fd1d1d);
  border-radius: 99px;
  transition: width .3s ease;
}

/* ── hello text ── */
.welcome-hello {
  font-size: 1.5rem;
  font-weight: 900;
  color: #262626;
  margin-bottom: 4px;
  animation: popIn .4s cubic-bezier(.22,1,.36,1) both;
}
.welcome-name {
  font-size: 1.15rem;
  font-weight: 700;
  background: linear-gradient(135deg, #405de6, #c13584);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 4px;
  animation: popIn .4s .05s cubic-bezier(.22,1,.36,1) both;
}
.welcome-sub {
  font-size: .85rem;
  color: #8e8e8e;
  margin: 0;
  animation: popIn .4s .1s cubic-bezier(.22,1,.36,1) both;
}
@keyframes popIn {
  from { opacity: 0; transform: translateY(8px) scale(.95); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}

/* ── brand ── */
.welcome-brand {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -.02em;
  opacity: .5;
}

/* ── transitions ── */
.welcome-enter-active { transition: opacity .3s ease, transform .3s cubic-bezier(.22,1,.36,1); }
.welcome-leave-active { transition: opacity .4s ease, transform .4s cubic-bezier(.4,0,.2,1); }
.welcome-enter-from   { opacity: 0; transform: scale(.95); }
.welcome-leave-to     { opacity: 0; transform: scale(1.05); }

.icon-flip-enter-active, .icon-flip-leave-active { transition: opacity .25s, transform .25s; }
.icon-flip-enter-from { opacity: 0; transform: scale(.5) rotate(-90deg); }
.icon-flip-leave-to   { opacity: 0; transform: scale(.5) rotate(90deg); }

.text-swap-enter-active, .text-swap-leave-active { transition: opacity .2s, transform .2s; }
.text-swap-enter-from { opacity: 0; transform: translateY(6px); }
.text-swap-leave-to   { opacity: 0; transform: translateY(-6px); }
</style>
