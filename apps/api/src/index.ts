import { SIZE_PRESETS } from './config'
import { errorResponse, json } from './utils'
import { handleCompress, handleInfo, handleResize } from './routes/image'

const PORT = Number(process.env.PORT ?? 3001)
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? '*'

function corsHeaders(): HeadersInit {
  return {
    'Access-Control-Allow-Origin': CORS_ORIGIN,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

function withCors(res: Response): Response {
  const headers = new Headers(res.headers)
  for (const [k, v] of Object.entries(corsHeaders())) headers.set(k, v)
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
}

async function router(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const path = url.pathname

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() })
  }

  if (req.method === 'GET' && path === '/health') {
    return json({ ok: true, service: 'pixlite-api' })
  }

  if (req.method === 'GET' && path === '/api/presets') {
    return json({ presets: SIZE_PRESETS })
  }

  if (req.method === 'POST' && path === '/api/compress') {
    return await handleCompress(req)
  }

  if (req.method === 'POST' && path === '/api/resize') {
    return await handleResize(req)
  }

  if (req.method === 'POST' && path === '/api/info') {
    return await handleInfo(req)
  }

  return json({ error: 'Not Found' }, 404)
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    try {
      return withCors(await router(req))
    } catch (err) {
      return withCors(errorResponse(err))
    }
  },
})

console.log(`PixLite API running at http://localhost:${server.port}`)
