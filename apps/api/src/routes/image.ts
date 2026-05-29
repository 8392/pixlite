import sharp from 'sharp'
import { parseOptionalInt, parseQuality, readImageFromRequest } from '../utils'

export async function handleCompress(req: Request): Promise<Response> {
  const { buffer, mime, name, form } = await readImageFromRequest(req)
  const quality = parseQuality(form.get('quality'), 80)
  const format = String(form.get('format') ?? 'jpeg').toLowerCase()

  let pipeline = sharp(buffer).rotate()

  if (format === 'png') {
    pipeline = pipeline.png({ compressionLevel: Math.round((100 - quality) / 10) })
  } else if (format === 'webp') {
    pipeline = pipeline.webp({ quality })
  } else {
    pipeline = pipeline.jpeg({ quality, mozjpeg: true })
  }

  const output = await pipeline.toBuffer()
  const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg'
  const base = name.replace(/\.[^.]+$/, '')

  return new Response(output, {
    headers: {
      'Content-Type': mime.startsWith('image/') ? `image/${ext === 'jpg' ? 'jpeg' : ext}` : 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(`${base}-compressed.${ext}`)}"`,
      'X-Original-Size': String(buffer.byteLength),
      'X-Output-Size': String(output.byteLength),
    },
  })
}

export async function handleResize(req: Request): Promise<Response> {
  const { buffer, name, form } = await readImageFromRequest(req)
  const width = parseOptionalInt(form.get('width'))
  const height = parseOptionalInt(form.get('height'))
  const quality = parseQuality(form.get('quality'), 85)
  const fit = String(form.get('fit') ?? 'cover')

  if (!width && !height) {
    return Response.json({ error: '请提供 width 或 height' }, { status: 400 })
  }

  const fitMode = ['cover', 'contain', 'fill', 'inside', 'outside'].includes(fit)
    ? (fit as keyof sharp.FitEnum)
    : 'cover'

  const output = await sharp(buffer)
    .rotate()
    .resize({ width, height, fit: fitMode, withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer()

  const base = name.replace(/\.[^.]+$/, '')

  return new Response(output, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(`${base}-resized.jpg`)}"`,
      'X-Original-Size': String(buffer.byteLength),
      'X-Output-Size': String(output.byteLength),
      'X-Width': String(width ?? ''),
      'X-Height': String(height ?? ''),
    },
  })
}

export async function handleInfo(req: Request): Promise<Response> {
  const { buffer } = await readImageFromRequest(req)
  const meta = await sharp(buffer).metadata()

  return Response.json({
    width: meta.width,
    height: meta.height,
    format: meta.format,
    size: buffer.byteLength,
    hasAlpha: meta.hasAlpha,
  })
}
