import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Lista de espera de Coméntalo for Teams.
//  POST /api/waitlist  { email, team?, lang? }  guarda el mail (uno por dirección)
// Los mails se ven en Netlify → Blobs → store "teams-waitlist".

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/
const TEAM_SIZES = new Set(["2-5", "6-15", "16-50", "50+", ""])

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  })

async function key(email: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32)
}

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method" }, 405)
  let body: any
  try { body = await req.json() } catch { return json({ error: "invalid" }, 400) }
  const email = String(body?.email || "").trim().toLowerCase()
  const team = String(body?.team || "")
  const lang = body?.lang === "es" ? "es" : "en"
  if (body?.website) return json({ ok: true }) // trampa para bots
  if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "email" }, 400)
  if (!TEAM_SIZES.has(team)) return json({ error: "team" }, 400)
  const store = getStore({ name: "teams-waitlist", consistency: "strong" })
  const k = await key(email)
  const existing = await store.get(k, { type: "json" }).catch(() => null)
  if (existing) return json({ ok: true, already: true })
  await store.setJSON(k, { email, team, lang, createdAt: new Date().toISOString() })
  return json({ ok: true }, 201)
}

export const config: Config = { path: "/api/waitlist", method: ["POST"] }
