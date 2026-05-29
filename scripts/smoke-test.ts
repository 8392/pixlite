/**
 * Quick integration smoke test — run: bun scripts/smoke-test.ts
 */
const API = process.env.API_URL ?? 'http://localhost:3001'

async function main() {
  // health
  const health = await fetch(`${API}/health`)
  if (!health.ok) throw new Error(`health failed: ${health.status}`)
  const healthJson = await health.json()
  console.log('✓ GET /health', healthJson)

  // presets
  const presets = await fetch(`${API}/api/presets`)
  const presetsJson = await presets.json()
  console.log(`✓ GET /api/presets (${presetsJson.presets.length} presets)`)

  // create tiny 100x100 red PNG via sharp-less canvas in bun
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
  const bytes = Buffer.from(pngBase64, 'base64')
  const blob = new Blob([bytes], { type: 'image/png' })
  const form = new FormData()
  form.append('file', blob, 'test.png')
  form.append('quality', '70')
  form.append('format', 'jpeg')

  const compress = await fetch(`${API}/api/compress`, { method: 'POST', body: form })
  if (!compress.ok) {
    const err = await compress.text()
    throw new Error(`compress failed: ${compress.status} ${err}`)
  }
  const out = Buffer.from(await compress.arrayBuffer())
  const orig = compress.headers.get('X-Original-Size')
  const output = compress.headers.get('X-Output-Size')
  console.log(`✓ POST /api/compress (${orig} B → ${output} B, body ${out.byteLength} B)`)

  // resize
  const form2 = new FormData()
  form2.append('file', blob, 'test.png')
  form2.append('width', '200')
  form2.append('height', '200')
  form2.append('quality', '85')

  const resize = await fetch(`${API}/api/resize`, { method: 'POST', body: form2 })
  if (!resize.ok) throw new Error(`resize failed: ${resize.status}`)
  const resized = Buffer.from(await resize.arrayBuffer())
  console.log(`✓ POST /api/resize (output ${resized.byteLength} B)`)

  console.log('\nAll smoke tests passed.')
}

main().catch((e) => {
  console.error('✗', e.message)
  process.exit(1)
})
