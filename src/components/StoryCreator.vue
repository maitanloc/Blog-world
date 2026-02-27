<template>
  <!-- Full-screen Story Creator Overlay -->
  <Teleport to="body">
    <div class="sc-overlay" @click.self="confirmClose">

      <!-- ─── CANVAS PREVIEW ─── -->
      <div
        class="sc-canvas"
        :style="canvasStyle"
        ref="canvasRef"
      >
        <!-- Video BG -->
        <video
          v-if="bg.type === 'video' && bg.value"
          :src="bg.value"
          class="sc-video-bg"
          autoplay loop muted playsinline
        />

        <!-- Overlays: text, emoji, stickers – draggable -->
        <div
          v-for="ov in overlays"
          :key="ov.id"
          class="sc-overlay-item"
          :class="{ selected: selectedId === ov.id }"
          :style="overlayStyle(ov)"
          @pointerdown.stop="startDrag($event, ov)"
          @dblclick="editOverlay(ov)"
        >
          <span :style="overlayTextStyle(ov)">{{ ov.content }}</span>
          <button v-if="selectedId === ov.id" class="ov-delete-btn" @click.stop="removeOverlay(ov.id)">
            <i class="bi bi-x"></i>
          </button>
        </div>

        <!-- Deselect click -->
        <div class="sc-canvas-click-catcher" @click="selectedId = null"></div>
      </div>

      <!-- ─── TOP BAR ─── -->
      <div class="sc-topbar">
        <button class="sc-icon-btn" @click="confirmClose"><i class="bi bi-x-lg"></i></button>
        <span class="sc-title">Tạo Story</span>
        <div></div>
      </div>

      <!-- ─── TOOL SIDEBAR ─── -->
      <div class="sc-tools">
        <button
          v-for="tool in tools"
          :key="tool.id"
          class="sc-tool-btn"
          :class="{ active: activeTool === tool.id }"
          :title="tool.label"
          @click="toggleTool(tool.id)"
        >
          <i :class="tool.icon"></i>
          <span>{{ tool.label }}</span>
        </button>
      </div>

      <!-- ─── PANELS ─── -->

      <!-- Background Panel -->
      <div v-if="activeTool === 'bg'" class="sc-panel">
        <div class="sc-panel-title"><i class="bi bi-image"></i> Background</div>
        <!-- Color presets -->
        <div class="sc-section-label">Màu</div>
        <div class="sc-color-grid">
          <div
            v-for="c in colorPresets"
            :key="c"
            class="sc-color-swatch"
            :style="{ background: c }"
            @click="setBgColor(c)"
          ></div>
          <!-- Custom color picker -->
          <label class="sc-color-swatch sc-color-picker-label" title="Màu tùy chọn">
            <i class="bi bi-eyedropper"></i>
            <input type="color" class="sr-only" v-model="customColor" @input="setBgColor($event.target.value)">
          </label>
        </div>

        <!-- Gradient presets -->
        <div class="sc-section-label">Gradient</div>
        <div class="sc-color-grid">
          <div
            v-for="g in gradientPresets"
            :key="g"
            class="sc-color-swatch"
            :style="{ background: g }"
            @click="setBgGradient(g)"
          ></div>
        </div>

        <!-- Upload image -->
        <div class="sc-section-label">Ảnh / Video</div>
        <label class="sc-upload-btn">
          <i class="bi bi-cloud-upload"></i> Tải ảnh lên
          <input type="file" accept="image/*" class="sr-only" @change="uploadImage">
        </label>
        <label class="sc-upload-btn" style="margin-top:6px">
          <i class="bi bi-camera-video"></i> Tải video lên (≤10 MB)
          <input type="file" accept="video/*" class="sr-only" @change="uploadVideo">
        </label>
        <p v-if="uploadError" class="sc-error">{{ uploadError }}</p>
      </div>

      <!-- Text Panel -->
      <div v-if="activeTool === 'text'" class="sc-panel">
        <div class="sc-panel-title"><i class="bi bi-type"></i> Văn bản</div>

        <textarea
          class="sc-text-input"
          v-model="newText"
          placeholder="Nhập nội dung..."
          rows="3"
        ></textarea>

        <!-- Font family -->
        <div class="sc-section-label">Font chữ</div>
        <div class="sc-font-grid">
          <button
            v-for="f in fontOptions"
            :key="f.value"
            class="sc-font-btn"
            :class="{ active: textFont === f.value }"
            :style="{ fontFamily: f.value }"
            @click="textFont = f.value"
          >{{ f.label }}</button>
        </div>

        <!-- Font size -->
        <div class="sc-section-label">Cỡ chữ: {{ textSize }}px</div>
        <input type="range" min="14" max="80" v-model.number="textSize" class="sc-range">

        <!-- Color -->
        <div class="sc-section-label">Màu chữ</div>
        <div class="sc-color-grid">
          <div
            v-for="c in textColorPresets"
            :key="c"
            class="sc-color-swatch"
            :style="{ background: c, border: textColor === c ? '3px solid var(--primary)' : '' }"
            @click="textColor = c"
          ></div>
          <label class="sc-color-swatch sc-color-picker-label">
            <i class="bi bi-eyedropper"></i>
            <input type="color" class="sr-only" v-model="textColor">
          </label>
        </div>

        <!-- Shadow toggle -->
        <label class="sc-toggle-label">
          <input type="checkbox" v-model="textShadow"> Bóng đổ
        </label>

        <button class="sc-add-btn" @click="addTextOverlay" :disabled="!newText.trim()">
          <i class="bi bi-plus-circle"></i> Thêm văn bản
        </button>
      </div>

      <!-- Emoji / Sticker Panel -->
      <div v-if="activeTool === 'emoji'" class="sc-panel sc-emoji-panel">
        <div class="sc-panel-title"><i class="bi bi-emoji-smile"></i> Sticker & Emoji</div>

        <div class="sc-section-label">Emoji thông dụng</div>
        <div class="sc-emoji-grid">
          <button
            v-for="e in emojiList"
            :key="e"
            class="sc-emoji-btn"
            @click="addEmojiOverlay(e)"
          >{{ e }}</button>
        </div>

        <div class="sc-section-label">Sticker</div>
        <div class="sc-sticker-grid">
          <button
            v-for="s in stickerList"
            :key="s.id"
            class="sc-sticker-btn"
            @click="addStickerOverlay(s)"
            :title="s.label"
          >
            <span :style="{ fontSize: '2rem' }">{{ s.icon }}</span>
            <span class="sc-sticker-label">{{ s.label }}</span>
          </button>
        </div>
      </div>

      <!-- Music Panel -->
      <div v-if="activeTool === 'music'" class="sc-panel">
        <div class="sc-panel-title"><i class="bi bi-music-note-beamed"></i> Nhạc</div>

        <div class="sc-search-wrap">
          <i class="bi bi-search sc-search-icon"></i>
          <input
            class="sc-search-input"
            v-model="musicQuery"
            placeholder="Tìm nhạc (tiếng Anh)..."
            @input="debouncedSearch"
          >
        </div>

        <div v-if="musicLoading" class="sc-music-loading">
          <span class="spinner-border spinner-border-sm"></span> Đang tìm...
        </div>

        <div v-if="musicError" class="sc-error">{{ musicError }}</div>

        <!-- Results -->
        <div class="sc-music-list">
          <div
            v-for="track in musicResults"
            :key="track.id"
            class="sc-music-item"
            :class="{ selected: selectedMusic?.id === track.id }"
            @click="selectMusic(track)"
          >
            <div class="sc-music-thumb">
              <img v-if="track.coverUrl" :src="track.coverUrl" alt="">
              <div v-else class="sc-music-thumb-placeholder"><i class="bi bi-music-note"></i></div>
            </div>
            <div class="sc-music-meta">
              <div class="sc-music-title">{{ track.title }}</div>
              <div class="sc-music-artist">{{ track.artist }}</div>
            </div>
            <div class="sc-music-actions">
              <button
                class="sc-icon-btn-sm"
                @click.stop="previewTrack(track)"
                :title="previewingId === track.id ? 'Dừng' : 'Nghe thử'"
              >
                <i :class="previewingId === track.id ? 'bi bi-stop-fill' : 'bi bi-play-fill'"></i>
              </button>
              <div v-if="selectedMusic?.id === track.id" class="sc-music-selected-badge">
                <i class="bi bi-check-circle-fill"></i>
              </div>
            </div>
          </div>

          <!-- Curated offline list -->
          <div v-if="musicResults.length === 0 && !musicLoading" class="sc-section-label" style="margin-top:8px">
            Gợi ý có sẵn
          </div>
          <div
            v-if="musicResults.length === 0 && !musicLoading"
            v-for="track in curatedTracks"
            :key="track.id"
            class="sc-music-item"
            :class="{ selected: selectedMusic?.id === track.id }"
            @click="selectMusic(track)"
          >
            <div class="sc-music-thumb">
              <div class="sc-music-thumb-placeholder"><i class="bi bi-music-note"></i></div>
            </div>
            <div class="sc-music-meta">
              <div class="sc-music-title">{{ track.title }}</div>
              <div class="sc-music-artist">{{ track.artist }}</div>
            </div>
            <div class="sc-music-actions">
              <button class="sc-icon-btn-sm" @click.stop="previewTrack(track)">
                <i :class="previewingId === track.id ? 'bi bi-stop-fill' : 'bi bi-play-fill'"></i>
              </button>
              <div v-if="selectedMusic?.id === track.id" class="sc-music-selected-badge">
                <i class="bi bi-check-circle-fill"></i>
              </div>
            </div>
          </div>

          <!-- Remove music -->
          <button v-if="selectedMusic" class="sc-remove-music-btn" @click="selectedMusic = null; stopPreview()">
            <i class="bi bi-x-circle"></i> Gỡ nhạc
          </button>
        </div>
      </div>

      <!-- Effects Panel -->
      <div v-if="activeTool === 'effects'" class="sc-panel">
        <div class="sc-panel-title"><i class="bi bi-stars"></i> Hiệu ứng</div>
        <div class="sc-effect-grid">
          <button
            v-for="fx in effectOptions"
            :key="fx.id"
            class="sc-effect-btn"
            :class="{ active: selectedEffect === fx.id }"
            @click="selectedEffect = fx.id"
          >
            <div class="sc-effect-preview" :style="{ background: fx.previewBg, filter: fx.filter }">
              <span>Aa</span>
            </div>
            <span>{{ fx.label }}</span>
          </button>
        </div>
      </div>

      <!-- Privacy Panel -->
      <div v-if="activeTool === 'privacy'" class="sc-panel">
        <div class="sc-panel-title"><i class="bi bi-shield-lock"></i> Quyền riêng tư</div>
        <div class="sc-privacy-list">
          <label
            v-for="opt in privacyOptions"
            :key="opt.value"
            class="sc-privacy-item"
            :class="{ active: selectedPrivacy === opt.value }"
          >
            <input type="radio" name="privacy" :value="opt.value" v-model="selectedPrivacy" class="sr-only">
            <div class="sc-privacy-icon">{{ opt.icon }}</div>
            <div class="sc-privacy-text">
              <div class="sc-privacy-name">{{ opt.label }}</div>
              <div class="sc-privacy-desc">{{ opt.desc }}</div>
            </div>
            <i v-if="selectedPrivacy === opt.value" class="bi bi-check-circle-fill sc-privacy-check"></i>
          </label>
        </div>
      </div>

      <!-- ─── BOTTOM ACTION BAR ─── -->
      <div class="sc-bottom-bar">
        <!-- Selected music pill -->
        <div v-if="selectedMusic" class="sc-music-pill">
          <i class="bi bi-music-note-beamed"></i>
          <span>{{ selectedMusic.title }}</span>
        </div>

        <!-- Privacy pill -->
        <div class="sc-privacy-pill" @click="toggleTool('privacy')">
          {{ privacyOptions.find(o => o.value === selectedPrivacy)?.icon }}
          {{ privacyOptions.find(o => o.value === selectedPrivacy)?.label }}
          <i class="bi bi-chevron-up"></i>
        </div>

        <!-- Publish button -->
        <button class="sc-publish-btn" @click="publish" :disabled="publishing">
          <span v-if="publishing"><span class="spinner-border spinner-border-sm"></span></span>
          <span v-else><i class="bi bi-send-fill"></i> Đăng Story</span>
        </button>
      </div>

    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useStoryStore } from '../stores/stories'
import { Howl } from 'howler'

const emit = defineEmits(['close', 'published'])
const storyStore = useStoryStore()

// ── Background ────────────────────────────────────────────────────────────────
const bg = ref({ type: 'gradient', value: 'linear-gradient(135deg,#405de6,#833ab4,#c13584)' })
const uploadError = ref('')
const customColor = ref('#405de6')

const colorPresets = ['#405de6','#e1306c','#fd7235','#22c55e','#0ea5e9','#8b5cf6','#f59e0b','#ec4899','#000000','#ffffff']
const gradientPresets = [
  'linear-gradient(135deg,#405de6,#833ab4,#c13584,#e1306c)',
  'linear-gradient(135deg,#f6d365,#fda085)',
  'linear-gradient(135deg,#a18cd1,#fbc2eb)',
  'linear-gradient(135deg,#0f0c29,#302b63,#24243e)',
  'linear-gradient(135deg,#56ab2f,#a8e063)',
  'linear-gradient(135deg,#f093fb,#f5576c)',
  'linear-gradient(135deg,#4facfe,#00f2fe)',
  'linear-gradient(135deg,#43e97b,#38f9d7)',
  'linear-gradient(135deg,#fa709a,#fee140)',
  'linear-gradient(135deg,#a9c9ff,#ffbbec)',
]

const setBgColor  = (c) => { bg.value = { type: 'color', value: c } }
const setBgGradient = (g) => { bg.value = { type: 'gradient', value: g } }

const uploadImage = (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) { uploadError.value = 'Ảnh phải nhỏ hơn 10 MB'; return }
  uploadError.value = ''
  const reader = new FileReader()
  reader.onload = (ev) => { bg.value = { type: 'image', value: ev.target.result } }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const uploadVideo = (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) { uploadError.value = 'Video phải nhỏ hơn 10 MB'; return }
  uploadError.value = ''
  const reader = new FileReader()
  reader.onload = (ev) => { bg.value = { type: 'video', value: ev.target.result } }
  reader.readAsDataURL(file)
  e.target.value = ''
}

// Canvas style (applies background + effect filter)
const effectFilters = {
  none: '',
  grayscale: 'grayscale(1)',
  sepia: 'sepia(.85)',
  vintage: 'sepia(.4) saturate(1.4) contrast(1.1) brightness(.95)',
  neon: 'saturate(1.8) contrast(1.2) brightness(1.1) hue-rotate(15deg)',
  bloom: 'brightness(1.15) saturate(1.3) contrast(.95)',
}

const canvasStyle = computed(() => {
  const s = {}
  if (bg.value.type === 'color' || bg.value.type === 'gradient') s.background = bg.value.value
  else if (bg.value.type === 'image') {
    s.backgroundImage = `url(${bg.value.value})`
    s.backgroundSize = 'cover'
    s.backgroundPosition = 'center'
  }
  if (selectedEffect.value !== 'none') s.filter = effectFilters[selectedEffect.value] || ''
  return s
})

// ── Overlays ──────────────────────────────────────────────────────────────────
const overlays = ref([])
const selectedId = ref(null)
let overlayCounter = 0

const overlayStyle = (ov) => ({
  position: 'absolute',
  left: ov.x + '%',
  top: ov.y + '%',
  transform: `translate(-50%, -50%) rotate(${ov.rotation}deg)`,
  cursor: 'grab',
  touchAction: 'none',
  zIndex: selectedId.value === ov.id ? 10 : 5,
})

const overlayTextStyle = (ov) => ({
  fontFamily: ov.fontFamily,
  fontSize: ov.fontSize + 'px',
  color: ov.color,
  textShadow: ov.shadow ? '0 2px 8px rgba(0,0,0,.6)' : 'none',
  userSelect: 'none',
  lineHeight: 1.2,
  whiteSpace: 'pre-wrap',
  display: 'block',
  textAlign: 'center',
})

const removeOverlay = (id) => {
  overlays.value = overlays.value.filter(o => o.id !== id)
  selectedId.value = null
}

// Drag logic
let dragTarget = null, dragStartX = 0, dragStartY = 0, dragOvX = 0, dragOvY = 0
const canvasRef = ref(null)

const startDrag = (e, ov) => {
  selectedId.value = ov.id
  dragTarget = ov
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragOvX = ov.x
  dragOvY = ov.y
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', onDragEnd)
}
const onDragMove = (e) => {
  if (!dragTarget || !canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const dx = ((e.clientX - dragStartX) / rect.width) * 100
  const dy = ((e.clientY - dragStartY) / rect.height) * 100
  dragTarget.x = Math.max(5, Math.min(95, dragOvX + dx))
  dragTarget.y = Math.max(5, Math.min(95, dragOvY + dy))
}
const onDragEnd = () => {
  dragTarget = null
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragEnd)
}

// ── Text Tool ─────────────────────────────────────────────────────────────────
const newText = ref('')
const textFont = ref('Outfit')
const textSize = ref(34)
const textColor = ref('#ffffff')
const textShadow = ref(true)

const fontOptions = [
  { label: 'Outfit',      value: 'Outfit' },
  { label: 'Roboto',      value: 'Roboto' },
  { label: 'Mono',        value: 'Roboto Mono' },
  { label: 'Serif',       value: 'Georgia, serif' },
  { label: 'Italic',      value: 'Georgia, serif' },
  { label: 'Bold',        value: 'Impact, sans-serif' },
]

const textColorPresets = ['#ffffff','#000000','#ffde59','#ff6b6b','#51cf66','#339af0','#f06595','#ff8787']

const addTextOverlay = () => {
  if (!newText.value.trim()) return
  overlays.value.push({
    id: `ov-${++overlayCounter}`,
    type: 'text',
    content: newText.value,
    x: 50, y: 50,
    rotation: 0,
    fontSize: textSize.value,
    color: textColor.value,
    fontFamily: textFont.value,
    shadow: textShadow.value,
  })
  newText.value = ''
  selectedId.value = overlays.value[overlays.value.length - 1].id
}

const editOverlay = (ov) => {
  if (ov.type !== 'text') return
  newText.value = ov.content
  textFont.value = ov.fontFamily
  textSize.value = ov.fontSize
  textColor.value = ov.color
  textShadow.value = ov.shadow
  removeOverlay(ov.id)
  activeTool.value = 'text'
}

// ── Emoji / Sticker ───────────────────────────────────────────────────────────
const emojiList = [
  '😀','😍','🥰','😂','😎','🤩','😭','😡','🥳','🤔',
  '👍','❤️','🔥','✨','💯','🎉','🎊','🌟','💫','🌈',
  '🍕','🍔','🌮','☕','🎵','🎶','🎸','🎤','🏆','⚡',
  '🦋','🌸','🌺','🌻','🌙','⭐','🎯','🚀','💎','🎁',
]
const stickerList = [
  { id:'s1', icon:'🌈', label:'Cầu vồng' },
  { id:'s2', icon:'☀️', label:'Mặt trời' },
  { id:'s3', icon:'🌙', label:'Mặt trăng' },
  { id:'s4', icon:'⭐', label:'Ngôi sao' },
  { id:'s5', icon:'❤️', label:'Trái tim' },
  { id:'s6', icon:'💔', label:'Tim vỡ' },
  { id:'s7', icon:'🔥', label:'Lửa' },
  { id:'s8', icon:'💧', label:'Nước' },
  { id:'s9', icon:'🎵', label:'Âm nhạc' },
  { id:'s10', icon:'🎮', label:'Game' },
  { id:'s11', icon:'📸', label:'Camera' },
  { id:'s12', icon:'✈️', label:'Du lịch' },
  { id:'s13', icon:'🌺', label:'Hoa' },
  { id:'s14', icon:'🦋', label:'Bướm' },
  { id:'s15', icon:'🐱', label:'Mèo' },
  { id:'s16', icon:'🐶', label:'Chó' },
  { id:'s17', icon:'🍕', label:'Pizza' },
  { id:'s18', icon:'🎉', label:'Tiệc' },
  { id:'s19', icon:'💎', label:'Kim cương' },
  { id:'s20', icon:'🚀', label:'Rocket' },
]

const addEmojiOverlay = (emoji) => {
  overlays.value.push({
    id: `ov-${++overlayCounter}`,
    type: 'emoji',
    content: emoji,
    x: 40 + Math.random() * 20,
    y: 40 + Math.random() * 20,
    rotation: Math.random() * 20 - 10,
    fontSize: 48,
    color: '#ffffff',
    fontFamily: 'serif',
    shadow: false,
  })
}

const addStickerOverlay = (s) => {
  overlays.value.push({
    id: `ov-${++overlayCounter}`,
    type: 'sticker',
    content: s.icon,
    x: 40 + Math.random() * 20,
    y: 40 + Math.random() * 20,
    rotation: Math.random() * 20 - 10,
    fontSize: 52,
    color: '#ffffff',
    fontFamily: 'serif',
    shadow: false,
  })
}

// ── Music ─────────────────────────────────────────────────────────────────────
const musicQuery = ref('')
const musicResults = ref([])
const musicLoading = ref(false)
const musicError = ref('')
const selectedMusic = ref(null)
const previewingId = ref(null)
let previewHowl = null

// Curated offline tracks (Bensound Creative Commons)
const curatedTracks = [
  { id:'c1', title:'Sunny',        artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-sunny.mp3',        coverUrl:'' },
  { id:'c2', title:'Ukulele',      artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-ukulele.mp3',      coverUrl:'' },
  { id:'c3', title:'Happy Rock',   artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-happyrock.mp3',    coverUrl:'' },
  { id:'c4', title:'Jazzy Frenchy',artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-jazzyfrenchy.mp3', coverUrl:'' },
  { id:'c5', title:'Acoustic Breeze',artist:'Bensound',streamUrl:'https://www.bensound.com/bensound-music/bensound-acousticbreeze.mp3',coverUrl:'' },
  { id:'c6', title:'Epic',         artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-epic.mp3',         coverUrl:'' },
  { id:'c7', title:'Funky Element',artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-funkyelement.mp3', coverUrl:'' },
  { id:'c8', title:'Once Again',   artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-onceagain.mp3',    coverUrl:'' },
  { id:'c9', title:'Memories',     artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-memories.mp3',     coverUrl:'' },
  { id:'c10',title:'Tenderness',   artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-tenderness.mp3',   coverUrl:'' },
  { id:'c11',title:'Little Idea',  artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-littleidea.mp3',   coverUrl:'' },
  { id:'c12',title:'Evolution',    artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-evolution.mp3',    coverUrl:'' },
  { id:'c13',title:'Sweet',        artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-sweet.mp3',        coverUrl:'' },
  { id:'c14',title:'Dubstep',      artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-dubstep.mp3',      coverUrl:'' },
  { id:'c15',title:'Tomorrow',     artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-tomorrow.mp3',     coverUrl:'' },
  { id:'c16',title:'Dance',        artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-dance.mp3',        coverUrl:'' },
  { id:'c17',title:'Rumble',       artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-rumble.mp3',       coverUrl:'' },
  { id:'c18',title:'Moose',        artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-moose.mp3',        coverUrl:'' },
  { id:'c19',title:'Clear Day',    artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-clearday.mp3',     coverUrl:'' },
  { id:'c20',title:'Perception',   artist:'Bensound', streamUrl:'https://www.bensound.com/bensound-music/bensound-perception.mp3',   coverUrl:'' },
]

let searchTimer = null
const debouncedSearch = () => {
  clearTimeout(searchTimer)
  if (!musicQuery.value.trim()) { musicResults.value = []; return }
  searchTimer = setTimeout(searchMusic, 500)
}

const searchMusic = async () => {
  musicLoading.value = true
  musicError.value = ''
  try {
    // Jamendo API — free Creative Commons music
    const CLIENT_ID = '5a1b3e5a' // demo client id (Jamendo public)
    const url = `https://api.jamendo.com/v3.0/tracks?client_id=${CLIENT_ID}&format=json&limit=8&search=${encodeURIComponent(musicQuery.value)}&include=musicinfo&audioformat=mp31`
    const res = await fetch(url)
    const data = await res.json()
    if (data.results && data.results.length > 0) {
      musicResults.value = data.results.map(t => ({
        id: t.id,
        title: t.name,
        artist: t.artist_name,
        streamUrl: t.audio,
        coverUrl: t.album_image,
      }))
    } else {
      musicResults.value = []
    }
  } catch {
    musicError.value = 'Không thể tìm kiếm, dùng danh sách gợi ý bên dưới.'
    musicResults.value = []
  } finally {
    musicLoading.value = false
  }
}

const selectMusic = (track) => {
  selectedMusic.value = track
  stopPreview()
}

const previewTrack = (track) => {
  if (previewingId.value === track.id) { stopPreview(); return }
  stopPreview()
  previewHowl = new Howl({ src: [track.streamUrl], html5: true, volume: 0.7 })
  previewHowl.once('playerror', () => { musicError.value = 'Không thể phát bài này.' })
  previewHowl.play()
  previewingId.value = track.id
  previewHowl.once('end', () => { previewingId.value = null })
}

const stopPreview = () => {
  if (previewHowl) { previewHowl.stop(); previewHowl.unload(); previewHowl = null }
  previewingId.value = null
}

// ── Effects ───────────────────────────────────────────────────────────────────
const selectedEffect = ref('none')
const effectOptions = [
  { id:'none',      label:'Bình thường', previewBg:'#405de6', filter:'' },
  { id:'grayscale', label:'Xám',         previewBg:'#888',    filter:'grayscale(1)' },
  { id:'sepia',     label:'Sepia',       previewBg:'#c8a97e', filter:'sepia(.85)' },
  { id:'vintage',   label:'Vintage',     previewBg:'#b87333', filter:'sepia(.4) saturate(1.4) contrast(1.1)' },
  { id:'neon',      label:'Neon',        previewBg:'#0f0c29', filter:'saturate(1.8) contrast(1.2) brightness(1.1) hue-rotate(15deg)' },
  { id:'bloom',     label:'Bloom',       previewBg:'linear-gradient(135deg,#f6d365,#fda085)', filter:'brightness(1.15) saturate(1.3)' },
]

// ── Privacy ───────────────────────────────────────────────────────────────────
const selectedPrivacy = ref('public')
const privacyOptions = [
  { value:'public',   icon:'🌍', label:'Công khai',       desc:'Tất cả mọi người đều có thể xem' },
  { value:'friends',  icon:'👥', label:'Bạn bè',          desc:'Chỉ bạn bè (người đã tương tác) mới thấy' },
  { value:'only_me',  icon:'🔒', label:'Chỉ mình tôi',   desc:'Chỉ bạn mới thấy story này' },
]

// ── Tools sidebar ─────────────────────────────────────────────────────────────
const activeTool = ref(null)
const tools = [
  { id:'bg',      icon:'bi bi-image',            label:'Nền' },
  { id:'text',    icon:'bi bi-type',              label:'Chữ' },
  { id:'emoji',   icon:'bi bi-emoji-smile',       label:'Sticker' },
  { id:'music',   icon:'bi bi-music-note-beamed', label:'Nhạc' },
  { id:'effects', icon:'bi bi-stars',             label:'Hiệu ứng' },
  { id:'privacy', icon:'bi bi-shield-lock',       label:'Riêng tư' },
]
const toggleTool = (id) => { activeTool.value = activeTool.value === id ? null : id }

// ── Publish ───────────────────────────────────────────────────────────────────
const publishing = ref(false)

const publish = async () => {
  publishing.value = true
  stopPreview()
  await storyStore.addStory({
    background: bg.value,
    overlays: overlays.value,
    music: selectedMusic.value,
    effect: selectedEffect.value,
    privacy: selectedPrivacy.value,
  })
  publishing.value = false
  emit('published')
}

// ── Close ─────────────────────────────────────────────────────────────────────
const confirmClose = () => {
  if (overlays.value.length > 0 || selectedMusic.value) {
    if (!confirm('Bỏ story đang tạo?')) return
  }
  stopPreview()
  emit('close')
}

onBeforeUnmount(() => {
  stopPreview()
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragEnd)
})
</script>

<style scoped>
/* Screen reader only */
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); }

/* ── Overlay wrapping whole screen ── */
.sc-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(0,0,0,.85);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Canvas ── */
.sc-canvas {
  position: relative;
  width: min(400px, 90vw);
  aspect-ratio: 9/16;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0,0,0,.8);
  flex-shrink: 0;
  transition: filter .3s;
}

.sc-video-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}

.sc-canvas-click-catcher {
  position: absolute;
  inset: 0;
  z-index: 1;
}

/* ── Overlay items ── */
.sc-overlay-item {
  position: absolute;
  z-index: 5;
  cursor: grab;
}
.sc-overlay-item.selected {
  outline: 2px dashed rgba(255,255,255,.7);
  border-radius: 4px;
}
.ov-delete-btn {
  position: absolute;
  top: -12px;
  right: -12px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ef4444;
  border: none;
  color: #fff;
  font-size: .7rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 15;
}

/* ── Top bar ── */
.sc-topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2100;
}
.sc-title {
  font-weight: 700;
  font-size: 1.05rem;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0,0,0,.5);
}
.sc-icon-btn {
  background: rgba(255,255,255,.15);
  backdrop-filter: blur(4px);
  border: none;
  color: #fff;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background .2s;
}
.sc-icon-btn:hover { background: rgba(255,255,255,.3); }

/* ── Tool sidebar ── */
.sc-tools {
  position: fixed;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2100;
}

.sc-tool-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: rgba(255,255,255,.12);
  backdrop-filter: blur(6px);
  border: 1.5px solid rgba(255,255,255,.08);
  color: #fff;
  border-radius: 14px;
  padding: 8px 10px;
  font-size: .6rem;
  cursor: pointer;
  transition: background .15s, transform .15s;
  min-width: 52px;
}
.sc-tool-btn i { font-size: 1.3rem; }
.sc-tool-btn:hover { background: rgba(255,255,255,.22); transform: scale(1.05); }
.sc-tool-btn.active { background: rgba(255,255,255,.35); border-color: rgba(255,255,255,.4); }

/* ── Panels ── */
.sc-panel {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: min(460px, 96vw);
  max-height: 45vh;
  overflow-y: auto;
  background: var(--surface, #1c1c1e);
  border-radius: 20px 20px 0 0;
  padding: 16px;
  z-index: 2200;
  box-shadow: 0 -4px 40px rgba(0,0,0,.5);
  scrollbar-width: thin;
}

.sc-panel-title {
  font-weight: 700;
  font-size: 1rem;
  color: var(--text, #f0f0f0);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sc-section-label {
  font-size: .76rem;
  font-weight: 600;
  color: var(--text-muted, #888);
  margin: 10px 0 6px;
  text-transform: uppercase;
  letter-spacing: .05em;
}

/* Color grid */
.sc-color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.sc-color-swatch {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  border: 3px solid transparent;
  transition: transform .15s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: .9rem;
  color: #fff;
}
.sc-color-swatch:hover { transform: scale(1.15); }
.sc-color-picker-label { background: conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red); cursor: pointer; }

/* Upload */
.sc-upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg, #f5f5f5);
  border-radius: 10px;
  font-size: .85rem;
  color: var(--text, #333);
  cursor: pointer;
  width: 100%;
  margin-top: 10px;
  transition: background .15s;
}
.sc-upload-btn:hover { background: var(--border, #e0e0e0); }

.sc-error { color: #ef4444; font-size: .8rem; margin-top: 6px; }

/* Text tool */
.sc-text-input {
  width: 100%;
  background: var(--bg, #f5f5f5);
  border: 1.5px solid var(--border, #ddd);
  border-radius: 10px;
  padding: 10px;
  font-size: .9rem;
  color: var(--text, #333);
  resize: none;
  outline: none;
  font-family: inherit;
}
.sc-text-input:focus { border-color: var(--primary, #405de6); }

.sc-range {
  width: 100%;
  accent-color: var(--primary, #405de6);
  margin: 4px 0 8px;
}

.sc-font-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}
.sc-font-btn {
  padding: 4px 12px;
  border-radius: 20px;
  border: 1.5px solid var(--border, #ddd);
  background: transparent;
  color: var(--text, #333);
  font-size: .82rem;
  cursor: pointer;
  transition: all .15s;
}
.sc-font-btn.active { background: var(--primary, #405de6); color: #fff; border-color: var(--primary, #405de6); }

.sc-toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: .85rem;
  color: var(--text, #333);
  cursor: pointer;
  margin: 8px 0;
}

.sc-add-btn {
  width: 100%;
  padding: 10px;
  background: var(--primary, #405de6);
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: .9rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 6px;
  transition: opacity .15s;
}
.sc-add-btn:disabled { opacity: .5; cursor: not-allowed; }

/* Emoji panel */
.sc-emoji-panel { max-height: 50vh; }
.sc-emoji-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 10px;
}
.sc-emoji-btn {
  font-size: 1.7rem;
  background: none;
  border: none;
  cursor: pointer;
  border-radius: 8px;
  padding: 4px;
  transition: transform .15s, background .15s;
}
.sc-emoji-btn:hover { transform: scale(1.25); background: rgba(0,0,0,.07); }

.sc-sticker-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.sc-sticker-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 4px;
  background: var(--bg, #f5f5f5);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: transform .15s, background .15s;
}
.sc-sticker-btn:hover { transform: scale(1.1); background: var(--border, #eee); }
.sc-sticker-label { font-size: .58rem; color: var(--text-muted, #888); text-align: center; }

/* Music */
.sc-search-wrap {
  position: relative;
  margin-bottom: 10px;
}
.sc-search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted, #888);
}
.sc-search-input {
  width: 100%;
  padding: 9px 9px 9px 34px;
  border: 1.5px solid var(--border, #ddd);
  border-radius: 12px;
  background: var(--bg, #f5f5f5);
  color: var(--text, #333);
  font-size: .88rem;
  outline: none;
}
.sc-search-input:focus { border-color: var(--primary, #405de6); }

.sc-music-loading { font-size: .85rem; color: var(--text-muted); padding: 6px 0; }
.sc-music-list { display: flex; flex-direction: column; gap: 6px; }

.sc-music-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  background: var(--bg, #f5f5f5);
  cursor: pointer;
  transition: background .15s;
  border: 1.5px solid transparent;
}
.sc-music-item:hover { background: var(--border, #eee); }
.sc-music-item.selected { border-color: var(--primary, #405de6); background: rgba(64,93,230,.08); }

.sc-music-thumb {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}
.sc-music-thumb img { width: 100%; height: 100%; object-fit: cover; }
.sc-music-thumb-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg,#405de6,#833ab4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1rem;
}

.sc-music-meta { flex: 1; min-width: 0; }
.sc-music-title { font-size: .85rem; font-weight: 600; color: var(--text,#333); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-music-artist { font-size: .75rem; color: var(--text-muted,#888); }

.sc-music-actions { display: flex; align-items: center; gap: 6px; }
.sc-icon-btn-sm {
  background: rgba(64,93,230,.12);
  border: none;
  color: var(--primary,#405de6);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background .15s;
}
.sc-icon-btn-sm:hover { background: rgba(64,93,230,.25); }
.sc-music-selected-badge { color: var(--primary,#405de6); font-size: 1.1rem; }
.sc-remove-music-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #ef4444;
  font-size: .82rem;
  cursor: pointer;
  padding: 6px 0;
  margin-top: 4px;
}

/* Effects */
.sc-effect-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.sc-effect-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: 2px solid var(--border,#ddd);
  border-radius: 12px;
  padding: 8px 4px;
  cursor: pointer;
  font-size: .76rem;
  color: var(--text,#333);
  transition: border-color .15s, transform .15s;
}
.sc-effect-btn.active { border-color: var(--primary,#405de6); color: var(--primary,#405de6); }
.sc-effect-btn:hover { transform: scale(1.04); }
.sc-effect-preview {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
}

/* Privacy */
.sc-privacy-list { display: flex; flex-direction: column; gap: 8px; }
.sc-privacy-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--bg,#f5f5f5);
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color .15s, background .15s;
}
.sc-privacy-item.active { border-color: var(--primary,#405de6); background: rgba(64,93,230,.07); }
.sc-privacy-icon { font-size: 1.6rem; }
.sc-privacy-text { flex: 1; }
.sc-privacy-name { font-size: .9rem; font-weight: 600; color: var(--text,#333); }
.sc-privacy-desc { font-size: .76rem; color: var(--text-muted,#888); }
.sc-privacy-check { color: var(--primary,#405de6); font-size: 1.1rem; }

/* ── Bottom bar ── */
.sc-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(460px, 100vw);
  padding: 12px 16px 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 2100;
  background: linear-gradient(to top, rgba(0,0,0,.7), transparent);
}

.sc-music-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(255,255,255,.15);
  backdrop-filter: blur(4px);
  border-radius: 20px;
  color: #fff;
  font-size: .78rem;
  max-width: 120px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sc-privacy-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  background: rgba(255,255,255,.15);
  backdrop-filter: blur(4px);
  border-radius: 20px;
  color: #fff;
  font-size: .78rem;
  cursor: pointer;
  white-space: nowrap;
  transition: background .15s;
}
.sc-privacy-pill:hover { background: rgba(255,255,255,.25); }

.sc-publish-btn {
  margin-left: auto;
  padding: 10px 24px;
  background: linear-gradient(135deg, #405de6, #833ab4);
  color: #fff;
  border: none;
  border-radius: 30px;
  font-weight: 700;
  font-size: .92rem;
  cursor: pointer;
  transition: opacity .15s, transform .15s;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}
.sc-publish-btn:hover { opacity: .9; transform: scale(1.03); }
.sc-publish-btn:disabled { opacity: .6; cursor: not-allowed; }
</style>
