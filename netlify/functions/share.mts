import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// Comentarios compartidos desde la extensión Comentalo.
//  POST   /api/share        crea o actualiza un comentario compartido
//  GET    /api/c/:id        devuelve el comentario (público, solo lectura)
//  DELETE /api/c/:id        deja de compartir (requiere el token de quien lo compartió)

const store = () => getStore({ name: "shared-comments", consistency: "strong" })

const MAX_COMMENTS = 200
const MAX_TEXT = 5000
const MAX_IMAGES_PER_COMMENT = 6
const IMAGE_RE = /^data:image\/(webp|jpeg|png|gif);base64,[A-Za-z0-9+/=]+$/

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
      ? c.images.filter((s: unknown) => typeof s === "string" && IMAGE_RE.test(s)).slice(0, MAX_IMAGES_PER_COMMENT)
      : [],
    createdAt: num(c?.createdAt) || Date.now(),
  }))
  if (!comments.some((c: any) => c.text || c.images.length)) return null
  return {
    n: Math.max(1, Math.floor(num(t.n)) || 1),
    url,
    title: str(t.title, 300),
    resolved: !!t.resolved,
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

async function handleShare(req: Request) {
  let body: any
  try {
    body = await req.json()
  } catch {
    return json({ error: "El comentario es demasiado grande o no es válido." }, 400)
  }
  const thread = cleanThread(body?.thread)
  if (!thread) return json({ error: "El comentario no es válido." }, 400)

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
    return json({ ok: true })
  }

  const { tokenHash, ...pub } = data
  return json(pub)
}

export default async (req: Request, context: Context) => {
  if (context.params.id) return handleComment(req, context.params.id)
  if (req.method === "POST") return handleShare(req)
  return json({ error: "Método no permitido." }, 405)
}

export const config: Config = {
  path: ["/api/share", "/api/c/:id"],
  method: ["GET", "POST", "DELETE"],
}
