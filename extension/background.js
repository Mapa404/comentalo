// Atajos de teclado registrados en Chrome (se pueden cambiar en chrome://extensions/shortcuts)
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || tab.id === undefined) return;
  send(tab.id, command === 'toggle-visible' ? 'toggleVisible' : 'toggleMode');
});

// Atajos apretados dentro de un iframe (Google Sheets, Docs, etc.):
// se reenvían al marco principal, que es donde viven los comentarios.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg) return;
  if (msg.type === 'relay' && sender.tab) send(sender.tab.id, msg.cmd);

  // Captura de lo visible en la pestaña, para adjuntar a un comentario
  if (msg.type === 'capture' && sender.tab) {
    chrome.tabs
      .captureVisibleTab(sender.tab.windowId, { format: 'png' })
      .then((dataUrl) => reply({ dataUrl }))
      .catch((e) => reply({ error: friendlyError(e) }));
    return true; // respuesta asíncrona
  }
});

// Llamadas al servidor de Coméntalo (compartir comentarios)
const API_BASE = 'https://comentalo.app';
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== 'api') return;
  if (typeof msg.path !== 'string' || !msg.path.startsWith('/api/')) {
    reply({ error: 'Invalid route' });
    return;
  }
  const method = ['GET', 'POST', 'DELETE'].includes(msg.method) ? msg.method : 'GET';
  fetch(API_BASE + msg.path, {
    method,
    headers: { ...(msg.body ? { 'content-type': 'application/json' } : {}), ...(msg.headers || {}) },
    body: msg.body ? JSON.stringify(msg.body) : undefined,
  })
    .then(async (r) => reply({ status: r.status, data: await r.json().catch(() => null) }))
    .catch(() => reply({ error: "Couldn't connect to Coméntalo. Check your internet connection." }));
  return true;
});

// Subir un adjunto (imagen, GIF o video) para compartir
const MAX_UPLOAD = Math.floor(4.4 * 1024 * 1024);
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== 'upload' || typeof msg.dataUrl !== 'string' || !msg.dataUrl.startsWith('data:')) return;
  fetch(msg.dataUrl)
    .then((r) => r.blob())
    .then((blob) => {
      if (blob.size > MAX_UPLOAD) {
        return reply({ status: 413, data: { error: `An attachment is ${(blob.size / 1048576).toFixed(1)} MB and the sharing limit is 4 MB. Try a shorter video.` } });
      }
      return fetch(API_BASE + '/api/media', { method: 'POST', headers: { 'content-type': blob.type }, body: blob }).then(async (r) =>
        reply({ status: r.status, data: await r.json().catch(() => null) })
      );
    })
    .catch(() => reply({ error: "Couldn't upload the attachment. Check your internet connection." }));
  return true;
});

// ---------- Coméntalo for Teams ----------
// La llave de la sesión se queda acá: las páginas nunca la reciben.
// La enciende scripts/build-xteams.mjs; en Coméntalo gratis queda apagada.
const XTEAMS = false;
const TEAMS_BASE = 'https://comentalo.app';

async function teamCall(method, path, body) {
  const { team } = await chrome.storage.local.get('team');
  const token = team && team.token;
  const r = await fetch(TEAMS_BASE + '/api/teams' + path, {
    method,
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => null);
  if (!data && r.ok) throw new Error('No JSON');
  if (r.status === 401 && token) await signOut();
  return { status: r.status, data };
}

async function signOut() {
  await chrome.storage.local.remove(['team', 'teamInbox']);
  chrome.alarms.clear('team-inbox');
}

// Guarda quién sos y con quiénes hablaste (para la lista de @)
let teamQueue = Promise.resolve();
function saveTeam(fn) {
  teamQueue = teamQueue.then(async () => {
    const { team } = await chrome.storage.local.get('team');
    const next = fn(team);
    if (next && JSON.stringify(next) !== JSON.stringify(team)) await chrome.storage.local.set({ team: next });
  }).catch(() => {});
  return teamQueue;
}
const merge = (contacts, people, me) => [...new Map([...contacts, ...people].filter((p) => p.id !== me).map((p) => [p.id, p])).values()];

async function handleTeam({ method, path, body }) {
  const res = await teamCall(method, path, body);
  if (res.status >= 400) return res;
  if (path === '/login') {
    const { token, user, contacts } = res.data;
    await chrome.storage.local.set({ team: { token, user, contacts } });
    startInbox();
    return { status: res.status, data: { user } };
  }
  if (path === '/logout') await signOut();
  if (path === '/me') await saveTeam((t) => t && { ...t, user: res.data.user, contacts: merge(t.contacts, res.data.contacts, t.user.id) });
  if (Array.isArray(res.data.members)) await saveTeam((t) => t && { ...t, contacts: merge(t.contacts, res.data.members, t.user.id) });
  if (path.endsWith('?read=1') || (method === 'DELETE' && /^\/threads\/\w+$/.test(path))) refreshInbox();
  return res;
}

if (XTEAMS) chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== 'team' || typeof msg.path !== 'string' || !msg.path.startsWith('/')) return;
  if (msg.path === '/inbox') {
    refreshInbox().then(() => reply({ status: 200 }), () => reply({ error: 'offline' }));
    return true;
  }
  handleTeam(msg)
    .then(reply)
    .catch(() => reply({ error: "Couldn't connect to Coméntalo. Check your internet connection." }));
  return true;
});

async function refreshInbox() {
  const { team, teamInbox } = await chrome.storage.local.get(['team', 'teamInbox']);
  if (!team) return;
  const res = await teamCall('GET', '/inbox');
  if (res.status !== 200) return;
  // Pudo cerrar la sesión mientras llegaba la respuesta
  const now = (await chrome.storage.local.get('team')).team;
  if (!now || now.token !== team.token) return;
  if (JSON.stringify(res.data) !== JSON.stringify(teamInbox)) await chrome.storage.local.set({ teamInbox: res.data });
}

// Se consulta una vez por minuto y solo si estás usando la computadora:
// así el plan gratuito del servidor alcanza de sobra.
function startInbox() {
  chrome.alarms.create('team-inbox', { periodInMinutes: 1 });
  refreshInbox().catch(() => {});
}
async function wakeTeam() {
  const { team, teamInbox } = await chrome.storage.local.get(['team', 'teamInbox']);
  if (!team) return;
  drawBadge(teamInbox ? teamInbox.unread : 0);
  startInbox();
}
if (XTEAMS) {
  chrome.alarms.onAlarm.addListener(async (a) => {
    if (a.name !== 'team-inbox') return;
    if ((await chrome.idle.queryState(120)) === 'active') refreshInbox().catch(() => {});
  });
  chrome.runtime.onStartup.addListener(wakeTeam);
  chrome.runtime.onInstalled.addListener(wakeTeam);
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === 'local' && ch.teamInbox) drawBadge((ch.teamInbox.newValue && ch.teamInbox.newValue.unread) || 0);
  });
}

// Círculo rojo con el número, arriba a la derecha del ícono
async function drawBadge(n) {
  const icon = await createImageBitmap(await (await fetch(chrome.runtime.getURL('icons/icon128.png'))).blob());
  const imageData = {};
  for (const size of [16, 32, 48]) {
    const c = new OffscreenCanvas(size, size);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(icon, 0, 0, size, size);
    if (n) {
      const r = size * 0.33;
      const x = size - r;
      g.fillStyle = '#E5241B';
      g.beginPath();
      g.arc(x, r, r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff';
      g.font = `700 ${Math.round(size * (n > 9 ? 0.4 : 0.54))}px -apple-system, "Segoe UI", system-ui, sans-serif`;
      g.textAlign = 'center';
      const label = n > 9 ? '9+' : String(n);
      const m = g.measureText(label);
      g.fillText(label, x, r + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }
    imageData[size] = g.getImageData(0, 0, size, size);
  }
  await chrome.action.setIcon({ imageData });
  await chrome.action.setTitle({ title: chrome.runtime.getManifest().name + (n ? ` · ${n} new ${n === 1 ? 'message' : 'messages'}` : '') });
}

function friendlyError(e) {
  const m = String((e && e.message) || e || '');
  if (/MAX_CAPTURE|per second/i.test(m)) return 'Wait a second and try the capture again';
  if (/permission|Cannot access/i.test(m)) return "Chrome doesn't allow capturing this page";
  return "Couldn't take the screenshot";
}

function send(tabId, type) {
  chrome.tabs.sendMessage(tabId, { type }, { frameId: 0 }).catch(() => {
    // Páginas donde Chrome no deja correr extensiones (chrome://, Web Store)
    // o pestañas abiertas antes de instalar.
  });
}

// Al instalar por primera vez: abrir la página de bienvenida para practicar
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'https://comentalo.app/bienvenida' }).catch(() => {});
});
