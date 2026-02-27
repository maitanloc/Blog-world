<template>
  <!-- Splash Screen: only shown on first page load this session (v-show keeps RouterView in DOM) -->
  <Transition name="splash">
    <div v-show="showSplash" class="splash-screen" aria-hidden="true">
      <div class="splash-content">
        <div class="splash-ring">
          <div class="splash-ring-inner">
            <i class="bi bi-camera2 splash-icon"></i>
          </div>
        </div>
        <div class="splash-brand">
          <span class="splash-blog">Blog</span><span class="splash-world">World</span>
        </div>
        <p class="splash-tagline">Chia sẻ câu chuyện của bạn</p>
        <div class="splash-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Main App (always in DOM so it renders during splash — no white flash) -->
  <RouterView v-slot="{ Component, route: r }">
    <Transition :name="transitionName" :mode="transitionMode">
      <component :is="Component" :key="r.meta.authGroup ? r.name : r.fullPath" />
    </Transition>
  </RouterView>

  <!-- Global AI Assistant -->
  <GeminiAssistant v-if="!showSplash" />

  <!-- Global Achievement Toast -->
  <AchievementToast />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import GeminiAssistant from './components/GeminiAssistant.vue'
import AchievementToast from './components/AchievementToast.vue'

// ── Splash: only on FIRST load this browser session ──────────────────
const SPLASH_KEY    = 'bw_splash_shown'
const alreadySeen   = sessionStorage.getItem(SPLASH_KEY)
const showSplash    = ref(!alreadySeen)  // false if refreshed mid-session

if (!alreadySeen) {
  // Mark so any subsequent navigations/reloads this session skip the splash
  sessionStorage.setItem(SPLASH_KEY, '1')
}

onMounted(() => {
  if (showSplash.value) {
    setTimeout(() => { showSplash.value = false }, 1800)
  }
})

// ── Page transitions ──────────────────────────────────────────────────
const transitionName = ref('page-fade')
const transitionMode = ref('out-in')
const route          = useRoute()

watch(route, (to, from) => {
  const sameAuthGroup = to.meta.authGroup && from.meta.authGroup

  if (sameAuthGroup) {
    // Login ↔ Register: concurrent slide (no gap = no white flash)
    const authOrder = { login: 0, 'forgot-password': 1, register: 2 }
    const toIdx   = authOrder[to.name]   ?? 0
    const fromIdx = authOrder[from.name] ?? 0
    transitionName.value = toIdx >= fromIdx ? 'auth-slide-left' : 'auth-slide-right'
    transitionMode.value = ''  // concurrent — both animate simultaneously
  } else {
    transitionMode.value = 'out-in'
    transitionName.value = 'page-fade'  // always fade for non-auth; safe & no white gap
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
  background: var(--bg-card, #fff);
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
  background: var(--bg-card, #fff);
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
  transition: opacity .45s ease;
  pointer-events: none;
}
.splash-leave-to { opacity: 0; }

/* ═══════════════════════════════════════════════
   PAGE TRANSITIONS — pure opacity only
   (transforms during out-in cause white-paint gaps)
═══════════════════════════════════════════════ */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity .18s ease;
}
.page-fade-enter-from,
.page-fade-leave-to { opacity: 0; }
</style>
