import test from "node:test"
import assert from "node:assert/strict"
import { start } from "./teams-server.mjs"

const srv = await start()
test.after(() => srv.stop())
const { cleanup } = await import("../netlify/functions/cleanup-media.mts")

const upload = async () => {
  const r = await fetch(srv.url + "/api/media", { method: "POST", headers: { "content-type": "image/png" }, body: Buffer.from([137, 80, 78, 71, 1, 2, 3]) })
  return (await r.json()).path
}
const share = (images) =>
  fetch(srv.url + "/api/share", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ thread: { url: "https://example.com/", title: "x", selector: "h1", xPct: 0.5, yPct: 0.5, pageX: 1, pageY: 1, comments: [{ author: "R", text: "hola", images }] } }),
  })
const exists = async (path) => (await fetch(srv.url + path)).status === 200

test("un adjunto sin usar se borra a los 7 días; uno compartido se queda", async () => {
  const usado = await upload()
  const suelto = await upload()
  assert.equal((await share([usado])).status, 201)
  const day = 864e5, t0 = Date.now()
  let s = await cleanup(t0)
  assert.equal(s.marked, 1)
  s = await cleanup(t0 + 3 * day)
  assert.equal(s.deleted, 0)
  assert.ok(await exists(suelto))
  s = await cleanup(t0 + 8 * day)
  assert.equal(s.deleted, 1)
  assert.ok(!(await exists(suelto)))
  assert.ok(await exists(usado))
})

test("si se comparte antes de los 7 días, se salva", async () => {
  const f = await upload()
  const t0 = Date.now()
  await cleanup(t0)
  assert.equal((await share([f])).status, 201)
  const s = await cleanup(t0 + 8 * 864e5)
  assert.equal(s.deleted, 0)
  assert.ok(await exists(f))
})

test("compartir con un adjunto que ya no está avisa cuál falta", async () => {
  const r = await share(["/api/media/zzzzzzzzzzzz.png"])
  assert.equal(r.status, 409)
  assert.deepEqual((await r.json()).missing, ["/api/media/zzzzzzzzzzzz.png"])
})
