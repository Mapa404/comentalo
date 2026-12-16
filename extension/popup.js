const $ = (id) => document.getElementById(id);
const IS_MAC = /mac/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');
const KEY_C = IS_MAC ? '⌥ C' : 'Alt + C';
const KEY_SC = IS_MAC ? '⌥ ⇧ C' : 'Alt + Shift + C';
document.querySelectorAll('.k-c').forEach((k) => (k.textContent = KEY_C));
document.querySelectorAll('.k-sc').forEach((k) => (k.textContent = KEY_SC));
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let tab = null;
let pageKey = null;
let view = 'page';
let settings = {};

function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'recién';
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return new Date(ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const u = new URL(tab.url);
    if (u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'file:') {
      pageKey = 'page:' + u.origin + u.pathname;
    }
  } catch (_) {}

  if (!pageKey) {
    $('toggle').disabled = true;
    $('blocked').hidden = false;
    view = 'all';
  } else {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: 'ping' });
    } catch (_) {
      $('reload').hidden = false;
    }
  }

  ({ settings = {} } = await chrome.storage.local.get('settings'));
  $('resolved').checked = !!settings.showResolved;
  $('name').value = settings.name || '';
  render();
}

async function render() {
  $('tab-page').setAttribute('aria-selected', view === 'page');
  $('tab-all').setAttribute('aria-selected', view === 'all');
  $('tab-page').disabled = !pageKey;

  const all = await chrome.storage.local.get(null);
  const pages = Object.entries(all)
    .filter(([k]) => k.startsWith('page:'))
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const show = (t) => settings.showResolved || !t.resolved;
  const pageData = pages.find((p) => p.key === pageKey);
  const countOpen = (p) => p.threads.filter((t) => !t.resolved).length;
  $('count-page').textContent = pageData ? countOpen(pageData) || '' : '';
  $('count-all').textContent = pages.reduce((n, p) => n + countOpen(p), 0) || '';

  const list = $('list');
  const groups = view === 'page' ? (pageData ? [pageData] : []) : pages;
  let html = '';
  for (const p of groups) {
    const threads = p.threads.filter(show);
    if (!threads.length) continue;
    if (view === 'all') {
      const short = p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      html += `<div class="group" title="${esc(p.url)}">${esc(p.title || short)}<span class="group-url">${esc(short)}</span></div>`;
    }
    for (const t of threads) {
      const c0 = t.comments[0] || {};
      const nImg = (c0.images || []).length;
      const first = c0.text || (nImg ? (nImg === 1 ? '📷 Imagen' : `📷 ${nImg} imágenes`) : '');
      const last = t.comments[t.comments.length - 1];
      const replies = t.comments.length - 1;
      const tUrl = t.url || p.url;
      const tShort = tUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      html += `<button class="item${t.resolved ? ' resolved' : ''}" data-key="${esc(p.key)}" data-url="${esc(tUrl)}" data-id="${t.id}" title="Abrir en ${esc(tUrl)}">
        <span class="num">${t.n}</span>
        <span class="body">
          ${view === 'page' ? '' : ''}<span class="snippet">${esc(first)}</span>
          <span class="sub">#${t.n} en ${esc(tShort)} · ${timeAgo(last ? last.createdAt : t.createdAt)}${replies ? ` · ${replies} ${replies === 1 ? 'respuesta' : 'respuestas'}` : ''}${t.resolved ? ' · Resuelto' : ''}</span>
        </span>
      </button>`;
    }
  }
  list.innerHTML =
    html ||
    `<div class="empty">${
      view === 'page'
        ? `Todavía no hay comentarios en esta página. Apretá <kbd>${KEY_C}</kbd> y hacé clic donde quieras comentar.`
        : 'Todavía no dejaste comentarios en ninguna web.'
    }</div>`;

  list.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => openThread(b.dataset)));
}

async function openThread({ key, url, id }) {
  if (key === pageKey) {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: 'focus', id });
      window.close();
      return;
    } catch (_) {}
  }
  await chrome.storage.local.set({ pendingFocus: { key, id } });
  await chrome.tabs.create({ url });
  window.close();
}

$('toggle').addEventListener('click', async () => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'toggleMode' });
    window.close();
  } catch (_) {
    $('reload').hidden = false;
  }
});

$('tab-page').addEventListener('click', () => { view = 'page'; render(); });
$('tab-all').addEventListener('click', () => { view = 'all'; render(); });

async function saveSettings(patch) {
  settings = { ...settings, ...patch };
  await chrome.storage.local.set({ settings });
}
$('resolved').addEventListener('change', async (e) => {
  await saveSettings({ showResolved: e.target.checked });
  render();
});
$('name').addEventListener('change', (e) => saveSettings({ name: e.target.value.trim() }));

$('shortcuts').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

$('export').addEventListener('click', async () => {
  const btn = $('export');
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Exportando…';
  try {
    const all = await chrome.storage.local.get(null);
    const pages = Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith('page:')));
    const count = Object.values(pages).reduce((n, p) => n + (p.threads ? p.threads.length : 0), 0);
    const json = JSON.stringify({ app: 'comentalo', version: 1, exportedAt: new Date().toISOString(), pages }, null, 2);
    const filename = `comentalo-${new Date().toISOString().slice(0, 10)}.json`;
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    try {
      // Va directo a la carpeta Descargas, sin diálogo (el diálogo cierra el popup)
      await chrome.downloads.download({ url, filename, saveAs: false, conflictAction: 'uniquify' });
    } catch (_) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    showNote(`Listo: ${count} ${count === 1 ? 'comentario guardado' : 'comentarios guardados'} en Descargas como ${filename}.`);
  } catch (_) {
    showNote('No se pudo exportar. Probá de nuevo.');
  }
  btn.disabled = false;
  btn.textContent = label;
});

function showNote(text) {
  let n = $('io-note');
  if (!n) {
    n = document.createElement('p');
    n.id = 'io-note';
    n.className = 'note';
    n.setAttribute('role', 'status');
    $('export').parentElement.after(n);
  }
  n.textContent = text;
}

// En Mac el popup se cierra al abrir el selector de archivos, así que la
// importación se hace en una pestaña.
const FULL = new URLSearchParams(location.search).has('full');
if (FULL) document.body.classList.add('full');
$('import').addEventListener('click', () => {
  if (FULL) $('file').click();
  else chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?full=1') });
});
$('file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const json = JSON.parse(await f.text());
    const pages = json && json.pages;
    if (!pages || typeof pages !== 'object') throw new Error('formato');
    const current = await chrome.storage.local.get(Object.keys(pages));
    const merged = {};
    for (const [k, v] of Object.entries(pages)) {
      if (!k.startsWith('page:') || !Array.isArray(v.threads)) continue;
      const mine = current[k] ? current[k].threads : [];
      const ids = new Set(mine.map((t) => t.id));
      const threads = mine.concat(v.threads.filter((t) => !ids.has(t.id)));
      merged[k] = { ...v, ...(current[k] || {}), threads, updatedAt: Date.now() };
    }
    await chrome.storage.local.set(merged);
    showNote(`Listo: se importaron comentarios de ${Object.keys(merged).length} ${Object.keys(merged).length === 1 ? 'página' : 'páginas'}.`);
    render();
  } catch (_) {
    showNote('Ese archivo no es una copia de Comentalo.');
  }
  e.target.value = '';
});

init();
