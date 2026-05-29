export const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20 MB
export const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

export const SIZE_PRESETS = [
  { id: 'id-photo', label: '证件照 295×413', width: 295, height: 413 },
  { id: 'xhs-cover', label: '小红书封面 1242×1660', width: 1242, height: 1660 },
  { id: 'wechat-moment', label: '朋友圈 1080×1080', width: 1080, height: 1080 },
  { id: 'resume', label: '简历头像 400×400', width: 400, height: 400 },
  { id: 'banner', label: '横幅 1920×480', width: 1920, height: 480 },
] as const

export type SizePresetId = (typeof SIZE_PRESETS)[number]['id']
