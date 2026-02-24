import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  // Persist preference: check localStorage first, then system preference
  const savedTheme = localStorage.getItem('blog_world_theme')
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = ref(savedTheme ? savedTheme === 'dark' : systemDark)

  // Apply theme to <html> data attribute for CSS to react
  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('blog_world_theme', dark ? 'dark' : 'light')
  }

  // Apply immediately on store init
  applyTheme(isDark.value)

  // Watch for changes
  watch(isDark, (val) => applyTheme(val))

  const toggle = () => { isDark.value = !isDark.value }

  return { isDark, toggle }
})
