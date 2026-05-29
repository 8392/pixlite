import { ALLOWED_MIME, MAX_FILE_SIZE } from './config'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function readImageFromForm(form: FormData): Promise<{ buffer: Buffer; mime: string; name: string }> {
  const file = form.get('file')

  if (!(file instanceof File)) {
    throw new ApiError('缺少 file 字段')
  }

  if (!ALLOWED_MIME.has(file.type)) {
    throw new ApiError(`不支持的格式: ${file.type || 'unknown'}`)
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError(`文件过大，最大 ${MAX_FILE_SIZE / 1024 / 1024} MB`)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  return { buffer, mime: file.type, name: file.name }
}

export async function readImageFromRequest(req: Request): Promise<{ buffer: Buffer; mime: string; name: string; form: FormData }> {
  const contentType = req.headers.get('content-type') ?? ''

  if (!contentType.includes('multipart/form-data')) {
    throw new ApiError('请使用 multipart/form-data 上传图片')
  }

  const form = await req.formData()
  const image = await readImageFromForm(form)
  return { ...image, form }
}

export function parseQuality(value: FormDataEntryValue | null, fallback = 80): number {
  if (value == null || value === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(100, Math.max(1, Math.round(n)))
}

export function parseOptionalInt(value: FormDataEntryValue | null): number | undefined {
  if (value == null || value === '') return undefined
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return undefined
  return Math.round(n)
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status })
}

export function errorResponse(err: unknown): Response {
  if (err instanceof ApiError) {
    return json({ error: err.message }, err.status)
  }
  console.error(err)
  return json({ error: '服务器内部错误' }, 500)
}
