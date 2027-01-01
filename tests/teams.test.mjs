import test from "node:test"
import assert from "node:assert/strict"
import { start } from "./teams-server.mjs"

const srv = await start()
test.after(() => srv.stop())

const call = async (token, method, path, body) => {
  const r = await fetch(srv.url + "/api/teams" + path, {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: r.status, data: await r.json() }
}
const lastCode = (email) => {
  const m = [...globalThis.__mails].reverse().find((x) => x.to[0] === email.toLowerCase())
  return m && m.subject.match(/(\d{6})/)[1]
}
const login = async (name, email) => {
  const r = await call(null, "POST", "/login/code", { name, email, code: "codigo-de-prueba" })
  assert.equal(r.status, 200, JSON.stringify(r.data))
  return (await call(null, "POST", "/login", { email, otp: lastCode(email) })).data.token
}
const thread = (text) => ({ url: "https://example.com/a", title: "A", selector: "h1", xPct: 0.5, yPct: 0.5, pageX: 1, pageY: 2, comments: [{ id: "primero1", text }] })
const mapa = await login("Mapa", "mapa@test.com")
const sama = await login("Sama", "sama@test.com")
const otro = await login("Otro", "otro@test.com")
const nuevo = async (mentions = ["sama@test.com"]) => (await call(mapa, "POST", "/threads", { thread: thread("Hola @Sama"), mentions })).data

test("hay que probar que el mail es tuyo", async () => {
  // Sin el código del mail no se entra, aunque tengas el código de acceso
  assert.equal((await call(null, "POST", "/login", { name: "X", email: "y@test.com", code: "codigo-de-prueba" })).status, 400)
  assert.equal((await call(null, "POST", "/login/code", { name: "Y", email: "y@test.com", code: "codigo-de-prueba" })).status, 200)
  const good = lastCode("y@test.com")
  const bad = good === "000000" ? "111111" : "000000"
  assert.equal((await call(null, "POST", "/login", { email: "y@test.com", otp: bad })).status, 403)
  // Pedir otro enseguida no se puede
  assert.equal((await call(null, "POST", "/login/code", { name: "Y", email: "y@test.com", code: "codigo-de-prueba" })).status, 429)
  for (let i = 0; i < 4; i++) await call(null, "POST", "/login", { email: "y@test.com", otp: bad })
  // Después de 5 intentos malos, ni el bueno sirve
  assert.equal((await call(null, "POST", "/login", { email: "y@test.com", otp: good })).status, 429)
  // El código es de un solo uso
  assert.equal((await call(null, "POST", "/login/code", { name: "Z", email: "z@test.com", code: "codigo-de-prueba" })).status, 200)
  const z = lastCode("z@test.com")
  assert.equal((await call(null, "POST", "/login", { email: "z@test.com", otp: z })).status, 200)
  assert.equal((await call(null, "POST", "/login", { email: "z@test.com", otp: z })).status, 400)
  // Sin servicio de mail configurado no se puede entrar
  const key = process.env.RESEND_API_KEY
  delete process.env.RESEND_API_KEY
  assert.equal((await call(null, "POST", "/login/code", { name: "W", email: "w@test.com", code: "codigo-de-prueba" })).status, 503)
  process.env.RESEND_API_KEY = key
})

test("sin el código o sin sesión no se entra", async () => {
  assert.equal((await call(null, "POST", "/login/code", { name: "X", email: "x@test.com", code: "mal" })).status, 403)
  assert.equal((await call(null, "GET", "/inbox")).status, 401)
  assert.equal((await call("a".repeat(40), "GET", "/inbox")).status, 401)
  const code = process.env.TEAMS_BETA_CODE
  delete process.env.TEAMS_BETA_CODE
  assert.equal((await call(null, "POST", "/login/code", { name: "X", email: "x@test.com", code: "" })).status, 503)
  process.env.TEAMS_BETA_CODE = code
})

test("ida y vuelta: mención, aviso, respuesta, aviso", async () => {
  const t = await nuevo()
  let box = (await call(sama, "GET", "/inbox")).data
  assert.equal(box.unread, 1)
  assert.equal(box.items[0].from, "Mapa")
  assert.equal(box.items[0].mention, true)
  assert.equal((await call(mapa, "GET", "/inbox")).data.unread, 0)
  await call(sama, "GET", `/threads/${t.id}?read=1`)
  assert.equal((await call(sama, "GET", "/inbox")).data.unread, 0)
  const r = await call(sama, "POST", `/threads/${t.id}/comments`, { comment: { id: "respuesta1", text: "Listo" } })
  assert.equal(r.data.comments.length, 2)
  assert.equal(r.data.comments[1].author, "Sama")
  assert.equal((await call(mapa, "GET", "/inbox")).data.unread, 1)
  // reintento: no duplica ni avisa de nuevo
  await call(sama, "POST", `/threads/${t.id}/comments`, { comment: { id: "respuesta1", text: "Listo" } })
  assert.equal((await call(mapa, "GET", "/inbox")).data.unread, 1)
  assert.deepEqual((await call(sama, "GET", "/me")).data.contacts.map((c) => c.name), ["Mapa"])
})

test("quien no participa no ve ni toca el hilo", async () => {
  const t = await nuevo()
  for (const [m, p, b] of [
    ["GET", "", null], ["DELETE", "", null], ["POST", "/status", { status: "resolved" }],
    ["POST", "/comments", { comment: { text: "x" }, mentions: ["otro@test.com"] }], ["PATCH", "/comments/primero1", { text: "x" }], ["DELETE", "/comments/primero1", null],
  ]) assert.equal((await call(otro, m, `/threads/${t.id}${p}`, b)).status, 404, m + p)
})

test("solo se edita y se borra lo propio", async () => {
  const t = await nuevo()
  assert.equal((await call(sama, "PATCH", `/threads/${t.id}/comments/primero1`, { text: "x" })).status, 403)
  assert.equal((await call(mapa, "PATCH", `/threads/${t.id}/comments/primero1`, { text: "Editado" })).data.comments[0].text, "Editado")
  await call(sama, "POST", `/threads/${t.id}/comments`, { comment: { id: "respuesta2", text: "ok" } })
  assert.equal((await call(mapa, "DELETE", `/threads/${t.id}/comments/respuesta2`)).status, 403)
  assert.equal((await call(sama, "DELETE", `/threads/${t.id}/comments/respuesta2`)).data.comments.length, 1)
})

test("arrobar por mail a alguien que todavía no entró: ve el aviso al entrar", async () => {
  await nuevo(["reb@test.com"])
  const reb = await login("Rebeca", "REB@test.com")
  assert.equal((await call(reb, "GET", "/inbox")).data.unread, 1)
})

test("borrar: el autor lo borra para todos, los demás salen", async () => {
  const t = await nuevo(["sama@test.com", "otro@test.com"])
  await call(otro, "DELETE", `/threads/${t.id}`)
  assert.equal((await call(otro, "GET", `/threads/${t.id}`)).status, 404)
  assert.equal((await call(sama, "GET", `/threads/${t.id}`)).status, 200)
  await call(mapa, "DELETE", `/threads/${t.id}`)
  assert.equal((await call(sama, "GET", `/threads/${t.id}`)).status, 404)
  assert.ok(!(await call(sama, "GET", "/inbox")).data.items.some((x) => x.tid === t.id))
})

test("respuestas al mismo tiempo: no se pierde ninguna", async () => {
  const t = await nuevo()
  const before = (await call(mapa, "GET", "/inbox")).data.unread
  const rs = await Promise.all([1, 2, 3, 4].map((i) => call(sama, "POST", `/threads/${t.id}/comments`, { comment: { id: "junta00" + i, text: String(i) } })))
  assert.deepEqual(rs.map((r) => r.status), [200, 200, 200, 200])
  assert.equal((await call(mapa, "GET", `/threads/${t.id}`)).data.comments.length, 5)
  assert.equal((await call(mapa, "GET", "/inbox")).data.unread, before + 4)
})

test("cerrar sesión invalida la llave", async () => {
  const k = await login("Otro", "otro@test.com")
  await call(k, "POST", "/logout")
  assert.equal((await call(k, "GET", "/me")).status, 401)
})
