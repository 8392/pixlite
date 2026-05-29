<script setup lang="ts">
import type { SizePreset, OutputFormat } from '@/types'

const quality = defineModel<number>('quality', { required: true })
const format = defineModel<OutputFormat>('format', { required: true })
const mode = defineModel<'local' | 'server'>('mode', { required: true })
const preset = defineModel<string>('preset', { required: true })
const width = defineModel<number | undefined>('width')
const height = defineModel<number | undefined>('height')

defineProps<{
  presets: SizePreset[]
  disabled?: boolean
}>()

function onPresetChange() {
  width.value = undefined
  height.value = undefined
}
</script>

<template>
  <div class="settings" :class="{ disabled }">
    <h2 class="heading">设置</h2>

    <label class="field">
      <span>处理模式</span>
      <select v-model="mode" :disabled="disabled">
        <option value="local">本地处理（推荐，不上传）</option>
        <option value="server">服务端处理（大图更稳）</option>
      </select>
    </label>

    <label class="field">
      <span>输出格式</span>
      <select v-model="format" :disabled="disabled">
        <option value="jpeg">JPEG</option>
        <option value="webp">WebP</option>
        <option value="png">PNG</option>
      </select>
    </label>

    <label class="field">
      <span>质量 {{ quality }}%</span>
      <input v-model.number="quality" type="range" min="1" max="100" :disabled="disabled" />
    </label>

    <label class="field">
      <span>尺寸预设（可选）</span>
      <select v-model="preset" :disabled="disabled" @change="onPresetChange">
        <option value="">不调整尺寸，仅压缩</option>
        <option v-for="p in presets" :key="p.id" :value="p.id">{{ p.label }}</option>
      </select>
    </label>

    <div v-if="!preset" class="row">
      <label class="field half">
        <span>自定义宽度 px</span>
        <input v-model.number="width" type="number" min="1" placeholder="自动" :disabled="disabled" />
      </label>
      <label class="field half">
        <span>自定义高度 px</span>
        <input v-model.number="height" type="number" min="1" placeholder="自动" :disabled="disabled" />
      </label>
    </div>
  </div>
</template>

<style scoped>
.settings {
  margin-top: 1.25rem;
}

.settings.disabled {
  opacity: 0.65;
  pointer-events: none;
}

.heading {
  margin: 0 0 1rem;
  font-size: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
  font-size: 0.9rem;
}

.field span {
  color: var(--muted);
}

.field input[type='number'],
.field select {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.55rem 0.65rem;
}

.field input[type='range'] {
  width: 100%;
  accent-color: var(--accent);
}

.row {
  display: flex;
  gap: 0.75rem;
}

.half {
  flex: 1;
}
</style>
