// Arma Coméntalo xTeams en dist/ a partir de la misma carpeta extension/.
// Uso: node scripts/build-xteams.mjs [servidor]   (por defecto, https://comentalo.app)
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

const NAME = "Coméntalo xTeams"
const VERSION = "0.1.0"
const base = process.argv[2] || "https://comentalo.app"
const root = fileURLToPath(new URL("..", import.meta.url))
const out = join(root, "dist", `xteams-${VERSION}`, "comentalo-xteams")
mkdirSync(out, { recursive: true })
cpSync(join(root, "extension"), out, { recursive: true })

const edit = (file, pairs) => {
  let s = readFileSync(join(out, file), "utf8")
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`${file}: no se encontró «${a}»`)
    s = s.replace(a, () => b)
  }
  writeFileSync(join(out, file), s)
}
const on = ["const XTEAMS = false;", "const XTEAMS = true;"]
edit("content.js", [on, ["const SHARE_BASE = 'https://comentalo.app'", `const SHARE_BASE = '${base}'`]])
edit("popup.js", [on])
edit("background.js", [on, ["const TEAMS_BASE = 'https://comentalo.app'", `const TEAMS_BASE = '${base}'`], ["const API_BASE = 'https://comentalo.app'", `const API_BASE = '${base}'`]])
edit("popup.html", [["<title>Coméntalo</title>", `<title>${NAME}</title>`], ["<h1>Coméntalo</h1>", `<h1>${NAME}</h1>`]])
const m = JSON.parse(readFileSync(join(out, "manifest.json"), "utf8"))
Object.assign(m, { name: NAME, version: VERSION, version_name: VERSION })
m.action.default_title = NAME
m.permissions.push("alarms", "idle")
writeFileSync(join(out, "manifest.json"), JSON.stringify(m, null, 2) + "\n")
execFileSync("zip", ["-qrFSX", join(root, "dist", "comentalo-xteams.zip"), "comentalo-xteams", "-x", "*/.*"], { cwd: join(out, "..") })
console.log(out)
