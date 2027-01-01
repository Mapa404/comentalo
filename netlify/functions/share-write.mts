import type { Config } from "@netlify/functions"
import { handleShare, handleUpload, handlePageShare } from "./share.mts"

// Escrituras públicas de Coméntalo: compartir un comentario, subir un adjunto, compartir una página.
// Van aparte de las lecturas para poder limitarlas por IP sin frenar a quien solo mira un link.

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } })

export default async (req: Request) => {
  const path = new URL(req.url).pathname
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405)
  if (path === "/api/media") return handleUpload(req)
  if (path === "/api/page") return handlePageShare(req)
  if (path === "/api/share") return handleShare(req)
  return json({ error: "No encontrado." }, 404)
}

export const config: Config = {
  path: ["/api/share", "/api/media", "/api/page"],
  method: ["POST"],
  // Compartir una página con muchos comentarios y capturas hace varias llamadas seguidas
  rateLimit: { windowLimit: 150, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
