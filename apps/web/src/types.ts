export interface SizePreset {
  id: string
  label: string
  width: number
  height: number
}

export const SIZE_PRESETS: SizePreset[] = [
  { id: 'id-photo', label: '证件照 295×413', width: 295, height: 413 },
  { id: 'xhs-cover', label: '小红书封面 1242×1660', width: 1242, height: 1660 },
  { id: 'wechat-moment', label: '朋友圈 1080×1080', width: 1080, height: 1080 },
  { id: 'resume', label: '简历头像 400×400', width: 400, height: 400 },
  { id: 'banner', label: '横幅 1920×480', width: 1920, height: 480 },
]

export type OutputFormat = 'jpeg' | 'webp' | 'png'

export interface ProcessOptions {
  quality: number
  format: OutputFormat
  width?: number
  height?: number
  mode: 'local' | 'server'
}

export interface ProcessResult {
  blob: Blob
  originalSize: number
  outputSize: number
  previewUrl: string
  fileName: string
}
