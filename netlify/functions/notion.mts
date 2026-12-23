import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// Pasar comentarios compartidos a Notion: crea una base de datos con las columnas del CSV,
// una fila por comentario, con su captura y sus respuestas adentro. Si en la página elegida
// ya hay una base de Coméntalo, suma ahí los que falten.
//  GET /api/notion/status    dice si la conexión está configurada (para mostrar o no el botón)
//  GET /api/notion/start     manda a Notion para que la persona autorice (?k=c|p&id=…&lang=es|en)
//  GET /api/notion/callback  vuelve de Notion, crea la base y la abre
//  POST /api/notion/rows     carga las filas por tandas, ya con la base abierta (la llama este mismo archivo)
//
// Necesita las variables NOTION_CLIENT_ID y NOTION_CLIENT_SECRET en Netlify.
// No se guarda nada de Notion: el permiso se usa una vez y se descarta.

const API = "https://api.notion.com/v1"
const VERSION = "2026-03-11"
const COOKIE = "comentalo_notion"
const ID_RE = /^[a-z0-9]{6,20}$/
const MEDIA_RE = /^\/api\/media\/[a-z0-9]{12}\.(webp|jpg|png|gif|webm|mp4|mov)$/
const VIDEO_RE = /\.(webm|mp4|mov)$/

const creds = () => ({ id: (process.env.NOTION_CLIENT_ID || "").trim(), secret: (process.env.NOTION_CLIENT_SECRET || "").trim() })
const redirect = (url: string, cookie: string) =>
  new Response(null, { status: 302, headers: { location: url, "set-cookie": cookie, "cache-control": "no-store", "referrer-policy": "no-referrer" } })
// Una cookie por intento: así se puede tener más de una autorización abierta a la vez
const cookieFor = (state: string, value: string, age: number) => `${COOKIE}_${state}=${value}; Path=/api/notion; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`

const TEXTS = {
  es: { db: "Comentarios de Coméntalo", video: "Ver el video", shot: "Ver la captura", someone: "Alguien", comment: "Comentario", col: { title: "Comentario", n: "N°", status: "Estado", type: "Tipo", author: "Autor", date: "Fecha", target: "Sobre", shots: "Capturas", replies: "Respuestas", page: "Página", link: "Ver en la página", os: "Sistema", browser: "Navegador", window: "Ventana", screen: "Pantalla" },
    status: { open: "Abierto", progress: "En curso", wontfix: "No se hace", resolved: "Resuelto" }, type: { bug: "Error", change: "Cambio", copy: "Texto", idea: "Idea" } },
  en: { db: "Coméntalo comments", video: "View the video", shot: "View the screenshot", someone: "Someone", comment: "Comment", col: { title: "Comment", n: "No.", status: "Status", type: "Type", author: "Author", date: "Date", target: "On", shots: "Screenshots", replies: "Replies", page: "Page", link: "View on the page", os: "System", browser: "Browser", window: "Window", screen: "Screen" },
    status: { open: "Open", progress: "In progress", wontfix: "Won’t do", resolved: "Resolved" }, type: { bug: "Bug", change: "Change", copy: "Copy", idea: "Idea" } },
} as const
type Lang = keyof typeof TEXTS

// Notion acepta hasta 2000 caracteres por fragmento de texto
function rich(text: string, opts: { link?: string; gray?: boolean; bold?: boolean } = {}) {
  const out: any[] = []
  const chars = Array.from(String(text))
  for (let i = 0; i < chars.length; i += 1000) {
    out.push({
      type: "text",
      text: { content: chars.slice(i, i + 1000).join(""), ...(opts.link ? { link: { url: opts.link } } : {}) },
      annotations: { bold: !!opts.bold, ...(opts.gray ? { color: "gray" } : {}) },
    })
  }
  return out
}
const block = (type: string, value: any) => ({ object: "block", type, [type]: value })
const para = (...parts: any[]) => block("paragraph", { rich_text: parts.flat() })

function mediaBlocks(c: any, origin: string, back: string, T: any) {
  return (c.images || []).map((src: string) => {
    if (typeof src === "string" && MEDIA_RE.test(src)) {
      const url = origin + src
      return VIDEO_RE.test(src) ? para(rich(T.video, { link: url })) : block("image", { type: "external", external: { url } })
    }
    return para(rich(T.shot, { link: back }))
  })
}

const COLORS: Record<string, string> = { open: "blue", progress: "yellow", wontfix: "gray", resolved: "green", bug: "red", change: "blue", copy: "purple", idea: "orange" }
const statusOf = (th: any) => (th.resolved ? "resolved" : ["progress", "wontfix", "resolved"].includes(th.status) ? th.status : "open")
const targetOf = (th: any) => th.quote?.text || String(th.target || "").split(" · ")[0]
const dateText = (ts: number, lang: Lang) =>
  new Date(ts || Date.now()).toLocaleDateString(lang === "es" ? "es-AR" : "en-US", { day: "numeric", month: "short", year: "numeric" })
const linkOf = (th: any, id: string) => `${String(th.url).split("#")[0]}#comentalo=${id}`
const images = (c: any, origin: string) => (c.images || []).filter((x: string) => MEDIA_RE.test(x) && !VIDEO_RE.test(x)).map((x: string) => origin + x)

// Contenido de un comentario: cita, texto entero si no entró en el título, capturas y respuestas
function threadBlocks(th: any, whole: boolean, origin: string, back: string, lang: Lang) {
  const T: any = TEXTS[lang]
  const [c, ...replies] = th.comments
  const out: any[] = []
  if (th.quote?.text) out.push(block("quote", { rich_text: rich(th.quote.text) }))
  if (whole && c.text) out.push(para(rich(c.text)))
  out.push(...mediaBlocks(c, origin, back, T))
  for (const x of replies) {
    out.push(para(rich(`${x.author || T.someone}: `, { bold: true }), rich(x.text || ""), rich(` · ${dateText(x.createdAt, lang)}`, { gray: true })))
    out.push(...mediaBlocks(x, origin, back, T))
  }
  return out
}
const titleOf = (th: any, T: any) => {
  const text = String(th.comments[0].text || "").trim().replace(/\s+/g, " ")
  const chars = Array.from(text)
  return { text: chars.length > 200 ? chars.slice(0, 199).join("") + "…" : text || T.comment, cut: chars.length > 200 || /\n/.test(String(th.comments[0].text || "").trim()) }
}

export function buildDatabase(lang: Lang) {
  const T: any = TEXTS[lang]
  const options = (names: any) => Object.entries(names).map(([k, name]) => ({ name, color: COLORS[k] }))
  return {
    title: rich(T.db),
    icon: { type: "emoji", emoji: "💬" },
    initial_data_source: {
      properties: {
        [T.col.title]: { title: {} },
        [T.col.n]: { number: { format: "number" } },
        [T.col.status]: { select: { options: options(T.status) } },
        [T.col.type]: { select: { options: options(T.type) } },
        [T.col.author]: { rich_text: {} },
        [T.col.date]: { date: {} },
        [T.col.target]: { rich_text: {} },
        [T.col.shots]: { files: {} },
        [T.col.replies]: { number: { format: "number" } },
        [T.col.page]: { url: {} },
        [T.col.link]: { url: {} },
        [T.col.os]: { rich_text: {} },
        [T.col.browser]: { rich_text: {} },
        [T.col.window]: { rich_text: {} },
        [T.col.screen]: { rich_text: {} },
      },
    },
  }
}
export function buildRow(th: any, origin: string, lang: Lang) {
  const T: any = TEXTS[lang]
  const c = th.comments[0]
  const t = titleOf(th, T)
  const shots = images(c, origin)
  const e = c.env || {}
  return {
    // La primera captura va de portada: así se ve en la vista de galería
    ...(shots.length ? { cover: { type: "external", external: { url: shots[0] } } } : {}),
    properties: {
      [T.col.title]: { title: rich(t.text) },
      [T.col.n]: { number: Number(th.n) || null },
      [T.col.status]: { select: { name: T.status[statusOf(th)] } },
      [T.col.type]: { select: T.type[th.type] ? { name: T.type[th.type] } : null },
      [T.col.author]: { rich_text: rich(c.author || T.someone) },
      [T.col.date]: { date: { start: new Date(c.createdAt || Date.now()).toISOString() } },
      [T.col.target]: { rich_text: rich(targetOf(th)) },
      [T.col.shots]: { files: shots.map((url: string, i: number) => ({ type: "external", name: `${i + 1}.${url.split(".").pop()}`, external: { url } })) },
      [T.col.replies]: { number: th.comments.length - 1 },
      [T.col.page]: { url: String(th.url) },
      [T.col.link]: { url: linkOf(th, th.id) },
      [T.col.os]: { rich_text: rich(e.os || "") },
      [T.col.browser]: { rich_text: rich(e.browser || "") },
      [T.col.window]: { rich_text: rich(e.vw && e.vh ? `${e.vw} × ${e.vh}` : "") },
      [T.col.screen]: { rich_text: rich(e.sw && e.sh ? `${e.sw} × ${e.sh}${e.dpr && e.dpr !== 1 ? ` @${e.dpr}x` : ""}` : "") },
    },
    blocks: threadBlocks(th, t.cut, origin, `${origin}/c/${th.id}`, lang),
  }
}

async function loadShared(kind: string, id: string) {
  const s = getStore({ name: "shared-comments", consistency: "strong" })
  const data: any = await s.get(`${kind}/${id}`, { type: "json" })
  if (!data) return null
  if (kind === "c") return { ...data, threads: [{ ...data, id }] }
  const threads = (await Promise.all((data.items || []).map((cid: string) => s.get(`c/${cid}`, { type: "json" }).then((x: any) => x && { ...x, id: cid }).catch(() => null))))
    .filter(Boolean)
    .sort((a: any, b: any) => a.n - b.n)
  return threads.length ? { ...data, threads } : null
}

async function notion(path: string, method: string, auth: string, body?: any) {
  for (let i = 0; ; i++) {
    const res = await fetch(API + path, {
      method,
      headers: { authorization: auth, "content-type": "application/json", accept: "application/json", "notion-version": VERSION },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
    const out: any = await res.json().catch(() => ({}))
    if (res.ok) return out
    // Notion limita los pedidos por segundo: esperar lo que pide y reintentar
    if (res.status === 429 && i < 4) {
      await new Promise((ok) => setTimeout(ok, Math.min(5, Number(res.headers.get("retry-after")) || 1) * 1000))
      continue
    }
    throw new Error(`Notion ${path.split("/")[1]} ${res.status} ${out.code || out.error || ""}`)
  }
}
const WORKSPACE = { type: "workspace", workspace: true }

// Notion obliga a elegir páginas al autorizar: si se eligió una sola, el contenido va adentro.
// Si se eligieron varias (o la búsqueda todavía no la encuentra), queda suelto en Privado
async function chooseParent(auth: string, template: string | null) {
  // Eligió la plantilla de Coméntalo: Notion ya le creó una página nueva y la base va ahí
  if (template) return { type: "page_id", page_id: template }
  try {
    const found = (await notion("/search", "POST", auth, { filter: { property: "object", value: "page" }, page_size: 100 })).results || []
    const ids = new Set(found.map((x: any) => x.id))
    const roots = found.filter((x: any) => x.parent?.type === "workspace" || (x.parent?.type === "page_id" && !ids.has(x.parent.page_id)))
    return roots.length === 1 ? { type: "page_id", page_id: roots[0].id } : WORKSPACE
  } catch {
    return WORKSPACE
  }
}

// Notion acepta de a 100 bloques
async function createPage(auth: string, body: any, blocks: any[]) {
  const page = await notion("/pages", "POST", auth, { ...body, children: blocks.slice(0, 100) })
  for (let i = 100; i < blocks.length; i += 100) await notion(`/blocks/${page.id}/children`, "PATCH", auth, { children: blocks.slice(i, i + 100) })
  return page
}

// En qué idioma están las columnas, si es una base de Coméntalo
function langOf(source: any): Lang | null {
  const props = source?.properties || {}
  return (Object.keys(TEXTS) as Lang[]).find((l) => Object.entries(buildDatabase(l).initial_data_source.properties).every(([name, def]) => props[name] && Object.keys(def as any)[0] === props[name].type)) || null
}

// Busca una base de Coméntalo en la página elegida, o la base misma si fue lo que se eligió
async function findDatabase(auth: string, parent: any) {
  try {
    let ids: string[]
    if (parent.page_id) {
      const blocks = (await notion(`/blocks/${parent.page_id}/children?page_size=100`, "GET", auth)).results || []
      ids = blocks.filter((b: any) => b.type === "child_database").map((b: any) => b.id)
    } else {
      const found = (await notion("/search", "POST", auth, { filter: { property: "object", value: "data_source" }, page_size: 100 })).results || []
      const ours = found.filter(langOf)
      // Con más de una no se puede saber cuál es: se crea una nueva
      ids = ours.length === 1 && ours[0].parent?.database_id ? [ours[0].parent.database_id] : []
    }
    for (const id of ids.slice(0, 10)) {
      const db = await notion(`/databases/${id}`, "GET", auth)
      const source = db.data_sources?.[0]?.id && (await notion(`/data_sources/${db.data_sources[0].id}`, "GET", auth))
      const lang = langOf(source)
      if (lang) return { url: db.url, source: source.id, lang }
    }
  } catch {}
  return null
}

// Los comentarios que ya están en la base no se repiten
async function missing(auth: string, source: string, lang: Lang, threads: any[]) {
  const name = TEXTS[lang].col.link
  const have = new Set<string>()
  for (let i = 0; i < threads.length; i += 50) {
    const or = threads.slice(i, i + 50).map((th) => ({ property: name, url: { equals: linkOf(th, th.id) } }))
    const res = await notion(`/data_sources/${source}/query`, "POST", auth, { filter: { or }, page_size: 100 })
    for (const row of res.results || []) have.add(row.properties?.[name]?.url)
  }
  return threads.filter((th) => !have.has(linkOf(th, th.id)))
}

async function prepareDatabase(auth: string, parent: any, data: any, lang: Lang) {
  let url = ""
  let source = ""
  let threads: any[] = data.threads
  const found = await findDatabase(auth, parent)
  if (found) {
    ;({ url, source, lang } = found)
    threads = await missing(auth, source, lang, threads)
  } else {
    const spec = buildDatabase(lang)
    let db: any
    for (let i = 0; !db; i++) {
      try {
        db = await notion("/databases", "POST", auth, { ...spec, parent })
      } catch (e) {
        const msg = (e as Error).message
        if (parent.page_id && / 404 /.test(msg) && i < 3) {
          // La copia de la plantilla puede tardar un instante en quedar disponible
          await new Promise((ok) => setTimeout(ok, 1000))
        } else if (parent === WORKSPACE && / (400|403) /.test(msg)) {
          // Si el espacio no deja crear la base suelta, va adentro de una página privada
          const page = await createPage(auth, { parent: WORKSPACE, icon: spec.icon, properties: { title: { title: spec.title } } }, [])
          url = page.url
          parent = { type: "page_id", page_id: page.id }
        } else throw e
      }
    }
    url ||= db.url
    source = db.data_sources[0].id
  }
  return { url, source, lang, ids: threads.map((th: any) => th.id as string) }
}

// Netlify corta las funciones a los 10 segundos y Notion es lento: las filas se cargan en
// llamadas aparte, cada una sigue donde quedó la anterior. No se espera la respuesta
async function continueRows(origin: string, job: any) {
  const call = fetch(`${origin}/api/notion/rows`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(job) }).catch((e) => console.error("notion rows:", e.message))
  await Promise.race([call, new Promise((ok) => setTimeout(ok, 800))])
}
const revoke = (token: string) => {
  const { id, secret } = creds()
  return notion("/oauth/revoke", "POST", `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, { token }).catch(() => {})
}

async function rows(req: Request, origin: string) {
  const started = Date.now()
  const { token, kind, id, lang, source, ids } = await req.json().catch(() => ({}))
  if (typeof token !== "string" || !/^[cp]$/.test(kind) || !ID_RE.test(id) || !(lang in TEXTS) || !/^[a-z0-9-]{2,40}$/i.test(source) || !Array.isArray(ids)) return new Response("Pedido inválido", { status: 400 })
  let left: string[] = ids
  try {
    const data = await loadShared(kind, id)
    if (!data) left = []
    while (left.length && Date.now() - started < 5000) {
      const batch = left.slice(0, 3)
      await Promise.all(
        batch.map((tid) => {
          const th = data.threads.find((x: any) => x.id === tid)
          if (!th) return
          const { blocks, ...row } = buildRow(th, origin, lang)
          return createPage(`Bearer ${token}`, { parent: { type: "data_source_id", data_source_id: source }, ...row }, blocks)
        }),
      )
      left = left.slice(3)
    }
  } catch (e) {
    // Lo que falte se completa volviendo a exportar: no repite los que ya están
    console.error("notion rows:", (e as Error).message, `faltaron ${left.length}`)
    left = []
  }
  if (left.length) await continueRows(origin, { token, kind, id, lang, source, ids: left })
  else await revoke(token)
  return new Response(null, { status: 204 })
}

function start(url: URL) {
  const { id: client } = creds()
  const kind = url.searchParams.get("k") || ""
  const id = url.searchParams.get("id") || ""
  const lang = url.searchParams.get("lang") === "es" ? "es" : "en"
  if (!/^[cp]$/.test(kind) || !ID_RE.test(id)) return new Response("Link inválido", { status: 400 })
  // El state viaja también en una cookie: al volver tienen que coincidir
  const state = crypto.randomUUID().replace(/-/g, "")
  const to = new URL(API + "/oauth/authorize")
  to.search = new URLSearchParams({ client_id: client, response_type: "code", owner: "user", redirect_uri: `${url.origin}/api/notion/callback`, state }).toString()
  return redirect(to.href, cookieFor(state, [kind, id, lang].join("."), 600))
}

async function callback(req: Request, url: URL) {
  const state = url.searchParams.get("state") || ""
  const name = `${COOKIE}_${state}=`
  const raw = /^[a-f0-9]{32}$/.test(state) ? (req.headers.get("cookie") || "").split(/;\s*/).find((x) => x.startsWith(name)) || "" : ""
  const [kind, id, lang] = raw.slice(name.length).split(".")
  // Las vueltas llevan siempre un parámetro propio: si no, Netlify arrastra el code y el state a la dirección
  if (!raw || !/^[cp]$/.test(kind) || !ID_RE.test(id)) return new Response(null, { status: 302, headers: { location: `${url.origin}/?notion=vencido`, "cache-control": "no-store" } })
  const clear = cookieFor(state, "", 0)
  const back = `${url.origin}/${kind}/${id}`
  const code = url.searchParams.get("code")
  // La persona canceló en Notion: vuelve sin aviso
  if (!code) return redirect(url.searchParams.get("error") === "access_denied" ? `${back}?notion=no` : `${back}?notion=error`, clear)
  const { id: client, secret } = creds()
  const basic = `Basic ${Buffer.from(`${client}:${secret}`).toString("base64")}`
  let token = ""
  try {
    const data = await loadShared(kind, id)
    if (!data) return redirect(`${back}?notion=no`, clear)
    const granted = await notion("/oauth/token", "POST", basic, { grant_type: "authorization_code", code, redirect_uri: `${url.origin}/api/notion/callback` })
    token = granted.access_token
    const auth = `Bearer ${token}`
    const l: Lang = lang === "es" ? "es" : "en"
    const parent = await chooseParent(auth, granted.duplicated_template_id || null)
    const { url: open, ids, ...job } = await prepareDatabase(auth, parent, data, l)
    if (ids.length) {
      await continueRows(url.origin, { token, kind, id, ids, ...job })
      token = "" // lo descarta la última tanda
    }
    return redirect(open, clear)
  } catch (e) {
    console.error("notion:", (e as Error).message)
    return redirect(`${back}?notion=error`, clear)
  } finally {
    if (token) await revoke(token)
  }
}

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url)
  const { id, secret } = creds()
  const on = !!(id && secret)
  if (url.pathname.endsWith("/status")) return Response.json({ on }, { headers: { "cache-control": "no-store" } })
  if (!on) return new Response("No disponible", { status: 404 })
  if (url.pathname.endsWith("/rows")) return req.method === "POST" ? rows(req, url.origin) : new Response("No permitido", { status: 405 })
  if (url.pathname.endsWith("/start")) return start(url)
  return callback(req, url)
}

export const config: Config = {
  path: ["/api/notion/status", "/api/notion/start", "/api/notion/callback", "/api/notion/rows"],
  method: ["GET", "POST"],
}
