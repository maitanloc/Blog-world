<template>
  <!-- Splash Screen -->
  <Transition name="splash">
    <div v-if="showSplash" class="splash-screen" aria-hidden="true">
      <div class="splash-content">
        <!-- Animated gradient ring -->
        <div class="splash-ring">
          <div class="splash-ring-inner">
            <i class="bi bi-camera2 splash-icon"></i>
          </div>
        </div>
        <!-- Brand name -->
        <div class="splash-brand">
          <span class="splash-blog">Blog</span><span class="splash-world">World</span>
        </div>
        <p class="splash-tagline">Chia sẻ câu chuyện của bạn</p>
        <!-- Loading dots -->
        <div class="splash-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Main App -->
  <RouterView v-slot="{ Component, route }">
    <Transition :name="transitionName" mode="out-in">
      <component :is="Component" :key="route.fullPath" />
    </Transition>
  </RouterView>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const showSplash     = ref(true)
const transitionName = ref('page-fade')
const route          = useRoute()

// Hide splash after animation
onMounted(() => {
  setTimeout(() => { showSplash.value = false }, 2000)
})

// Pick transition based on navigation direction
const historyLen = ref(history.length)
watch(route, (to, from) => {
  const depth = (path) => path.split('/').filter(Boolean).length
  const toDepth   = depth(to.path)
  const fromDepth = depth(from.path)
  if (toDepth > fromDepth) {
    transitionName.value = 'page-slide-left'
  } else if (toDepth < fromDepth) {
    transitionName.value = 'page-slide-right'
  } else {
    transitionName.value = 'page-fade'
  }
})
</script>

<style>
/* ═══════════════════════════════════════════════
   SPLASH SCREEN
═══════════════════════════════════════════════ */
.splash-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  flex-direction: column;
}

.splash-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  animation: splashIn .55s cubic-bezier(.22,1,.36,1) both;
}

@keyframes splashIn {
  from { opacity: 0; transform: translateY(24px) scale(.92); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}

/* Gradient ring */
.splash-ring {
  width: 96px; height: 96px;
  border-radius: 50%;
  padding: 3px;
  background: linear-gradient(135deg, #405de6, #5851db, #833ab4, #c13584, #e1306c, #fd1d1d);
  animation: spin 1.8s linear infinite;
  margin-bottom: 20px;
}
.splash-ring-inner {
  width: 100%; height: 100%;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.splash-icon {
  font-size: 2.4rem;
  background: linear-gradient(135deg, #405de6, #c13584, #fd1d1d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

/* Brand text */
.splash-brand {
  font-size: 2rem;
  font-weight: 900;
  letter-spacing: -.03em;
  line-height: 1;
  margin-bottom: 8px;
}
.splash-blog {
  background: linear-gradient(135deg, #405de6, #833ab4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: fadeUp .5s .2s cubic-bezier(.22,1,.36,1) both;
}
.splash-world {
  background: linear-gradient(135deg, #c13584, #fd1d1d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: fadeUp .5s .35s cubic-bezier(.22,1,.36,1) both;
}

.splash-tagline {
  font-size: .9rem;
  color: #8e8e8e;
  margin: 0 0 20px;
  animation: fadeUp .5s .5s cubic-bezier(.22,1,.36,1) both;
}

/* Loading dots */
.splash-dots {
  display: flex; gap: 6px;
  animation: fadeUp .4s .65s both;
}
.splash-dots span {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: linear-gradient(135deg, #405de6, #c13584);
  animation: dotPulse 1.2s ease-in-out infinite;
}
.splash-dots span:nth-child(2) { animation-delay: .2s; }
.splash-dots span:nth-child(3) { animation-delay: .4s; }

@keyframes dotPulse {
  0%, 80%, 100% { opacity: .25; transform: scale(.75); }
  40%           { opacity: 1;   transform: scale(1); }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Splash exit */
.splash-leave-active {
  transition: opacity .5s ease, transform .5s cubic-bezier(.4,0,.2,1);
}
.splash-leave-to {
  opacity: 0;
  transform: scale(1.06);
}

/* ═══════════════════════════════════════════════
   PAGE TRANSITIONS
═══════════════════════════════════════════════ */

/* Fade (same-depth routes) */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity .22s ease, transform .22s ease;
}
.page-fade-enter-from { opacity: 0; transform: translateY(8px); }
.page-fade-leave-to   { opacity: 0; transform: translateY(-4px); }

/* Slide left (going deeper) */
.page-slide-left-enter-active,
.page-slide-left-leave-active {
  transition: opacity .25s ease, transform .25s cubic-bezier(.4,0,.2,1);
}
.page-slide-left-enter-from { opacity: 0; transform: translateX(28px); }
.page-slide-left-leave-to   { opacity: 0; transform: translateX(-20px); }

/* Slide right (going back) */
.page-slide-right-enter-active,
.page-slide-right-leave-active {
  transition: opacity .25s ease, transform .25s cubic-bezier(.4,0,.2,1);
}
.page-slide-right-enter-from { opacity: 0; transform: translateX(-28px); }
.page-slide-right-leave-to   { opacity: 0; transform: translateX(20px); }
</style>
