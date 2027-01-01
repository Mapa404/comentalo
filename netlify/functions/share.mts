import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// Comentarios compartidos desde la extensión Comentalo.
//  POST   /api/share        crea o actualiza un comentario compartido
//  GET    /api/c/:id        devuelve el comentario (público, solo lectura)
//  DELETE /api/c/:id        deja de compartir (requiere el token de quien lo compartió)
//  POST   /api/media        sube un adjunto (imagen, GIF o video corto) y devuelve su ruta
//  GET    /api/media/:file  devuelve el adjunto
//  POST   /api/page         comparte todos los comentarios de una página (lista de comentarios ya compartidos)
//  GET    /api/p/:pid       devuelve la página con todos sus comentarios
//  DELETE /api/p/:pid       deja de compartir la página (requiere el token)

const store = () => getStore({ name: "shared-comments", consistency: "strong" })

const MAX_COMMENTS = 200
const MAX_TEXT = 5000
const MAX_IMAGES_PER_COMMENT = 6
// Adjuntos: rutas de /api/media (nuevo) o imágenes inline (comentarios compartidos con la versión 2.0)
const MEDIA_PATH_RE = /^\/api\/media\/[a-z0-9]{12}\.(webp|jpg|png|gif|webm|mp4|mov)$/
const IMAGE_RE = /^data:image\/(webp|jpeg|png|gif);base64,[A-Za-z0-9+/=]+$/
const isMedia = (s: unknown) => typeof s === "string" && (MEDIA_PATH_RE.test(s) || (s.length < 3_000_000 && IMAGE_RE.test(s)))

const media = () => getStore({ name: "shared-media", consistency: "strong" })
const MAX_MEDIA_BYTES = Math.floor(4.4 * 1024 * 1024)
const MEDIA_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "video/webm": "webm",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
}
const EXT_TYPES = Object.fromEntries(Object.entries(MEDIA_TYPES).map(([t, e]) => [e, t]))

export async function handleUpload(req: Request) {
  const type = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase()
  const ext = MEDIA_TYPES[type]
  if (!ext) return json({ error: "Ese tipo de archivo no se puede compartir." }, 415)
  const buf = await req.arrayBuffer()
  if (!buf.byteLength) return json({ error: "El archivo está vacío." }, 400)
  if (buf.byteLength > MAX_MEDIA_BYTES) return json({ error: "El archivo es demasiado grande para compartir (máximo 4 MB)." }, 413)
  for (let i = 0; i < 5; i++) {
    const file = `${randomId(12)}.${ext}`
    const { modified } = await media().set(`m/${file}`, buf, { metadata: { type, size: buf.byteLength }, onlyIfNew: true })
    if (modified) return json({ path: `/api/media/${file}` }, 201)
  }
  return json({ error: "No se pudo guardar el archivo." }, 500)
}

async function handleMedia(req: Request, file: string) {
  if (!/^[a-z0-9]{12}\.(webp|jpg|png|gif|webm|mp4|mov)$/.test(file)) return new Response("No encontrado", { status: 404 })
  const data = await media().get(`m/${file}`, { type: "arrayBuffer" })
  if (!data) return new Response("No encontrado", { status: 404 })
  const type = EXT_TYPES[file.split(".").pop() as string]
  const total = data.byteLength
  const headers: Record<string, string> = {
    "content-type": type,
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
    "access-control-allow-origin": "*",
  }
  // Rangos de bytes: Safari los necesita para reproducir videos
  const range = req.headers.get("range")
  const m = range && range.match(/^bytes=(\d*)-(\d*)$/)
  if (m && (m[1] || m[2])) {
    let start = m[1] ? parseInt(m[1], 10) : total - parseInt(m[2], 10)
    let end = m[1] && m[2] ? parseInt(m[2], 10) : total - 1
    start = Math.max(0, start)
    end = Math.min(total - 1, end)
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } })
    return new Response(data.slice(start, end + 1), {
      status: 206,
      headers: { ...headers, "content-range": `bytes ${start}-${end}/${total}`, "content-length": String(end - start + 1) },
    })
  }
  return new Response(data, { headers: { ...headers, "content-length": String(total) } })
}

async function deleteMediaOf(data: any) {
  const files = new Set<string>()
  for (const c of data?.comments || []) for (const src of c.images || []) if (MEDIA_PATH_RE.test(src)) files.add(src.split("/").pop())
  await Promise.all([...files].map((f) => media().delete(`m/${f}`).catch(() => {})))
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  })

function randomId(len: number) {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789"
  const bytes = crypto.getRandomValues(new Uint8Array(len))
  return Array.from(bytes, (b) => abc[b % abc.length]).join("")
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("")
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "")
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0)

const STATUSES = ["open", "progress", "wontfix", "resolved"]
const TYPES = ["bug", "change", "copy", "idea"]
function cleanEnv(e: any) {
  if (!e || typeof e !== "object") return null
  const size = (v: any) => {
    const n = Math.round(num(v))
    return n > 0 && n < 100000 ? n : 0
  }
  const out: any = {
    os: str(e.os, 40),
    browser: str(e.browser, 40),
    vw: size(e.vw),
    vh: size(e.vh),
    sw: size(e.sw),
    sh: size(e.sh),
    dpr: Math.min(10, Math.max(0, Math.round(num(e.dpr) * 100) / 100)),
  }
  for (const k of Object.keys(out)) if (!out[k]) delete out[k]
  return Object.keys(out).length ? out : null
}

function cleanThread(t: any) {
  if (!t || typeof t !== "object" || !Array.isArray(t.comments) || !t.comments.length) return null
  let url: string
  try {
    const u = new URL(str(t.url, 2000))
    if (u.protocol !== "http:" && u.protocol !== "https:") return null
    url = u.href
  } catch {
    return null
  }
  const comments = t.comments.slice(0, MAX_COMMENTS).map((c: any) => ({
    author: str(c?.author, 60) || "Alguien",
    text: str(c?.text, MAX_TEXT),
    images: Array.isArray(c?.images)
      ? c.images.filter(isMedia).slice(0, MAX_IMAGES_PER_COMMENT)
      : [],
    createdAt: num(c?.createdAt) || Date.now(),
    ...(cleanEnv(c?.env) ? { env: cleanEnv(c?.env) } : {}),
  }))
  if (!comments.some((c: any) => c.text || c.images.length)) return null
  const q = t.quote && typeof t.quote === "object" ? t.quote : null
  return {
    n: Math.max(1, Math.floor(num(t.n)) || 1),
    url,
    title: str(t.title, 300),
    resolved: !!t.resolved || t.status === "resolved",
    ...(STATUSES.includes(t.status) ? { status: t.status } : {}),
    ...(TYPES.includes(t.type) ? { type: t.type } : {}),
    ...(q && str(q.text, 1000) ? { quote: { text: str(q.text, 1000), selector: str(q.selector, 2000) } } : {}),
    ...(str(t.target, 120) ? { target: str(t.target, 120) } : {}),
    pin: {
      selector: str(t.selector, 2000),
      xPct: num(t.xPct),
      yPct: num(t.yPct),
      pageX: num(t.pageX),
      pageY: num(t.pageY),
    },
    comments,
  }
}

export async function handleShare(req: Request) {
  let body: any
  try {
    body = await req.json()
  } catch {
    return json({ error: "El comentario es demasiado grande o no es válido." }, 400)
  }
  const thread = cleanThread(body?.thread)
  if (!thread) return json({ error: "El comentario no es válido." }, 400)

  // Los adjuntos tienen que existir (un archivo sin usar se borra a los 7 días)
  const files = [...new Set(thread.comments.flatMap((c: any) => c.images).map((src: string) => src.split("/").pop()))]
  const missing: string[] = []
  await Promise.all(files.map(async (f) => {
    if (!(await media().getMetadata(`m/${f}`))) missing.push(`/api/media/${f}`)
    else await media().delete(`orphan/${f}`).catch(() => {})
  }))
  if (missing.length) return json({ error: "Falta un adjunto. Probá de nuevo.", missing }, 409)

  const s = store()
  // Actualizar uno ya compartido (por ejemplo, con respuestas nuevas)
  if (typeof body.id === "string" && typeof body.token === "string") {
    const prev: any = await s.get(`c/${body.id}`, { type: "json" })
    if (prev && prev.tokenHash === (await sha256(body.token))) {
      const next = { ...prev, ...thread, updatedAt: Date.now() }
      await s.setJSON(`c/${body.id}`, next)
      return json({ id: body.id, token: body.token })
    }
  }

  // Compartir por primera vez
  for (let i = 0; i < 5; i++) {
    const id = randomId(10)
    const token = randomId(32)
    const { modified } = await s.setJSON(
      `c/${id}`,
      { id, ...thread, tokenHash: await sha256(token), sharedAt: Date.now(), updatedAt: Date.now() },
      { onlyIfNew: true }
    )
    if (modified) return json({ id, token }, 201)
  }
  return json({ error: "No se pudo generar el link. Probá de nuevo." }, 500)
}

async function handleComment(req: Request, id: string) {
  if (!/^[a-z0-9]{6,20}$/.test(id)) return json({ error: "Link inválido." }, 404)
  const s = store()
  const data: any = await s.get(`c/${id}`, { type: "json" })
  if (!data) return json({ error: "Este comentario ya no está compartido." }, 404)

  if (req.method === "DELETE") {
    const token = req.headers.get("x-comentalo-token") || ""
    if (data.tokenHash !== (await sha256(token))) return json({ error: "No autorizado." }, 403)
    await s.delete(`c/${id}`)
    await deleteMediaOf(data)
    return json({ ok: true })
  }

  const { tokenHash, ...pub } = data
  return json(pub)
}

const ID_RE = /^[a-z0-9]{6,20}$/
const MAX_PAGE_ITEMS = 200

export async function handlePageShare(req: Request) {
  let body: any
  try { body = await req.json() } catch { return json({ error: "No válido." }, 400) }
  let url: string
  try {
    const u = new URL(str(body?.url, 2000))
    if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error()
    url = u.href
  } catch { return json({ error: "La dirección de la página no es válida." }, 400) }
  const items = Array.isArray(body?.items) ? [...new Set(body.items.filter((x: unknown) => typeof x === "string" && ID_RE.test(x)))].slice(0, MAX_PAGE_ITEMS) : []
  if (!items.length) return json({ error: "No hay comentarios para compartir." }, 400)
  const page = { url, title: str(body?.title, 300), items }
  const s = store()
  if (typeof body.id === "string" && ID_RE.test(body.id) && typeof body.token === "string") {
    const prev: any = await s.get(`p/${body.id}`, { type: "json" })
    if (prev && prev.tokenHash === (await sha256(body.token))) {
      await s.setJSON(`p/${body.id}`, { ...prev, ...page, updatedAt: Date.now() })
      return json({ id: body.id, token: body.token })
    }
  }
  for (let i = 0; i < 5; i++) {
    const id = randomId(10)
    const token = randomId(32)
    const { modified } = await s.setJSON(`p/${id}`, { id, ...page, tokenHash: await sha256(token), sharedAt: Date.now(), updatedAt: Date.now() }, { onlyIfNew: true })
    if (modified) return json({ id, token }, 201)
  }
  return json({ error: "No se pudo generar el link. Probá de nuevo." }, 500)
}

async function handlePage(req: Request, id: string) {
  if (!ID_RE.test(id)) return json({ error: "Link inválido." }, 404)
  const s = store()
  const data: any = await s.get(`p/${id}`, { type: "json" })
  if (!data) return json({ error: "Estos comentarios ya no están compartidos." }, 404)
  if (req.method === "DELETE") {
    const token = req.headers.get("x-comentalo-token") || ""
    if (data.tokenHash !== (await sha256(token))) return json({ error: "No autorizado." }, 403)
    await s.delete(`p/${id}`)
    return json({ ok: true })
  }
  const threads = (await Promise.all((data.items || []).map((cid: string) => s.get(`c/${cid}`, { type: "json" }).catch(() => null))))
    .filter(Boolean)
    .map(({ tokenHash, ...pub }: any) => pub)
    .sort((a: any, b: any) => a.n - b.n)
  const { tokenHash, items, ...pub } = data
  return json({ ...pub, threads })
}

export default async (req: Request, context: Context) => {
  if (context.params.pid) return handlePage(req, context.params.pid)
  if (new URL(req.url).pathname === "/api/page") {
    return req.method === "POST" ? handlePageShare(req) : json({ error: "Método no permitido." }, 405)
  }
  if (context.params.file) return handleMedia(req, context.params.file)
  if (new URL(req.url).pathname === "/api/media") {
    return req.method === "POST" ? handleUpload(req) : json({ error: "Método no permitido." }, 405)
  }
  if (context.params.id) return handleComment(req, context.params.id)
  if (req.method === "POST") return handleShare(req)
  return json({ error: "Método no permitido." }, 405)
}

export const config: Config = {
  // Las escrituras (compartir, subir adjuntos) van por share-write.mts, que tiene límite por IP
  path: ["/api/c/:id", "/api/media/:file", "/api/p/:pid"],
  method: ["GET", "DELETE"],
}
