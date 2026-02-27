<template>
  <div v-if="series" class="series-header mb-4 p-4 rounded-4 position-relative overflow-hidden">
    <div class="series-bg-overlay"></div>
    <div class="position-relative" style="z-index: 2;">
      <div class="d-flex align-items-center gap-2 mb-2" style="color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em;">
        <i class="bi bi-collection-play-fill fs-5"></i>
        <span>Series Bài Viết</span>
      </div>
      
      <h3 class="fw-extrabold mb-2" style="color: var(--text-primary)">{{ series.title }}</h3>
      <p v-if="series.description" class="text-sm mb-3" style="color: var(--text-secondary)">{{ series.description }}</p>
      
      <div class="d-flex align-items-center justify-content-between mt-4 pt-3" style="border-top: 1px solid var(--border)">
        <RouterLink v-if="prevPost" :to="`/post/${prevPost.id}`" class="series-nav-btn text-start">
          <div class="text-xs" style="color: var(--text-muted)"><i class="bi bi-arrow-left me-1"></i>Phần trước</div>
          <div class="fw-semibold text-sm line-clamp-1 mt-1">{{ prevPost.title }}</div>
        </RouterLink>
        <div v-else class="text-xs" style="color: var(--text-muted)">Đây là phần đầu tiên</div>

        <div class="text-center px-3" style="border-left: 1px solid var(--border); border-right: 1px solid var(--border);">
          <div class="fw-bold fs-5" style="color: var(--primary)">Phần {{ currentPart }}</div>
          <div class="text-xs" style="color: var(--text-muted)">/ {{ totalParts }} bài</div>
        </div>

        <RouterLink v-if="nextPost" :to="`/post/${nextPost.id}`" class="series-nav-btn text-end">
          <div class="text-xs" style="color: var(--text-muted)">Phần tiếp<i class="bi bi-arrow-right ms-1"></i></div>
          <div class="fw-semibold text-sm line-clamp-1 mt-1">{{ nextPost.title }}</div>
        </RouterLink>
        <div v-else class="text-xs" style="color: var(--text-muted)">Phần mới nhất</div>
      </div>
    </div>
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

const seriesPosts = computed(() => postStore.getPostsBySeries(props.seriesId))

const currentIndex = computed(() => seriesPosts.value.findIndex(p => String(p.id) === String(props.postId)))

const totalParts = computed(() => seriesPosts.value.length)
const currentPart = computed(() => currentIndex.value >= 0 ? currentIndex.value + 1 : 1)

const prevPost = computed(() => currentIndex.value > 0 ? seriesPosts.value[currentIndex.value - 1] : null)
const nextPost = computed(() => currentIndex.value < totalParts.value - 1 ? seriesPosts.value[currentIndex.value + 1] : null)
</script>

<style scoped>
.series-header {
  background: var(--bg-card);
  border: 1px solid var(--border);
  box-shadow: 0 4px 12px rgba(64, 93, 230, 0.05);
}

.series-bg-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(135deg, rgba(64,93,230,0.05) 0%, rgba(131,58,180,0.05) 100%);
  z-index: 1;
}

.series-nav-btn {
  text-decoration: none;
  color: var(--text-primary);
  max-width: 40%;
  transition: opacity 0.2s;
}
.series-nav-btn:hover {
  opacity: 0.7;
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
