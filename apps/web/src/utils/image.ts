import type { OutputFormat, ProcessOptions, ProcessResult } from '@/types'
import { extForFormat, mimeForFormat, readFileAsImage } from '@/utils/format'

function drawToCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  fit: 'cover' | 'contain' = 'cover',
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 不可用')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  const scale = fit === 'cover'
    ? Math.max(width / img.naturalWidth, height / img.naturalHeight)
    : Math.min(width / img.naturalWidth, height / img.naturalHeight)

  const drawW = img.naturalWidth * scale
  const drawH = img.naturalHeight * scale
  const x = (width - drawW) / 2
  const y = (height - drawH) / 2

  ctx.drawImage(img, x, y, drawW, drawH)
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement, format: OutputFormat, quality: number): Promise<Blob> {
  const mime = mimeForFormat(format)
  const q = format === 'png' ? undefined : quality / 100
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('压缩失败'))),
      mime,
      q,
    )
  })
}

export async function processImageLocal(file: File, options: ProcessOptions): Promise<ProcessResult> {
  const img = await readFileAsImage(file)
  const targetW = options.width ?? img.naturalWidth
  const targetH = options.height ?? img.naturalHeight

  const canvas = options.width || options.height
    ? drawToCanvas(img, targetW, targetH, 'cover')
    : (() => {
        const c = document.createElement('canvas')
        c.width = img.naturalWidth
        c.height = img.naturalHeight
        c.getContext('2d')?.drawImage(img, 0, 0)
        return c
      })()

  const blob = await canvasToBlob(canvas, options.format, options.quality)
  const base = file.name.replace(/\.[^.]+$/, '')
  const ext = extForFormat(options.format)
  const suffix = options.width || options.height ? 'resized' : 'compressed'

  return {
    blob,
    originalSize: file.size,
    outputSize: blob.size,
    previewUrl: URL.createObjectURL(blob),
    fileName: `${base}-${suffix}.${ext}`,
  }
}

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export async function processImageServer(file: File, options: ProcessOptions): Promise<ProcessResult> {
  const form = new FormData()
  form.append('file', file)
  form.append('quality', String(options.quality))
  form.append('format', options.format)

  const endpoint = options.width || options.height ? '/api/resize' : '/api/compress'
  if (options.width) form.append('width', String(options.width))
  if (options.height) form.append('height', String(options.height))

  const res = await fetch(`${API_BASE}${endpoint}`, { method: 'POST', body: form })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `服务器错误 ${res.status}`)
  }

  const blob = await res.blob()
  const originalSize = Number(res.headers.get('X-Original-Size') ?? file.size)
  const outputSize = Number(res.headers.get('X-Output-Size') ?? blob.size)
  const disposition = res.headers.get('Content-Disposition') ?? ''
  const match = disposition.match(/filename="?([^";]+)"?/)
  const fileName = match ? decodeURIComponent(match[1]) : `output.${extForFormat(options.format)}`

  return {
    blob,
    originalSize,
    outputSize,
    previewUrl: URL.createObjectURL(blob),
    fileName,
  }
}

export async function processImage(file: File, options: ProcessOptions): Promise<ProcessResult> {
  if (options.mode === 'local') return processImageLocal(file, options)
  return processImageServer(file, options)
}
