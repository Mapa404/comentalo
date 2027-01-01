import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Coméntalo for Teams (prueba cerrada): personas, menciones, respuestas y avisos.
//  POST   /api/teams/login/code                 pide un código por mail (nombre, mail y código de acceso)
//  POST   /api/teams/login                      entra con el mail y el código que llegó por mail
//  POST   /api/teams/logout                     cierra la sesión
//  GET    /api/teams/me                         quién soy y mis contactos
//  POST   /api/teams/me                         cambia mi nombre
//  GET    /api/teams/inbox                      mis avisos y cuántos hay sin leer
//  POST   /api/teams/threads                    comparte un comentario con las personas arrobadas
//  GET    /api/teams/threads/:id                lee el hilo (con ?read=1 lo marca como leído)
//  POST   /api/teams/threads/:id/comments       responde (avisa a todos los del hilo)
//  PATCH  /api/teams/threads/:id/comments/:cid  edita un comentario propio
//  DELETE /api/teams/threads/:id/comments/:cid  borra un comentario propio
//  POST   /api/teams/threads/:id/status         resuelve, reabre o cambia el tipo
//  DELETE /api/teams/threads/:id                lo borra para todos (autor) o sale del hilo (los demás)
//
// La entrada está cerrada con la variable TEAMS_BETA_CODE: si no está configurada, nadie puede entrar.
// Además hay que probar que el mail es tuyo: se manda un código de 6 números con Resend
// (variables RESEND_API_KEY y TEAMS_MAIL_FROM). Sin esas variables no se puede entrar.

const store = () => getStore({ name: "teams", consistency: "strong" })

const MAX_MEMBERS = 30
const MAX_COMMENTS = 200
const MAX_TEXT = 5000
const MAX_INBOX = 100
const SESSION_DAYS = 90
const MEDIA_PATH_RE = /^\/api\/media\/[a-z0-9]{12}\.(webp|jpg|png|gif|webm|mp4|mov)$/
const EMAIL_RE = /^[^\s@<>"'(),;:]+@[^\s@<>"'(),;:]+\.[a-z]{2,}$/i
const CID_RE = /^[a-z0-9]{6,40}$/
const TID_RE = /^[a-z0-9]{16}$/
const STATUSES = ["open", "progress", "wontfix", "resolved"]
const TYPES = ["bug", "change", "copy", "idea"]

type User = { id: string; email: string; name: string; joined: boolean; contacts: string[] }
type Comment = { id: string; authorId: string; author: string; text: string; images: string[]; createdAt: number; editedAt?: number; env?: any }
type Thread = { id: string; ownerId: string; members: string[]; comments: Comment[]; updatedAt: number; [k: string]: any }
type Item = { tid: string; unread: number; from: string; text: string; url: string; title: string; mention: boolean; at: number }

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  })

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "")
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0)
const normEmail = (v: unknown) => str(v, 254).trim().toLowerCase()

function randomId(len: number) {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789"
  return Array.from(crypto.getRandomValues(new Uint8Array(len)), (b) => abc[b % abc.length]).join("")
}
async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("")
}
// El id de cada persona sale de su mail: así se puede arrobar a alguien que todavía no entró
const uidOf = async (email: string) => (await sha256("user:" + email)).slice(0, 24)

// Lee, cambia y guarda sin pisar lo que otra persona haya guardado en el medio.
// fn devuelve el valor nuevo, o undefined para no guardar nada.
async function update<T>(key: string, fn: (prev: T | null) => T | undefined): Promise<T | null> {
  const s = store()
  for (let i = 0; i < 8; i++) {
    const cur = await s.getWithMetadata(key, { type: "json" })
    const prev = (cur ? cur.data : null) as T | null
    const next = fn(prev)
    if (next === undefined) return prev
    const { modified } = await s.setJSON(key, next, cur && cur.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })
    if (modified) return next
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)))
  }
  throw new HttpError(409, "Someone else was saving at the same time. Try again.")
}

const getUser = (id: string) => store().get(`u/${id}`, { type: "json" }) as Promise<User | null>

async function ensureUser(email: string): Promise<User> {
  const id = await uidOf(email)
  return (await update<User>(`u/${id}`, (u) => (u ? undefined : { id, email, name: email.split("@")[0], joined: false, contacts: [] })))!
}

async function session(req: Request): Promise<{ user: User; key: string }> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")
  if (!/^[a-z0-9]{40}$/.test(token)) throw new HttpError(401, "Sign in to continue.")
  const key = `s/${await sha256(token)}`
  const s: any = await store().get(key, { type: "json" })
  if (!s || s.expiresAt < Date.now()) throw new HttpError(401, "Your session ended. Sign in again.")
  const user = await getUser(s.uid)
  if (!user) throw new HttpError(401, "Sign in to continue.")
  return { user, key }
}

async function body(req: Request): Promise<any> {
  try {
    const b = await req.json()
    if (b && typeof b === "object") return b
  } catch {}
  throw new HttpError(400, "That request isn't valid.")
}

const person = (u: User) => ({ id: u.id, name: u.name, email: u.email, joined: u.joined })
async function people(ids: string[]) {
  return (await Promise.all(ids.map(getUser))).filter(Boolean).map((u) => person(u as User))
}

// ---------- Entrar ----------
const OTP_MINUTES = 10
const OTP_TRIES = 5
const mailOn = () => !!(process.env.RESEND_API_KEY && process.env.TEAMS_MAIL_FROM)
const otpKey = async (email: string) => `o/${await sha256("otp:" + email)}`

async function checkBeta(b: any) {
  const code = process.env.TEAMS_BETA_CODE
  if (!code) throw new HttpError(503, "Coméntalo for Teams isn't open yet.")
  if ((await sha256(str(b.code, 200).trim())) !== (await sha256(code))) throw new HttpError(403, "That access code isn't right.")
}

async function sendMail(to: string, subject: string, text: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.TEAMS_MAIL_FROM, to: [to], subject, text }),
  })
  if (!r.ok) throw new HttpError(502, "We couldn't send the email. Try again in a minute.")
}

// Paso 1: nombre, mail y código de acceso → llega un código de 6 números al mail
async function loginCode(req: Request) {
  const b = await body(req)
  await checkBeta(b)
  if (!mailOn()) throw new HttpError(503, "Email sign-in isn't set up yet.")
  const email = normEmail(b.email)
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "Check your email address.")
  const name = str(b.name, 60).trim()
  if (!name) throw new HttpError(400, "Enter your name.")
  const key = await otpKey(email)
  const prev: any = await store().get(key, { type: "json" })
  if (prev && Date.now() - prev.sentAt < 60_000) throw new HttpError(429, "We just sent you a code. Wait a minute before asking for another one.")
  const otp = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0")
  await store().setJSON(key, { hash: await sha256(otp + ":" + email), name, sentAt: Date.now(), expiresAt: Date.now() + OTP_MINUTES * 60_000, tries: 0 })
  const es = b.lang === "es"
  await sendMail(
    email,
    es ? `Tu código de Coméntalo: ${otp}` : `Your Coméntalo code: ${otp}`,
    es
      ? `Hola, ${name}:\n\nTu código para entrar a Coméntalo for Teams es ${otp}. Vence en ${OTP_MINUTES} minutos.\n\nSi no lo pediste vos, ignorá este mail.`
      : `Hi ${name},\n\nYour code to sign in to Coméntalo for Teams is ${otp}. It expires in ${OTP_MINUTES} minutes.\n\nIf you didn't ask for it, ignore this email.`
  )
  return json({ sent: true })
}

// Paso 2: mail + código del mail → sesión
async function login(req: Request) {
  const b = await body(req)
  const email = normEmail(b.email)
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "Check your email address.")
  const key = await otpKey(email)
  const rec: any = await store().get(key, { type: "json" })
  if (!rec || rec.expiresAt < Date.now()) throw new HttpError(400, "That code expired. Ask for a new one.")
  if (rec.tries >= OTP_TRIES) throw new HttpError(429, "Too many tries. Ask for a new code.")
  const otp = str(b.otp, 12).replace(/\D/g, "")
  if ((await sha256(otp + ":" + email)) !== rec.hash) {
    await store().setJSON(key, { ...rec, tries: rec.tries + 1 })
    throw new HttpError(403, "That code isn't right.")
  }
  await store().delete(key)
  const name = rec.name
  const id = await uidOf(email)
  const user = (await update<User>(`u/${id}`, (u) => ({ id, email, contacts: [], ...(u || {}), name, joined: true })))!
  const token = randomId(40)
  await store().setJSON(`s/${await sha256(token)}`, { uid: id, createdAt: Date.now(), expiresAt: Date.now() + SESSION_DAYS * 864e5 })
  return json({ token, user: person(user), contacts: await people(user.contacts) })
}

// ---------- Hilos ----------
function cleanEnv(e: any) {
  if (!e || typeof e !== "object") return undefined
  const out: any = {}
  for (const k of ["os", "browser"]) if (str(e[k], 40)) out[k] = str(e[k], 40)
  for (const k of ["vw", "vh", "sw", "sh"]) if (num(e[k]) > 0 && num(e[k]) < 100000) out[k] = Math.round(e[k])
  if (num(e.dpr) > 0) out.dpr = Math.min(10, Math.round(e.dpr * 100) / 100)
  return Object.keys(out).length ? out : undefined
}

function cleanComment(c: any, me: User): Comment {
  const text = str(c?.text, MAX_TEXT)
  const images = Array.isArray(c?.images) ? c.images.filter((x: unknown) => typeof x === "string" && MEDIA_PATH_RE.test(x)).slice(0, 6) : []
  if (!text.trim() && !images.length) throw new HttpError(400, "The comment is empty.")
  const env = cleanEnv(c?.env)
  const at = num(c?.createdAt)
  return {
    id: typeof c?.id === "string" && CID_RE.test(c.id) ? c.id : randomId(16),
    authorId: me.id,
    author: me.name,
    text,
    images,
    createdAt: at > 0 && at <= Date.now() ? at : Date.now(),
    ...(env ? { env } : {}),
  }
}

function cleanPlace(t: any) {
  let url: string
  try {
    const u = new URL(str(t?.url, 2000))
    if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error()
    url = u.href
  } catch {
    throw new HttpError(400, "People can only be mentioned on web pages (http or https).")
  }
  const q = t.quote && typeof t.quote === "object" ? t.quote : null
  return {
    url,
    title: str(t.title, 300),
    status: STATUSES.includes(t.status) ? t.status : "open",
    ...(TYPES.includes(t.type) ? { type: t.type } : {}),
    ...(q && str(q.text, 1000) ? { quote: { text: str(q.text, 1000), selector: str(q.selector, 2000) } } : {}),
    ...(str(t.target, 120) ? { target: str(t.target, 120) } : {}),
    ...(t.shot ? { shot: true } : {}),
    pin: { selector: str(t.selector, 2000), xPct: num(t.xPct), yPct: num(t.yPct), pageX: num(t.pageX), pageY: num(t.pageY) },
  }
}

async function mentioned(list: unknown, me: User): Promise<User[]> {
  const emails = Array.isArray(list) ? [...new Set(list.map(normEmail))].filter((e) => EMAIL_RE.test(e) && e !== me.email) : []
  if (emails.length > MAX_MEMBERS) throw new HttpError(400, `You can mention up to ${MAX_MEMBERS} people.`)
  return Promise.all(emails.map(ensureUser))
}

// Quienes comparten un hilo pasan a ser contactos entre sí
async function connect(ids: string[]) {
  await Promise.all(
    ids.map((id) =>
      update<User>(`u/${id}`, (u) => {
        if (!u) return undefined
        const contacts = [...new Set([...u.contacts, ...ids.filter((x) => x !== id)])].slice(-200)
        return contacts.length === u.contacts.length ? undefined : { ...u, contacts }
      })
    )
  )
}

async function notify(t: Thread, c: Comment, me: User, mentions: Set<string>) {
  const text = c.text || (c.images.length ? "📷" : "")
  await Promise.all(
    t.members
      .filter((id) => id !== me.id)
      .map((id) =>
        update<Item[]>(`i/${id}`, (list) => {
          const old = (list || []).find((x) => x.tid === t.id)
          const item: Item = {
            tid: t.id,
            unread: (old ? old.unread : 0) + 1,
            from: me.name,
            text: text.slice(0, 200),
            url: t.url,
            title: t.title,
            mention: mentions.has(id) || !!(old && old.unread && old.mention),
            at: t.updatedAt,
          }
          return [item, ...(list || []).filter((x) => x.tid !== t.id)].slice(0, MAX_INBOX)
        })
      )
  )
}

const dropItem = (uid: string, tid: string) =>
  update<Item[]>(`i/${uid}`, (list) => (list && list.some((x) => x.tid === tid) ? list.filter((x) => x.tid !== tid) : undefined))

async function threadFor(id: string, me: User): Promise<Thread> {
  const t = TID_RE.test(id) ? ((await store().get(`t/${id}`, { type: "json" })) as Thread | null) : null
  // Misma respuesta si no existe o si no participás: no se revela que existe
  if (!t || !t.members.includes(me.id)) throw new HttpError(404, "This comment is no longer available.")
  return t
}

// Cambia un hilo comprobando, en el mismo guardado, que quien lo cambia participa
async function change(id: string, me: User, fn: (t: Thread) => Thread | undefined): Promise<Thread> {
  await threadFor(id, me)
  return (await update<Thread>(`t/${id}`, (t) => {
    if (!t || !t.members.includes(me.id)) throw new HttpError(404, "This comment is no longer available.")
    const next = fn(t)
    return next ? { ...next, updatedAt: Date.now() } : undefined
  }))!
}

const view = async (t: Thread) => ({ ...t, members: await people(t.members) })

async function createThread(req: Request, me: User) {
  const b = await body(req)
  const place = cleanPlace(b.thread)
  const comments = (Array.isArray(b.thread?.comments) ? b.thread.comments : []).slice(0, MAX_COMMENTS).map((c: any) => cleanComment(c, me))
  if (!comments.length) throw new HttpError(400, "The comment is empty.")
  const who = await mentioned(b.mentions, me)
  if (!who.length) throw new HttpError(400, "Mention at least one other person.")
  const members = [me.id, ...who.map((u) => u.id)]
  const id = randomId(16)
  const t: Thread = { id, ownerId: me.id, ...place, members, comments, createdAt: Date.now(), updatedAt: Date.now() }
  await store().setJSON(`t/${id}`, t)
  await connect(members)
  await notify(t, comments[comments.length - 1], me, new Set(who.map((u) => u.id)))
  return json(await view(t), 201)
}

async function addComment(req: Request, me: User, id: string) {
  const b = await body(req)
  const c = cleanComment(b.comment, me)
  await threadFor(id, me)
  const who = await mentioned(b.mentions, me)
  let fresh = false
  const t = await change(id, me, (t) => {
    fresh = false
    // Reintento de algo que ya había llegado: no se duplica ni se avisa dos veces
    if (t.comments.some((x) => x.id === c.id)) return undefined
    if (t.comments.length >= MAX_COMMENTS) throw new HttpError(400, "This comment has too many replies.")
    const members = [...new Set([...t.members, ...who.map((u) => u.id)])]
    if (members.length > MAX_MEMBERS) throw new HttpError(400, `Up to ${MAX_MEMBERS} people can share a comment.`)
    fresh = true
    return { ...t, members, comments: [...t.comments, c] }
  })
  if (fresh) {
    if (who.length) await connect(t.members)
    await notify(t, c, me, new Set(who.map((u) => u.id)))
  }
  return json(await view(t))
}

async function editComment(req: Request, me: User, id: string, cid: string) {
  const text = str((await body(req)).text, MAX_TEXT).trim()
  if (!text) throw new HttpError(400, "The comment is empty.")
  const t = await change(id, me, (t) => {
    const c = t.comments.find((x) => x.id === cid)
    if (!c) throw new HttpError(404, "This comment is no longer available.")
    if (c.authorId !== me.id) throw new HttpError(403, "You can only edit your own comments.")
    return { ...t, comments: t.comments.map((x) => (x.id === cid ? { ...x, text, editedAt: Date.now() } : x)) }
  })
  return json(await view(t))
}

async function deleteComment(me: User, id: string, cid: string) {
  const t = await change(id, me, (t) => {
    const c = t.comments.find((x) => x.id === cid)
    if (!c) return undefined
    if (c.authorId !== me.id) throw new HttpError(403, "You can only delete your own comments.")
    if (t.comments[0].id === cid) throw new HttpError(400, "Delete the whole comment instead.")
    return { ...t, comments: t.comments.filter((x) => x.id !== cid) }
  })
  return json(await view(t))
}

async function setStatus(req: Request, me: User, id: string) {
  const b = await body(req)
  const t = await change(id, me, (t) => {
    const next = { ...t }
    if (STATUSES.includes(b.status)) next.status = b.status
    if (b.type === "") delete next.type
    else if (TYPES.includes(b.type)) next.type = b.type
    return next
  })
  return json(await view(t))
}

async function removeThread(me: User, id: string) {
  const t = await threadFor(id, me)
  if (t.ownerId === me.id) {
    await store().delete(`t/${id}`)
    await Promise.all(t.members.map((uid) => dropItem(uid, id)))
  } else {
    await change(id, me, (t) => ({ ...t, members: t.members.filter((x) => x !== me.id) }))
    await dropItem(me.id, id)
  }
  return json({ ok: true })
}

async function readThread(me: User, id: string, read: boolean) {
  const t = await threadFor(id, me)
  if (read) {
    await update<Item[]>(`i/${me.id}`, (list) =>
      list && list.some((x) => x.tid === id && x.unread) ? list.map((x) => (x.tid === id ? { ...x, unread: 0, mention: false } : x)) : undefined
    )
  }
  return json(await view(t))
}

async function inbox(me: User) {
  const items = ((await store().get(`i/${me.id}`, { type: "json" })) as Item[] | null) || []
  return json({ unread: items.reduce((n, x) => n + x.unread, 0), items })
}

export default async (req: Request) => {
  try {
    const url = new URL(req.url)
    const [a, id, sub, cid, extra] = url.pathname.replace(/^\/api\/teams\/?/, "").split("/")
    const m = req.method
    if (extra) throw new HttpError(404, "Not found.")
    if (m === "POST" && a === "login" && id === "code" && !sub) return await loginCode(req)
    if (m === "POST" && a === "login" && !id) return await login(req)

    const { user: me, key } = await session(req)
    if (!id) {
      if (m === "GET" && a === "me") return json({ user: person(me), contacts: await people(me.contacts) })
      if (m === "POST" && a === "me") {
        const name = str((await body(req)).name, 60).trim()
        if (!name) throw new HttpError(400, "Enter your name.")
        const u = (await update<User>(`u/${me.id}`, (u) => ({ ...(u || me), name })))!
        return json({ user: person(u), contacts: await people(u.contacts) })
      }
      if (m === "GET" && a === "inbox") return await inbox(me)
      if (m === "POST" && a === "threads") return await createThread(req, me)
      if (m === "POST" && a === "logout") {
        await store().delete(key)
        return json({ ok: true })
      }
    } else if (a === "threads") {
      if (!sub && m === "GET") return await readThread(me, id, url.searchParams.get("read") === "1")
      if (!sub && m === "DELETE") return await removeThread(me, id)
      if (sub === "status" && !cid && m === "POST") return await setStatus(req, me, id)
      if (sub === "comments" && !cid && m === "POST") return await addComment(req, me, id)
      if (sub === "comments" && cid && m === "PATCH") return await editComment(req, me, id, cid)
      if (sub === "comments" && cid && m === "DELETE") return await deleteComment(me, id, cid)
    }
    throw new HttpError(404, "Not found.")
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status)
    console.error(e)
    return json({ error: "Something went wrong. Try again." }, 500)
  }
}

export const config: Config = {
  path: "/api/teams/*",
  method: ["GET", "POST", "PATCH", "DELETE"],
}
