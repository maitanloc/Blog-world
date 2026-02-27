<template>
  <div v-if="embedUrl" class="spotify-embed-container mt-3 mb-4">
    <iframe
      style="border-radius:12px"
      :src="embedUrl"
      width="100%"
      height="152"
      frameBorder="0"
      allowfullscreen=""
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    ></iframe>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  url: {
    type: String,
    required: true
  }
})

// Convert standard Spotify URL to embed URL
// Ex: https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT
// ->  https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator
const embedUrl = computed(() => {
  if (!props.url) return null
  try {
    const rawUrl = new URL(props.url)
    if (rawUrl.hostname !== 'open.spotify.com') return null
    
    // /track/xxx or /playlist/xxx or /album/xxx
    const pathParts = rawUrl.pathname.split('/').filter(Boolean)
    if (pathParts.length < 2) return null
    
    const type = pathParts[0]
    const id = pathParts[1]
    
    return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`
  } catch (err) {
    return null
  }
})
</script>

<style scoped>
.spotify-embed-container {
  width: 100%;
  max-width: 100%;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  border-radius: 12px;
  overflow: hidden;
}
</style>
