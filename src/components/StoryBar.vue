<template>
  <!-- Story Bar: horizontal scrollable row -->
  <div class="story-bar-wrap">
    <div class="story-bar" ref="scrollRef">

      <!-- Add Story Button (only for logged-in users) -->
      <div v-if="authStore.isAuthenticated" class="story-item" @click="openCreator">
        <div class="story-avatar-wrap add-story-ring">
          <img
            :src="authStore.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authStore.user?.name||'U')}&background=405DE6&color=fff`"
            class="story-avatar"
            alt="Your avatar"
          >
          <div class="add-story-icon"><i class="bi bi-plus-lg"></i></div>
        </div>
        <span class="story-name">Tạo Story</span>
      </div>

      <!-- Story Groups -->
      <div
        v-for="group in storyStore.storiesGroupedByAuthor"
        :key="group.authorId"
        class="story-item"
        @click="openViewer(group)"
      >
        <div
          class="story-avatar-wrap"
          :class="hasSeenAll(group) ? 'story-ring-seen' : 'story-ring-unseen'"
        >
          <img :src="group.authorAvatar" class="story-avatar" :alt="group.authorName">
          <!-- My story badge -->
          <span v-if="isMyGroup(group)" class="my-story-dot">
            <i class="bi bi-pencil-fill"></i>
          </span>
        </div>
        <span class="story-name">{{ isMyGroup(group) ? 'Story của bạn' : (group.authorName || 'User').split(' ').slice(-1)[0] }}</span>
      </div>

    </div>
  </div>

  <!-- Story Creator Modal -->
  <StoryCreator
    v-if="showCreator"
    @close="showCreator = false"
    @published="showCreator = false"
  />

  <!-- Story Viewer Modal -->
  <StoryViewer
    v-if="viewerGroup"
    :group="viewerGroup"
    :all-groups="storyStore.storiesGroupedByAuthor"
    @close="viewerGroup = null"
    @change-group="viewerGroup = $event"
  />
</template>

<script setup>
import { ref } from 'vue'
import { useStoryStore } from '../stores/stories'
import { useAuthStore } from '../stores/auth'
import StoryCreator from './StoryCreator.vue'
import StoryViewer from './StoryViewer.vue'

const storyStore = useStoryStore()
const authStore = useAuthStore()

const showCreator = ref(false)
const viewerGroup = ref(null)
const scrollRef = ref(null)

const openCreator = () => { showCreator.value = true }
const openViewer = (group) => { viewerGroup.value = group }

const isMyGroup = (group) => authStore.user && String(group.authorId) === String(authStore.user.id)
const hasSeenAll = (group) => storyStore.hasSeenAllStories(group.authorId)
</script>

<style scoped>
.story-bar-wrap {
  margin-bottom: 16px;
}

.story-bar {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 8px 0 12px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.story-bar::-webkit-scrollbar { display: none; }

/* Each story item */
.story-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  flex-shrink: 0;
  user-select: none;
}
.story-item:hover .story-avatar { transform: scale(1.06); }

/* Avatar wrapper */
.story-avatar-wrap {
  position: relative;
  padding: 2.5px;
  border-radius: 50%;
  transition: transform .2s;
}
.story-avatar-wrap:active { transform: scale(.95); }

/* Unseen ring: animated gradient */
.story-ring-unseen {
  background: linear-gradient(135deg, #405de6, #5851db, #833ab4, #c13584, #e1306c, #fd1d1d);
  animation: ringRotate 3s linear infinite;
}
@keyframes ringRotate {
  to { filter: hue-rotate(360deg); }
}

/* Seen ring: muted grey */
.story-ring-seen {
  background: #ccc;
}

/* Add-story ring: dashed border style */
.add-story-ring {
  background: linear-gradient(135deg, #405de6, #833ab4);
}

.story-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 2.5px solid var(--surface, #fff);
  transition: transform .2s ease;
}

/* "+" icon overlay */
.add-story-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--primary, #405de6);
  color: #fff;
  font-size: .65rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--surface, #fff);
  font-weight: 700;
}

/* My story edit dot */
.my-story-dot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #22c55e;
  color: #fff;
  font-size: .5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--surface, #fff);
}

.story-name {
  font-size: .72rem;
  color: var(--text-muted, #8e8e8e);
  max-width: 65px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
</style>
