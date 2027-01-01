// Limpieza diaria de adjuntos huérfanos.
//
// Un adjunto se sube antes de compartir el comentario. Si el envío falla después, o la persona
// borra la captura antes de compartir, el archivo queda guardado sin que ningún comentario lo use.
// Esta tarea los busca una vez por día: la primera vez que ve uno sin usar lo marca, y si sigue
// sin usar 7 días después, lo borra. Si en el medio alguien lo comparte, la marca se quita.
import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

const GRACE_MS = 7 * 864e5
const MEDIA_PATH_RE = /^\/api\/media\/([a-z0-9]{12}\.(webp|jpg|png|gif|webm|mp4|mov))$/

const opts = { consistency: "strong" as const }
const comments = () => getStore({ name: "shared-comments", ...opts })
const media = () => getStore({ name: "shared-media", ...opts })
const teams = () => getStore({ name: "teams", ...opts })

async function keys(store: ReturnType<typeof getStore>, prefix: string) {
  const out: string[] = []
  for await (const page of store.list({ prefix, paginate: true })) for (const b of page.blobs) out.push(b.key)
  return out
}

function collect(used: Set<string>, thread: any) {
  for (const c of thread?.comments || []) for (const src of c?.images || []) {
    const m = typeof src === "string" && src.match(MEDIA_PATH_RE)
    if (m) used.add(m[1])
  }
}

export async function cleanup(now = Date.now()) {
  // 1. Qué archivos usa algún comentario compartido o de equipo
  const used = new Set<string>()
  for (const [store, prefix] of [[comments(), "c/"], [teams(), "t/"]] as const) {
    for (const k of await keys(store, prefix)) collect(used, await store.get(k, { type: "json" }).catch(() => null))
  }

  // 2. Marcar, desmarcar o borrar
  const files = (await keys(media(), "m/")).map((k) => k.slice(2))
  const marks = new Map<string, number>()
  for (const k of await keys(media(), "orphan/")) {
    const at = Number(await media().get(k, { type: "text" }).catch(() => "")) || now
    marks.set(k.slice(7), at)
  }
  const stats = { files: files.length, used: 0, marked: 0, deleted: 0, unmarked: 0 }
  for (const f of files) {
    if (used.has(f)) {
      stats.used++
      if (marks.has(f)) { await media().delete(`orphan/${f}`); stats.unmarked++ }
      continue
    }
    const since = marks.get(f)
    if (since === undefined) { await media().set(`orphan/${f}`, String(now)); stats.marked++ }
    else if (now - since >= GRACE_MS) {
      await media().delete(`m/${f}`)
      await media().delete(`orphan/${f}`)
      stats.deleted++
    }
  }
  // Marcas de archivos que ya no existen
  for (const f of marks.keys()) if (!files.includes(f)) await media().delete(`orphan/${f}`)
  return stats
}

export default async () => {
  const stats = await cleanup()
  console.log("cleanup-media", JSON.stringify(stats))
  return new Response(JSON.stringify(stats), { headers: { "content-type": "application/json" } })
}

export const config: Config = { schedule: "@daily" }
