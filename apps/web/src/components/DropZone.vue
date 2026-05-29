<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  select: [file: File]
}>()

const dragging = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

function pick() {
  inputRef.value?.click()
}

function onChange(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  if (f) emit('select', f)
  input.value = ''
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  dragging.value = false
  const f = e.dataTransfer?.files?.[0]
  if (f?.type.startsWith('image/')) emit('select', f)
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  dragging.value = true
}

function onDragLeave() {
  dragging.value = false
}
</script>

<template>
  <div
    class="dropzone"
    :class="{ dragging, disabled }"
    role="button"
    tabindex="0"
    @click="pick"
    @keydown.enter="pick"
    @drop="onDrop"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
  >
    <input
      ref="inputRef"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      hidden
      :disabled="disabled"
      @change="onChange"
    />
    <div class="icon">📁</div>
    <p class="title">点击或拖拽图片到此处</p>
    <p class="sub">支持 JPG、PNG、WebP、GIF · 单张最大 20MB</p>
  </div>
</template>

<style scoped>
.dropzone {
  border: 2px dashed var(--border);
  border-radius: 12px;
  padding: 2rem 1rem;
  text-align: center;
  transition: border-color 0.2s, background 0.2s;
  cursor: pointer;
}

.dropzone:hover:not(.disabled),
.dropzone.dragging {
  border-color: var(--accent);
  background: rgba(108, 158, 255, 0.06);
}

.dropzone.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.title {
  margin: 0;
  font-weight: 600;
}

.sub {
  margin: 0.35rem 0 0;
  color: var(--muted);
  font-size: 0.85rem;
}
</style>
