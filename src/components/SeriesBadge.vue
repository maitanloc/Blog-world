<template>
  <div v-if="series" class="d-inline-flex align-items-center gap-1 rounded-pill px-2 py-1 mb-2" style="background: rgba(14, 165, 233, 0.1); color: #0ea5e9; font-size: 0.75rem; font-weight: 600;">
    <i class="bi bi-collection-play-fill"></i>
    <span>{{ series.title }} (Phần {{ partNumber }})</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSeriesStore } from '../stores/series'
import { usePostStore } from '../stores/posts'

const props = defineProps({
  postId: { type: [String, Number], required: true },
  seriesId: { type: String, required: true }
})

const seriesStore = useSeriesStore()
const postStore = usePostStore()

const series = computed(() => seriesStore.getSeriesById(props.seriesId))

const partNumber = computed(() => {
  if (!series.value) return 1
  const postsInSeries = postStore.getPostsBySeries(props.seriesId)
  const idx = postsInSeries.findIndex(p => String(p.id) === String(props.postId))
  return idx >= 0 ? idx + 1 : 1
})
</script>
