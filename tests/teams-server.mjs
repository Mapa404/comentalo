// Servidor local de prueba: las funciones reales sobre un almacenamiento temporal.
import { createHash } from "node:crypto"
import { createServer } from "node:http"

// Netlify Blobs en memoria. El simulador oficial no devuelve el ETag al leer, y sin eso
// no se puede probar que dos personas guardando a la vez no se pisen.
async function blobsServer() {
  const data = new Map()
  const server = createServer(async (q, r) => {
    const chunks = []
    for await (const c of q) chunks.push(c)
    const key = decodeURIComponent(q.url.split("?")[0])
    const cur = data.get(key)
    if (q.method === "PUT") {
      if ((q.headers["if-none-match"] === "*" && cur) || (q.headers["if-match"] && q.headers["if-match"] !== cur?.etag)) return r.writeHead(412).end()
      const buf = Buffer.concat(chunks)
      const etag = `"${createHash("sha256").update(buf).digest("hex")}"`
      data.set(key, { buf, etag })
      return r.writeHead(200, { etag }).end()
    }
    if (q.method === "DELETE") {
      data.delete(key)
      return r.writeHead(204).end()
    }
    if (!cur) return r.writeHead(404).end()
    r.writeHead(200, { etag: cur.etag }).end(cur.buf)
  })
  await new Promise((ok) => server.listen(0, ok))
  return { port: server.address().port, stop: () => server.close() }
}

export async function start(port = 0) {
  const blobs = await blobsServer()
  const edgeURL = `http://localhost:${blobs.port}`
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(
    JSON.stringify({ edgeURL, uncachedEdgeURL: edgeURL, token: "t", siteID: "s", deployID: "d" })
  ).toString("base64")
  process.env.TEAMS_BETA_CODE = "codigo-de-prueba"
  const teams = (await import("../netlify/functions/teams.mts")).default
  const share = (await import("../netlify/functions/share.mts")).default
  const server = createServer(async (q, r) => {
    const chunks = []
    for await (const c of q) chunks.push(c)
    const url = `http://localhost${q.url}`
    const req = new Request(url, { method: q.method, headers: q.headers, body: chunks.length ? Buffer.concat(chunks) : undefined })
    const file = q.url.match(/^\/api\/media\/(.+)$/)
    let res
    if (q.url.startsWith("/api/teams/")) res = await teams(req)
    else if (q.url.startsWith("/api/")) res = await share(req, { params: file ? { file: file[1] } : {} })
    else res = new Response(`<!doctype html><title>Página de prueba</title><body style="font:16px system-ui;margin:60px"><h1 id="t">Our new pricing</h1><p id="p">Simple plans for small studios. Pay per person, cancel anytime.</p><button id="b">Start free trial</button></body>`, { headers: { "content-type": "text/html; charset=utf-8" } })
    r.writeHead(res.status, Object.fromEntries(res.headers))
    r.end(Buffer.from(await res.arrayBuffer()))
  })
  await new Promise((ok) => server.listen(port, ok))
  return { url: `http://localhost:${server.address().port}`, stop: () => { server.close(); blobs.stop() } }
}
if (process.argv[1] === new URL(import.meta.url).pathname) console.log((await start(Number(process.argv[2]) || 8899)).url)
