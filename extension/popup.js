const $ = (id) => document.getElementById(id);
// La enciende scripts/build-xteams.mjs; en Coméntalo gratis queda apagada.
const XTEAMS = false;
const STR = {
  es: {},
  en: {
    toggle: 'Comment on this page',
    blocked: "Chrome doesn't allow comments on this page (internal pages or the Web Store).",
    reload: 'Reload the page to start commenting. This happens with tabs that were already open when you installed the extension.',
    thisPage: 'This page',
    all: 'All',
    showResolved: 'Show resolved',
    settings: 'Settings',
    name: 'Your name on comments',
    meT: 'Sign your comments',
    meD: 'So whoever reads them knows who wrote them.',
    meSave: 'Save',
    meAs: 'Commenting as',
    meEdit: 'Change',
    meHolder: 'Your name',
    meSaved: 'Saved. Your comments now show “{n}”.',
    lang: 'Language',
    langAuto: 'Automatic (Chrome’s)',
    export: 'Export backup',
    import: 'Import backup',
    storageNote: 'Comments are stored in this browser. Only the ones you share with a link are uploaded to comentalo.app. Clearing your history doesn’t affect them; they’re only lost if you uninstall the extension. Export a backup now and then.',
    sc1: 'Shortcuts:', sc2: 'comment', sc3: 'hide', sc4: 'exit', sc5: 'Change them at',
    by: 'Designed by',
    privacy: 'Privacy',
    you: 'You',
    'recién': 'just now',
    min: '{n} min ago',
    h: '{n} h ago',
    image: '📷 Image',
    images: '📷 {n} images',
    openIn: 'Open in {u}',
    inPage: '#{n} on {u}',
    reply: 'reply', replies: 'replies', resolved: 'Resolved',
    emptyPage: 'No comments on this page yet. Press <kbd>{k}</kbd> and click wherever you want to comment.',
    emptyAll: 'You haven’t left comments on any site yet.',
    exporting: 'Exporting…',
    exported1: 'Done: 1 comment saved to Downloads as {f}.',
    exportedN: 'Done: {n} comments saved to Downloads as {f}.',
    exportFail: "Couldn't export. Try again.",
    imported1: 'Done: imported comments from 1 page.',
    importedN: 'Done: imported comments from {n} pages.',
    importFail: 'That file isn’t a Coméntalo backup.',
    teamOpen: 'Sign in to mention people',
    teamT: 'Mention your team',
    teamD: 'When you mention someone, that comment (text, screenshots, your name, the page address and your device details) is uploaded to comentalo.app so they can see it. The rest stay in this browser.',
    teamName: 'Your name', teamEmail: 'Your email', teamCode: 'Access code', teamOtp: 'Code we emailed you', teamOtpNote: 'We sent a 6-digit code to {email}. It expires in 10 minutes.',
    teamIn: 'Sign in', teamAs: 'Signed in as', teamOut: 'Sign out',
    inbox: 'Messages',
    emptyInbox: 'No messages yet. To send one, type @ in a comment and pick someone or enter their email.',
    msgMention: '{n} mentioned you', msgReply: '{n} replied',
    langNote: 'Reload open pages to see the change there.',
    invT: 'Invite someone to use Coméntalo', invCopy: 'Copy', invMail: 'Email',
    invD: 'They’ll get it with your name: “{n} invites you to use Coméntalo”.',
    invNoName: 'Sign your comments first, so they know who’s inviting them.',
    invCopied: 'Invite copied. Paste it anywhere.',
    invSubj: '{n} invites you to use Coméntalo',
    invBody: 'Hi! I use Coméntalo to leave comments on any website: you highlight some text or a button, write your note and share the link. It’s free for Chrome.\n\nTry it here: {u}\n\n{n}',
  },
};
const ES = {
  meHolder: 'Tu nombre', meSaved: 'Listo. Tus comentarios ahora dicen “{n}”.',
  you: 'Vos', 'recién': 'recién', min: 'hace {n} min', h: 'hace {n} h', image: '📷 Imagen', images: '📷 {n} imágenes',
  openIn: 'Abrir en {u}', inPage: '#{n} en {u}', reply: 'respuesta', replies: 'respuestas', resolved: 'Resuelto',
  emptyPage: 'Todavía no hay comentarios en esta página. Apretá <kbd>{k}</kbd> y hacé clic donde quieras comentar.',
  emptyAll: 'Todavía no dejaste comentarios en ninguna web.',
  exporting: 'Exportando…', exported1: 'Listo: 1 comentario guardado en Descargas como {f}.',
  exportedN: 'Listo: {n} comentarios guardados en Descargas como {f}.', exportFail: 'No se pudo exportar. Probá de nuevo.',
  imported1: 'Listo: se importaron comentarios de 1 página.', importedN: 'Listo: se importaron comentarios de {n} páginas.',
  emptyInbox: 'Todavía no hay mensajes. Para mandar uno, escribí @ en un comentario y elegí a alguien o poné su mail.',
  msgMention: '{n} te mencionó', msgReply: '{n} respondió',
  teamOtp: 'Código que te llegó por mail', teamOtpNote: 'Te mandamos un código de 6 números a {email}. Vence en 10 minutos.',
  importFail: 'Ese archivo no es una copia de Coméntalo.', langNote: 'Recargá las páginas abiertas para ver el cambio ahí.',
  invD: 'Le llega con tu nombre: “{n} te invita a usar Coméntalo”.',
  invNoName: 'Primero firmá tus comentarios, así saben quién invita.',
  invCopied: 'Invitación copiada. Pegala donde quieras.',
  invSubj: '{n} te invita a usar Coméntalo',
  invBody: '¡Hola! Uso Coméntalo para dejar comentarios sobre cualquier web: marcás un texto o un botón, escribís y compartís el link. Es gratis para Chrome.\n\nProbalo acá: {u}\n\n{n}',
};
let LANG = 'en';
const T = (k, v) => {
  let s = (LANG === 'en' ? STR.en[k] : ES[k]) || ES[k] || k;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m));
  return s;
};
const STATIC_ES = {};
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (!(k in STATIC_ES)) STATIC_ES[k] = el.textContent;
    el.textContent = LANG === 'en' && STR.en[k] ? STR.en[k] : STATIC_ES[k];
  });
  $('me-name').placeholder = T('meHolder');
  document.documentElement.style.visibility = '';
}
function resolveLang(pref) {
  return pref === 'es' ? 'es' : 'en';
}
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
let team = null;
let inbox = { unread: 0, items: [] };

function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return T('recién');
  const m = Math.round(s / 60);
  if (m < 60) return T('min', { n: m });
  const h = Math.round(m / 60);
  if (h < 24) return T('h', { n: h });
  return new Date(ts).toLocaleDateString(LANG === 'en' ? 'en-US' : 'es-AR', { day: 'numeric', month: 'short' });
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
  LANG = resolveLang(settings.lang);
  applyLang();
  $('lang').value = settings.lang === 'es' ? 'es' : 'en';
  $('resolved').checked = !!settings.showResolved;
  if (XTEAMS) {
    ({ team = null, teamInbox: inbox = inbox } = await chrome.storage.local.get(['team', 'teamInbox']));
    if (team && inbox.unread) view = 'inbox';
    renderTeam();
  }
  renderMe();
  render();
  if (team) askTeam('GET', '/inbox').catch(() => {}); // lo último; al llegar se redibuja solo
}

async function render() {
  $('tab-page').setAttribute('aria-selected', view === 'page');
  $('tab-all').setAttribute('aria-selected', view === 'all');
  $('tab-inbox').setAttribute('aria-selected', view === 'inbox');
  $('tab-page').disabled = !pageKey;
  $('resolved-row').hidden = view === 'inbox';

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
  if (view === 'inbox') return renderInbox(list);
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
      const first = c0.text || (nImg ? (nImg === 1 ? T('image') : T('images', { n: nImg })) : '');
      const last = t.comments[t.comments.length - 1];
      const replies = t.comments.length - 1;
      const tUrl = t.url || p.url;
      const tShort = tUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      html += `<button class="item${t.resolved ? ' resolved' : ''}" data-key="${esc(p.key)}" data-url="${esc(tUrl)}" data-id="${t.id}" title="${esc(T('openIn', { u: tUrl }))}">
        <span class="num">${t.n}</span>
        <span class="body">
          ${view === 'page' ? '' : ''}<span class="snippet">${esc(first)}</span>
          <span class="sub">${esc(T('inPage', { n: t.n, u: tShort }))} · ${timeAgo(last ? last.createdAt : t.createdAt)}${replies ? ` · ${replies} ${T(replies === 1 ? 'reply' : 'replies')}` : ''}${t.resolved ? ` · ${T('resolved')}` : ''}</span>
        </span>
      </button>`;
    }
  }
  list.innerHTML =
    html ||
    `<div class="empty">${
      view === 'page'
        ? T('emptyPage', { k: KEY_C })
        : T('emptyAll')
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
$('tab-inbox').addEventListener('click', () => { view = 'inbox'; render(); });
$('tab-all').addEventListener('click', () => { view = 'all'; render(); });

async function saveSettings(patch) {
  settings = { ...settings, ...patch };
  await chrome.storage.local.set({ settings });
}
$('resolved').addEventListener('change', async (e) => {
  await saveSettings({ showResolved: e.target.checked });
  render();
});
// ---------- Tu nombre ----------
function initialsOf(n) {
  const p = String(n || '').trim().split(/\s+/).filter(Boolean);
  return p.length ? (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() : '?';
}
function renderMe(editing) {
  const name = (settings.name || '').trim();
  if (typeof renderInvite === 'function') renderInvite();
  const ask = editing || !name;
  $('me-ask').hidden = !ask || !$('team-form').hidden; // al entrar ya se pide el nombre
  $('me-show').hidden = ask;
  if (name) {
    $('me-who').textContent = name;
    $('me-av').textContent = initialsOf(name);
  }
  if (editing) {
    $('me-name').value = name;
    $('me-name').focus();
    $('me-name').select();
  }
}
$('me-edit').addEventListener('click', () => renderMe(true));

// ---------- Invitar a alguien (con el nombre de la persona) ----------
function renderInvite() {
  const name = (settings.name || '').trim();
  $('inv-d').textContent = name ? T('invD', { n: name }) : T('invNoName');
}
function invite(medium) {
  const name = (settings.name || '').trim();
  if (!name) { renderMe(true); showNote(T('invNoName')); return null; }
  const u = `https://comentalo.app/?de=${encodeURIComponent(name)}&utm_source=invite&utm_medium=${medium}&utm_campaign=invite`;
  return { subject: T('invSubj', { n: name }), body: T('invBody', { n: name, u }) };
}
$('inv-copy').addEventListener('click', async () => {
  const d = invite('copy'); if (!d) return;
  try { await navigator.clipboard.writeText(d.body); showNote(T('invCopied')); } catch (_) {}
});
$('inv-wa').addEventListener('click', () => {
  const d = invite('whatsapp'); if (!d) return;
  chrome.tabs.create({ url: 'https://wa.me/?text=' + encodeURIComponent(d.body) });
});
$('inv-mail').addEventListener('click', () => {
  const d = invite('email'); if (!d) return;
  chrome.tabs.create({ url: 'mailto:?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(d.body) });
});
$('me-ask').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('me-name').value.trim().slice(0, 40);
  if (!name) return $('me-name').focus();
  await saveSettings({ name });
  if (team) askTeam('POST', '/me', { name }).catch(() => {});
  // Los comentarios que decían "Vos"/"You" pasan a decir el nombre, en todas las páginas
  const all = await chrome.storage.local.get(null);
  const defaults = new Set(['Vos', 'You', '']);
  const patch = {};
  for (const [k, v] of Object.entries(all)) {
    if (!k.startsWith('page:') || !v || !Array.isArray(v.threads)) continue;
    let changed = false;
    for (const t of v.threads) for (const c of t.comments || []) if (defaults.has(c.author || '')) { c.author = name; changed = true; }
    if (changed) patch[k] = v;
  }
  if (Object.keys(patch).length) await chrome.storage.local.set(patch);
  renderMe();
  showNote(T('meSaved', { n: name }));
  render();
});
// ---------- Coméntalo xTeams ----------
// Errores de la entrada, en castellano (el servidor responde en inglés)
const SIGNIN_ES = {
  "Check your email address.": 'Revisá tu mail.',
  "Enter your name.": 'Escribí tu nombre.',
  "Coméntalo for Teams isn't open yet.": 'Coméntalo for Teams todavía no está abierto.',
  "That access code isn't right.": 'Ese código de acceso no es correcto.',
  "Email sign-in isn't set up yet.": 'La entrada por mail todavía no está configurada.',
  "We couldn't send the email. Try again in a minute.": 'No pudimos mandar el mail. Probá de nuevo en un minuto.',
  "We just sent you a code. Wait a minute before asking for another one.": 'Te acabamos de mandar un código. Esperá un minuto para pedir otro.',
  "That code expired. Ask for a new one.": 'Ese código venció. Pedí uno nuevo.',
  "Too many tries. Ask for a new code.": 'Demasiados intentos. Pedí un código nuevo.',
  "That code isn't right.": 'Ese código no es correcto.',
};
async function askTeam(method, path, body) {
  const res = await chrome.runtime.sendMessage({ type: 'team', method, path, body });
  if (!res || res.error || res.status >= 400) throw new Error((res && (res.error || (res.data && res.data.error))) || 'Error');
  return res.data;
}
function renderTeam(asking) {
  $('team').hidden = !!team;
  $('team-open').hidden = !!asking;
  $('team-form').hidden = !asking;
  renderMe();
  $('tab-inbox').hidden = !team;
  $('team-me').hidden = !team;
  if (team) $('team-who').textContent = team.user.email;
  const n = team ? inbox.unread : 0;
  $('count-inbox').hidden = !n;
  $('count-inbox').textContent = n > 99 ? '99+' : n;
  if (!team && view === 'inbox') view = pageKey ? 'page' : 'all';
}
function renderInbox(list) {
  list.innerHTML = inbox.items.map((m, i) => `<button class="item msg${m.unread ? ' new' : ''}" data-i="${i}" title="${esc(T('openIn', { u: m.url }))}">
      <span class="num" aria-hidden="true">${esc(initialsOf(m.from))}</span>
      <span class="body">
        <span class="snippet">${esc(m.text)}</span>
        <span class="sub">${esc(T(m.mention ? 'msgMention' : 'msgReply', { n: m.from }))} · ${timeAgo(m.at)} · ${esc(m.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</span>
      </span>
      ${m.unread ? `<span class="unread">${m.unread}</span>` : ''}
    </button>`).join('') || `<div class="empty">${T('emptyInbox')}</div>`;
  list.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => openMessage(inbox.items[b.dataset.i])));
}
async function openMessage(m) {
  let key = null;
  try { const u = new URL(m.url); key = 'page:' + u.origin + u.pathname; } catch (_) { return; }
  await chrome.storage.local.set({ pendingTeam: { id: m.tid, url: m.url, at: Date.now() } });
  // Si ya estás en esa página, se abre ahí mismo
  if (key !== pageKey || !$('reload').hidden) await chrome.tabs.create({ url: m.url });
  window.close();
}
$('team-open').addEventListener('click', () => {
  renderTeam(true);
  $('team-name').value = settings.name || '';
  $(settings.name ? 'team-email' : 'team-name').focus();
});
$('team-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('[type="submit"]');
  const name = $('team-name').value.trim();
  $('team-err').hidden = true;
  btn.disabled = true;
  try {
    const email = $('team-email').value.trim();
    if ($('team-otp-box').hidden) {
      // Paso 1: te mandamos un código al mail
      await askTeam('POST', '/login/code', { name, email, code: $('team-code').value.trim(), lang: LANG });
      $('team-otp-note').textContent = T('teamOtpNote', { email });
      $('team-otp-box').hidden = false;
      ['team-name', 'team-email', 'team-code'].forEach((k) => ($(k).readOnly = true));
      $('team-otp').required = true;
      $('team-otp').focus();
    } else {
      // Paso 2: entrás con el código
      await askTeam('POST', '/login', { email, otp: $('team-otp').value.trim() });
      await saveSettings({ name });
      $('team-otp-box').hidden = true; $('team-otp').value = ''; $('team-otp').required = false;
      ['team-name', 'team-email', 'team-code'].forEach((k) => ($(k).readOnly = false));
      renderMe();
    }
  } catch (err) {
    $('team-err').textContent = LANG === 'es' ? SIGNIN_ES[err.message] || err.message : err.message;
    $('team-err').hidden = false;
  }
  btn.disabled = false;
});
$('team-out').addEventListener('click', () => askTeam('POST', '/logout').catch((err) => showNote(err.message)));
if (XTEAMS) chrome.storage.onChanged.addListener((ch, area) => {
  if (area !== 'local' || (!ch.team && !ch.teamInbox)) return;
  if (ch.team) team = ch.team.newValue || null;
  if (ch.teamInbox) inbox = ch.teamInbox.newValue || { unread: 0, items: [] };
  renderTeam(!team && !$('team-form').hidden);
  render();
});

$('lang').addEventListener('change', async (e) => {
  await saveSettings({ lang: e.target.value });
  LANG = resolveLang(e.target.value);
  applyLang();
  render();
  showNote(T('langNote'));
});

$('shortcuts').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

$('export').addEventListener('click', async () => {
  const btn = $('export');
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = T('exporting');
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
    showNote(T(count === 1 ? 'exported1' : 'exportedN', { n: count, f: filename }));
  } catch (_) {
    showNote(T('exportFail'));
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
    showNote(T(Object.keys(merged).length === 1 ? 'imported1' : 'importedN', { n: Object.keys(merged).length }));
    render();
  } catch (_) {
    showNote(T('importFail'));
  }
  e.target.value = '';
});

init();
setTimeout(() => (document.documentElement.style.visibility = ""), 600);
