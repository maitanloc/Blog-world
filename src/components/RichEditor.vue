<template>
  <div class="rich-editor-wrap">
    <!-- Toolbar -->
    <div class="editor-toolbar d-flex flex-wrap gap-1 p-2 border-bottom" v-if="editor">
      <!-- History -->
      <button type="button" @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()" class="tb-btn" title="Hoàn tác">
        <i class="bi bi-arrow-counterclockwise"></i>
      </button>
      <button type="button" @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()" class="tb-btn" title="Làm lại">
        <i class="bi bi-arrow-clockwise"></i>
      </button>

      <div class="tb-divider"></div>

      <!-- Headings -->
      <button type="button" @click="editor.chain().focus().toggleHeading({ level: 1 }).run()" :class="{ active: editor.isActive('heading', { level: 1 }) }" class="tb-btn tb-text" title="Tiêu đề 1">H1</button>
      <button type="button" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" :class="{ active: editor.isActive('heading', { level: 2 }) }" class="tb-btn tb-text" title="Tiêu đề 2">H2</button>
      <button type="button" @click="editor.chain().focus().toggleHeading({ level: 3 }).run()" :class="{ active: editor.isActive('heading', { level: 3 }) }" class="tb-btn tb-text" title="Tiêu đề 3">H3</button>

      <div class="tb-divider"></div>

      <!-- Text formatting -->
      <button type="button" @click="editor.chain().focus().toggleBold().run()" :class="{ active: editor.isActive('bold') }" class="tb-btn" title="Đậm (Ctrl+B)">
        <i class="bi bi-type-bold"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleItalic().run()" :class="{ active: editor.isActive('italic') }" class="tb-btn" title="Nghiêng (Ctrl+I)">
        <i class="bi bi-type-italic"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleUnderline().run()" :class="{ active: editor.isActive('underline') }" class="tb-btn" title="Gạch chân">
        <i class="bi bi-type-underline"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleStrike().run()" :class="{ active: editor.isActive('strike') }" class="tb-btn" title="Gạch ngang">
        <i class="bi bi-type-strikethrough"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleHighlight().run()" :class="{ active: editor.isActive('highlight') }" class="tb-btn" title="Nền màu">
        <i class="bi bi-highlighter"></i>
      </button>

      <div class="tb-divider"></div>

      <!-- Alignment -->
      <button type="button" @click="editor.chain().focus().setTextAlign('left').run()" :class="{ active: editor.isActive({ textAlign: 'left' }) }" class="tb-btn" title="Căn trái">
        <i class="bi bi-text-left"></i>
      </button>
      <button type="button" @click="editor.chain().focus().setTextAlign('center').run()" :class="{ active: editor.isActive({ textAlign: 'center' }) }" class="tb-btn" title="Căn giữa">
        <i class="bi bi-text-center"></i>
      </button>
      <button type="button" @click="editor.chain().focus().setTextAlign('right').run()" :class="{ active: editor.isActive({ textAlign: 'right' }) }" class="tb-btn" title="Căn phải">
        <i class="bi bi-text-right"></i>
      </button>

      <div class="tb-divider"></div>

      <!-- Lists -->
      <button type="button" @click="editor.chain().focus().toggleBulletList().run()" :class="{ active: editor.isActive('bulletList') }" class="tb-btn" title="Danh sách">
        <i class="bi bi-list-ul"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleOrderedList().run()" :class="{ active: editor.isActive('orderedList') }" class="tb-btn" title="Danh sách có thứ tự">
        <i class="bi bi-list-ol"></i>
      </button>

      <div class="tb-divider"></div>

      <!-- Quote & Code -->
      <button type="button" @click="editor.chain().focus().toggleBlockquote().run()" :class="{ active: editor.isActive('blockquote') }" class="tb-btn" title="Trích dẫn">
        <i class="bi bi-quote"></i>
      </button>
      <button type="button" @click="editor.chain().focus().toggleCodeBlock().run()" :class="{ active: editor.isActive('codeBlock') }" class="tb-btn" title="Code block">
        <i class="bi bi-code-square"></i>
      </button>

      <div class="tb-divider"></div>

      <!-- Link -->
      <button type="button" @click="insertLink" :class="{ active: editor.isActive('link') }" class="tb-btn" title="Chèn liên kết">
        <i class="bi bi-link-45deg"></i>
      </button>

      <!-- Image -->
      <div class="dropdown d-inline-block">
        <button type="button" class="tb-btn" data-bs-toggle="dropdown" title="Chèn ảnh">
          <i class="bi bi-image"></i>
        </button>
        <div class="dropdown-menu p-3 shadow" style="width: 320px; border-radius: 12px;" @click.stop>
          <p class="fw-semibold text-sm mb-2" style="color: var(--text-primary)">Chèn ảnh</p>

          <!-- Upload from computer -->
          <div class="mb-3">
            <label class="fw-medium text-xs mb-1 d-block" style="color: var(--text-muted)">Tải từ máy tính</label>
            <div
              class="upload-zone d-flex flex-column align-items-center justify-content-center gap-2 p-3 rounded-3 border-2 border-dashed cursor-pointer"
              :class="{ dragging: isDragging }"
              @click="triggerFileInput"
              @dragover.prevent="isDragging = true"
              @dragleave="isDragging = false"
              @drop.prevent="handleDrop"
            >
              <i class="bi bi-cloud-upload fs-4" style="color: var(--primary)"></i>
              <span class="text-xs text-center" style="color: var(--text-muted)">Kéo thả hoặc click để chọn ảnh</span>
              <span class="text-xs" style="color: var(--text-muted)">JPG, PNG, GIF, WEBP (tối đa 5MB)</span>
            </div>
            <input ref="fileInput" type="file" accept="image/*" class="d-none" @change="handleFileUpload">
          </div>

          <div class="divider-text">hoặc</div>

          <!-- URL input -->
          <div>
            <label class="fw-medium text-xs mb-1 d-block" style="color: var(--text-muted)">URL ảnh</label>
            <div class="d-flex gap-2">
              <input
                v-model="imageUrl"
                type="url"
                class="form-control form-control-sm"
                placeholder="https://example.com/image.jpg"
                @keydown.enter.prevent="insertImageFromUrl"
                style="border-radius: 8px;"
              >
              <button type="button" @click="insertImageFromUrl" class="btn btn-primary btn-sm rounded-pill px-3 flex-shrink-0">OK</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Image upload progress -->
      <div v-if="uploading" class="d-flex align-items-center gap-2 ms-2 text-xs" style="color: var(--text-muted)">
        <div class="spinner-border spinner-border-sm" style="width: 14px; height: 14px;"></div>
        Đang xử lý...
      </div>
    </div>

    <!-- Editor Area -->
    <div class="editor-content-wrap">
      <EditorContent :editor="editor" class="editor-content" />
    </div>

    <!-- Word Count -->
    <div class="d-flex justify-content-end px-3 py-1 border-top" style="background: var(--bg);">
      <span class="text-xs" style="color: var(--text-muted)">{{ wordCount }} từ</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount, computed } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import TextStyle from '@tiptap/extension-text-style'
import Link from '@tiptap/extension-link'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Hãy chia sẻ câu chuyện của bạn...' },
})
const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const imageUrl = ref('')
const isDragging = ref(false)
const uploading = ref(false)

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit,
    Underline,
    Highlight.configure({ multicolor: false }),
    TextStyle,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Image.configure({ inline: false, allowBase64: true }),
    Placeholder.configure({ placeholder: props.placeholder }),
    Link.configure({ openOnClick: false, autolink: true }),
  ],
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML())
  },
})

// Sync external modelValue changes (edit mode)
watch(() => props.modelValue, (val) => {
  if (editor.value && val !== editor.value.getHTML()) {
    editor.value.commands.setContent(val, false)
  }
})

const wordCount = computed(() => {
  if (!editor.value) return 0
  const text = editor.value.getText()
  return text.trim() ? text.trim().split(/\s+/).length : 0
})

// File upload (FileReader → base64)
const triggerFileInput = () => fileInput.value?.click()

const handleFileUpload = (e) => {
  const file = e.target.files[0]
  if (file) processFile(file)
  e.target.value = ''
}

const handleDrop = (e) => {
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) processFile(file)
}

const processFile = (file) => {
  if (file.size > 5 * 1024 * 1024) {
    alert('Ảnh không được vượt quá 5MB')
    return
  }
  uploading.value = true
  const reader = new FileReader()
  reader.onload = (e) => {
    editor.value?.chain().focus().setImage({ src: e.target.result }).run()
    uploading.value = false
    // Close dropdown
    document.dispatchEvent(new MouseEvent('click'))
  }
  reader.readAsDataURL(file)
}

// Image from URL
const insertImageFromUrl = () => {
  const url = imageUrl.value.trim()
  if (!url) return
  editor.value?.chain().focus().setImage({ src: url }).run()
  imageUrl.value = ''
  document.dispatchEvent(new MouseEvent('click'))
}

// Link insert
const insertLink = () => {
  const url = prompt('Nhập URL liên kết:')
  if (url) {
    editor.value?.chain().focus().setLink({ href: url }).run()
  }
}

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<style scoped>
.rich-editor-wrap {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--bg-card);
}

.editor-toolbar {
  background: var(--bg);
  border-bottom: 1px solid var(--border-light);
}

.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.15s ease;
}
.tb-btn:hover:not(:disabled) {
  background: var(--border);
  color: var(--text-primary);
}
.tb-btn.active {
  background: var(--primary);
  color: #fff;
}
.tb-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.tb-text {
  font-size: 0.75rem;
  font-weight: 700;
}

.tb-divider {
  width: 1px;
  height: 24px;
  background: var(--border);
  margin: 0 4px;
  align-self: center;
  flex-shrink: 0;
}

.upload-zone {
  border: 2px dashed var(--border);
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--bg);
}
.upload-zone:hover, .upload-zone.dragging {
  border-color: var(--primary);
  background: rgba(64, 93, 230, 0.04);
}
</style>

<style>
/* Global Tiptap editor styles (not scoped) */
.editor-content-wrap {
  min-height: 320px;
  padding: 1.25rem 1.5rem;
}
.editor-content:focus-within { outline: none; }
.ProseMirror {
  min-height: 280px;
  outline: none;
  line-height: 1.8;
  font-size: 1rem;
  color: var(--text-primary);
}
.ProseMirror p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: var(--text-muted);
  pointer-events: none;
  float: left;
  height: 0;
}
.ProseMirror h1 { font-size: 2rem; font-weight: 800; margin: 1.25rem 0 0.5rem; }
.ProseMirror h2 { font-size: 1.5rem; font-weight: 700; margin: 1rem 0 0.5rem; }
.ProseMirror h3 { font-size: 1.2rem; font-weight: 700; margin: 0.75rem 0 0.5rem; }
.ProseMirror p  { margin: 0.5rem 0; }
.ProseMirror ul, .ProseMirror ol { padding-left: 1.5rem; margin: 0.5rem 0; }
.ProseMirror blockquote {
  border-left: 4px solid var(--primary);
  margin: 1rem 0;
  padding: 0.5rem 1rem;
  background: rgba(64,93,230,0.05);
  border-radius: 0 8px 8px 0;
  color: var(--text-secondary);
  font-style: italic;
}
.ProseMirror pre {
  background: #1e1e2e;
  color: #cdd6f4;
  border-radius: 8px;
  padding: 1rem;
  font-family: 'Fira Code', 'Courier New', monospace;
  font-size: 0.875rem;
  overflow-x: auto;
  margin: 0.75rem 0;
}
.ProseMirror code {
  background: rgba(64,93,230,0.1);
  color: var(--primary);
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
  font-size: 0.875em;
}
.ProseMirror img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 0.75rem 0;
  display: block;
  cursor: pointer;
}
.ProseMirror img.ProseMirror-selectednode {
  outline: 3px solid var(--primary);
}
.ProseMirror a {
  color: var(--primary);
  text-decoration: underline;
}
.ProseMirror mark {
  background: #FDE68A;
  border-radius: 3px;
  padding: 0 2px;
}
.ProseMirror hr {
  border: none;
  border-top: 2px solid var(--border);
  margin: 1.5rem 0;
}
</style>
