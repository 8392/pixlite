<script setup lang="ts">
import { computed } from 'vue'
import type { ProcessResult } from '@/types'
import { formatBytes, savingsPercent } from '@/utils/format'

const props = defineProps<{
  originalUrl: string | null
  originalSize?: number
  result: ProcessResult | null
}>()

defineEmits<{
  download: []
}>()

const saved = computed(() => {
  if (!props.result) return 0
  return savingsPercent(props.result.originalSize, props.result.outputSize)
})
</script>

<template>
  <div class="result">
    <h2 class="heading">预览对比</h2>

    <div v-if="!originalUrl" class="empty">
      <p>上传图片后，这里会显示原图与处理结果对比。</p>
    </div>

    <template v-else>
      <div class="compare">
        <figure>
          <figcaption>原图</figcaption>
          <img :src="originalUrl" alt="原图" />
          <p v-if="originalSize" class="size">{{ formatBytes(originalSize) }}</p>
        </figure>
        <figure>
          <figcaption>处理后</figcaption>
          <img v-if="result" :src="result.previewUrl" alt="处理后" />
          <div v-else class="placeholder">点击「压缩图片」生成结果</div>
          <p v-if="result" class="size">
            {{ formatBytes(result.outputSize) }}
            <span class="saved">节省 {{ saved }}%</span>
          </p>
        </figure>
      </div>

      <button v-if="result" type="button" class="download-btn" @click="$emit('download')">
        下载 {{ result.fileName }}
      </button>
    </template>
  </div>
</template>

<style scoped>
.heading {
  margin: 0 0 1rem;
  font-size: 1rem;
}

.empty {
  color: var(--muted);
  font-size: 0.9rem;
  padding: 2rem 0;
  text-align: center;
}

.compare {
  display: grid;
  gap: 1rem;
}

@media (min-width: 520px) {
  .compare {
    grid-template-columns: 1fr 1fr;
  }
}

figure {
  margin: 0;
}

figcaption {
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 0.5rem;
}

img {
  width: 100%;
  max-height: 280px;
  object-fit: contain;
  background: var(--surface-2);
  border-radius: 10px;
  border: 1px solid var(--border);
}

.placeholder {
  min-height: 160px;
  display: grid;
  place-items: center;
  background: var(--surface-2);
  border-radius: 10px;
  border: 1px dashed var(--border);
  color: var(--muted);
  font-size: 0.85rem;
  padding: 1rem;
  text-align: center;
}

.size {
  margin: 0.5rem 0 0;
  font-size: 0.85rem;
  color: var(--muted);
}

.saved {
  color: var(--accent-2);
  margin-left: 0.35rem;
}

.download-btn {
  width: 100%;
  margin-top: 1rem;
  padding: 0.75rem;
  border: none;
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  font-weight: 600;
}

.download-btn:hover {
  border-color: var(--accent);
}
</style>
