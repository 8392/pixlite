<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import DropZone from '@/components/DropZone.vue'
import ResultPanel from '@/components/ResultPanel.vue'
import SettingsPanel from '@/components/SettingsPanel.vue'
import { SIZE_PRESETS, type OutputFormat } from '@/types'
import type { ProcessResult } from '@/types'
import { processImage } from '@/utils/image'
import { downloadBlob } from '@/utils/format'

const file = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const result = ref<ProcessResult | null>(null)
const processing = ref(false)
const error = ref<string | null>(null)

const quality = ref(80)
const format = ref<OutputFormat>('jpeg')
const mode = ref<'local' | 'server'>('local')
const selectedPreset = ref<string>('')
const customWidth = ref<number | undefined>()
const customHeight = ref<number | undefined>()

const preset = computed(() => SIZE_PRESETS.find((p) => p.id === selectedPreset.value))

const width = computed(() => customWidth.value ?? preset.value?.width)
const height = computed(() => customHeight.value ?? preset.value?.height)

function revoke(url: string | null) {
  if (url) URL.revokeObjectURL(url)
}

function onFileSelected(f: File) {
  revoke(previewUrl.value)
  revoke(result.value?.previewUrl ?? null)
  file.value = f
  previewUrl.value = URL.createObjectURL(f)
  result.value = null
  error.value = null
}

function clearFile() {
  revoke(previewUrl.value)
  revoke(result.value?.previewUrl ?? null)
  file.value = null
  previewUrl.value = null
  result.value = null
  error.value = null
}

async function handleProcess() {
  if (!file.value) return
  processing.value = true
  error.value = null
  try {
    revoke(result.value?.previewUrl ?? null)
    result.value = await processImage(file.value, {
      quality: quality.value,
      format: format.value,
      width: width.value,
      height: height.value,
      mode: mode.value,
    })
  } catch (e) {
    error.value = e instanceof Error ? e.message : '处理失败'
  } finally {
    processing.value = false
  }
}

function handleDownload() {
  if (result.value) downloadBlob(result.value.blob, result.value.fileName)
}

onUnmounted(() => {
  revoke(previewUrl.value)
  revoke(result.value?.previewUrl ?? null)
})
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="brand">
        <span class="logo">PixLite</span>
        <p class="tagline">图片压缩 · 改尺寸 · 默认本地处理，无需登录</p>
      </div>
      <a
        class="github-link"
        href="https://github.com/8392/pixlite"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub
      </a>
    </header>

    <main class="main">
      <section class="panel">
        <DropZone :disabled="processing" @select="onFileSelected" />
        <SettingsPanel
          v-model:quality="quality"
          v-model:format="format"
          v-model:mode="mode"
          v-model:preset="selectedPreset"
          v-model:width="customWidth"
          v-model:height="customHeight"
          :presets="SIZE_PRESETS"
          :disabled="!file || processing"
        />
        <div class="actions">
          <button type="button" class="btn secondary" :disabled="!file" @click="clearFile">
            清除
          </button>
          <button
            type="button"
            class="btn primary"
            :disabled="!file || processing"
            @click="handleProcess"
          >
            {{ processing ? '处理中…' : width || height ? '调整尺寸' : '压缩图片' }}
          </button>
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="mode === 'local'" class="hint privacy">
          本地模式：图片不会上传到服务器，适合隐私场景。
        </p>
      </section>

      <section class="panel preview-panel">
        <ResultPanel
          :original-url="previewUrl"
          :original-size="file?.size"
          :result="result"
          @download="handleDownload"
        />
      </section>
    </main>

    <footer class="footer">
      <p>MIT 开源 · Vue 3 + Bun · v1 无登录、无分享链接</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.25rem 1rem 2rem;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.logo {
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.tagline {
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

.github-link {
  text-decoration: none;
  padding: 0.5rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 0.875rem;
}

.main {
  display: grid;
  gap: 1rem;
}

@media (min-width: 860px) {
  .main {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow);
}

.actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.btn {
  flex: 1;
  border: none;
  border-radius: 10px;
  padding: 0.75rem 1rem;
  font-weight: 600;
}

.btn.primary {
  background: linear-gradient(135deg, #5b8def, #4ade80);
  color: #0f1117;
}

.btn.secondary {
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: var(--danger);
  margin: 0.75rem 0 0;
  font-size: 0.9rem;
}

.hint {
  margin: 0.75rem 0 0;
  font-size: 0.85rem;
  color: var(--muted);
}

.privacy {
  padding: 0.65rem 0.75rem;
  background: rgba(74, 222, 128, 0.08);
  border-radius: 8px;
  border: 1px solid rgba(74, 222, 128, 0.2);
  color: #b8f0cc;
}

.footer {
  margin-top: 2rem;
  text-align: center;
  color: var(--muted);
  font-size: 0.85rem;
}
</style>
