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
