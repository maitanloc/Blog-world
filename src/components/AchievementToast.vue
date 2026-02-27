<template>
  <Transition name="slide-up">
    <div v-if="badge" class="achievement-toast shadow-lg">
      <div class="achievement-icon">{{ badge.icon }}</div>
      <div class="achievement-info">
        <div class="achievement-title">Huy hiệu mới!</div>
        <div class="achievement-name" :style="{ color: badge.color || 'var(--primary)' }">
          {{ badge.label }}
        </div>
        <div class="achievement-desc">{{ badge.desc }}</div>
      </div>
      <button class="close-btn" @click="closeToast"><i class="bi bi-x"></i></button>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useAchievementStore } from '../stores/achievements'

const achievementStore = useAchievementStore()
const badge = ref(null)
let timeoutId = null

watch(() => achievementStore.pendingToast, (newBadge) => {
  if (newBadge) {
    badge.value = newBadge
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      closeToast()
    }, 5000)
    
    // Play sound or fireworks here if desired
  }
})

const closeToast = () => {
  badge.value = null
  achievementStore.clearToast()
  if (timeoutId) clearTimeout(timeoutId)
}
</script>

<style scoped>
.achievement-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-card);
  border: 2px solid var(--border);
  border-radius: 100px;
  padding: 12px 24px 12px 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  z-index: 10000;
  min-width: 320px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.achievement-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(64,93,230,.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  animation: pop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.achievement-info {
  flex: 1;
}

.achievement-title {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  margin-bottom: 2px;
}

.achievement-name {
  font-size: 1.1rem;
  font-weight: 800;
  line-height: 1.2;
}

.achievement-desc {
  font-size: 0.8rem;
  color: var(--text-secondary);
  line-height: 1.3;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  transition: background 0.15s;
}
.close-btn:hover {
  background: var(--border);
}

/* Animations */
.slide-up-enter-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.slide-up-leave-active {
  transition: all 0.3s ease-in;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translate(-50%, 30px) scale(0.9);
}

@keyframes pop {
  0% { transform: scale(0); }
  100% { transform: scale(1); }
}

@media (max-width: 576px) {
  .achievement-toast {
    bottom: 16px;
    width: 92%;
    min-width: 0;
  }
}
</style>
