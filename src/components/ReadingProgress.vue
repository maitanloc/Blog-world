<template>
  <!-- Fixed progress bar at the very top of viewport -->
  <div v-if="visible" class="reading-progress-wrap" aria-hidden="true">
    <div class="reading-progress-bar" :style="{ width: progress + '%' }"></div>
    <!-- Floating pill showing % + read time -->
    <div v-if="showPill" class="reading-pill">
      <span class="reading-pct">{{ Math.round(progress) }}%</span>
      <span class="reading-sep">·</span>
      <span class="reading-eta">còn {{ etaText }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  readTime: { type: Number, default: 1 }, // in minutes
})

const progress  = ref(0)
const visible   = ref(false)
const showPill  = ref(false)

const etaText = computed(() => {
  const remaining = props.readTime * (1 - progress.value / 100)
  if (remaining <= 0) return 'xong rồi!'
  if (remaining < 1)  return `${Math.round(remaining * 60)} giây`
  return `${Math.ceil(remaining)} phút`
})

const update = () => {
  const scrollY    = window.scrollY || document.documentElement.scrollTop
  const docHeight  = document.documentElement.scrollHeight - document.documentElement.clientHeight
  const pct        = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0
  progress.value   = pct
  visible.value    = scrollY > 80
  showPill.value   = scrollY > 200
}

let ticking = false
const onScroll = () => {
  if (!ticking) {
    requestAnimationFrame(() => { update(); ticking = false })
    ticking = true
  }
}

onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); update() })
onUnmounted(() => { window.removeEventListener('scroll', onScroll) })
</script>

<style scoped>
.reading-progress-wrap {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 3px;
  z-index: 2000;
  pointer-events: none;
}

.reading-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #405de6, #833ab4, #c13584, #fd1d1d);
  border-radius: 0 2px 2px 0;
  transition: width .1s linear;
  box-shadow: 0 0 8px rgba(64,93,230,.5);
}

.reading-pill {
  position: absolute;
  top: 8px;
  right: 16px;
  background: var(--bg-card, #fff);
  border: 1px solid var(--border, #ddd);
  border-radius: 999px;
  padding: 2px 10px;
  font-size: .72rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 2px 10px rgba(0,0,0,.1);
  pointer-events: none;
  animation: pillIn .2s cubic-bezier(.22,1,.36,1);
}
@keyframes pillIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.reading-pct  { color: var(--primary, #405de6); }
.reading-sep  { color: var(--text-muted, #8e8e8e); }
.reading-eta  { color: var(--text-secondary, #737373); }
</style>
