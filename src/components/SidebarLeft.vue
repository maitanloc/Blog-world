<template>
  <div class="sidebar-sticky">
    <!-- Trending Topics -->
    <div class="sidebar-card mb-3">
      <h6 class="fw-bold text-sm mb-3" style="color: var(--text-primary)">
        <i class="bi bi-graph-up-arrow me-2" style="color: var(--primary)"></i>Chủ đề nổi bật
      </h6>

      <div class="d-flex flex-column gap-1">
        <button
          v-for="topic in topics"
          :key="topic.tag"
          @click="filterByTopic(topic.tag)"
          class="btn btn-light text-start d-flex align-items-center gap-2 py-2 px-2 border-0 rounded-3 w-100"
          :class="{ 'bg-primary bg-opacity-10 text-primary': activeFilter === topic.tag }"
        >
          <div
            class="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
            style="width: 34px; height: 34px;"
            :style="{ background: topic.bg }"
          >
            <i class="bi text-sm" :class="topic.icon" :style="{ color: topic.iconColor }"></i>
          </div>
          <div class="overflow-hidden">
            <div class="fw-semibold text-sm text-truncate" style="color: var(--text-primary)">{{ topic.name }}</div>
            <div class="text-xs" style="color: var(--text-muted)">{{ topic.posts }} bài</div>
          </div>
        </button>
      </div>

      <button
        v-if="activeFilter"
        @click="clearFilter"
        class="btn btn-link btn-sm text-decoration-none p-0 mt-2 text-xs fw-semibold"
      >
        Xóa bộ lọc
      </button>
    </div>

    <!-- Popular Tags -->
    <div class="sidebar-card">
      <h6 class="fw-bold text-sm mb-3" style="color: var(--text-primary)">Tags phổ biến</h6>
      <div class="d-flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat.tag"
          @click="filterByTopic(cat.tag)"
          class="tag-badge border-0 cursor-pointer"
          :class="{ 'bg-primary text-white': activeFilter === cat.tag }"
          style="cursor: pointer;"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { usePostStore } from '../stores/posts'

const postStore = usePostStore()
const activeFilter = ref(null)

const topics = [
  { name: 'Công nghệ',   tag: 'technology', posts: '12.5k', icon: 'bi-cpu',       bg: 'rgba(64,93,230,0.1)',  iconColor: '#405DE6' },
  { name: 'Lối sống',    tag: 'lifestyle',  posts: '8.2k',  icon: 'bi-heart',     bg: 'rgba(225,48,108,0.1)', iconColor: '#E1306C' },
  { name: 'Du lịch',     tag: 'travel',     posts: '15k',   icon: 'bi-globe',     bg: 'rgba(6,182,212,0.1)',  iconColor: '#06B6D4' },
  { name: 'Ẩm thực',     tag: 'food',       posts: '6.1k',  icon: 'bi-egg-fried', bg: 'rgba(245,158,11,0.1)', iconColor: '#F59E0B' },
]

const categories = [
  { label: 'General',    tag: 'general'    },
  { label: 'Tech',       tag: 'technology' },
  { label: 'Lifestyle',  tag: 'lifestyle'  },
  { label: 'Travel',     tag: 'travel'     },
  { label: 'Food',       tag: 'food'       },
  { label: 'Art',        tag: 'art'        },
]

const filterByTopic = (tag) => {
  if (activeFilter.value === tag) {
    clearFilter()
    return
  }
  activeFilter.value = tag
  postStore.setFilter(tag)
}

const clearFilter = () => {
  activeFilter.value = null
  postStore.setFilter(null)
}
</script>
