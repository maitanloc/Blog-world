import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const SETTINGS_KEY = 'blog_world_settings'

const defaultSettings = {
  // Appearance
  accentColor: '#405de6',
  fontSize: 'md',       // sm | md | lg
  lineSpacing: 'comfortable', // compact | comfortable
  readingFont: 'sans',  // sans | serif | mono
  profileTheme: 'default', // Profile background gradient

  // Notifications
  notifLike:    true,
  notifComment: true,
  notifMention: true,
  notifStory:   true,
  notifEmail:   false,

  // Privacy
  profileVisibility: 'public',   // public | private
  allowComments:     true,
  storyDefault:      'public',   // public | friends | only_me
  hideActivity:      false,
}

export const useSettingsStore = defineStore('settings', () => {
  // Load from localStorage
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {} } catch { return {} }
  })()

  const settings = ref({ ...defaultSettings, ...saved })

  // Persist on change
  watch(settings, (v) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(v))
  }, { deep: true })

  const update = (patch) => {
    Object.assign(settings.value, patch)
  }

  const reset = () => {
    settings.value = { ...defaultSettings }
  }

  return { settings, update, reset }
})
