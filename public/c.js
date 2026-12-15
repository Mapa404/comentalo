(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const card = $('card');
  const id = location.pathname.split('/').filter(Boolean)[1] || '';

  function initials(name) {
    const p = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  }
  function pretty(u) {
    try {
      const x = new URL(u);
      return (x.host + x.pathname + x.search).replace(/^www\./, '').replace(/\/$/, '');
    } catch (_) {
      return u;
    }
  }
  function when(ts) {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return 'recién';
    const m = Math.round(s / 60);
    if (m < 60) return `hace ${m} min`;
    const h = Math.round(m / 60);
    if (h < 24) return `hace ${h} h`;
    return new Date(ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function showError(msg) {
    card.className = 'card';
    card.innerHTML = `<h1 class="title">No encontramos este comentario</h1><p class="muted">${esc(msg)}</p>`;
    document.title = 'Comentario no disponible · Comentalo';
  }

  async function load() {
    if (!id) return showError('El link está incompleto.');
    let res;
    try {
      res = await fetch(`/api/c/${encodeURIComponent(id)}`);
    } catch (_) {
      return showError('No hay conexión. Revisá tu internet y volvé a cargar la página.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) return showError((data && data.error) || 'Puede que quien lo compartió lo haya dejado de compartir.');
    render(data);
  }

  function render(d) {
    const first = d.comments[0] || {};
    document.title = `${first.author || 'Alguien'} comentó en ${pretty(d.url)} · Comentalo`;
    const openUrl = d.url.split('#')[0] + '#comentalo=' + d.id;

    card.className = 'card';
    card.innerHTML = `
      <div class="head">
        <h1 class="title">Comentario <span class="num">#${d.n}</span>${d.resolved ? '<span class="badge">Resuelto</span>' : ''}</h1>
        <p class="where">en <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(pretty(d.url))}</a></p>
        ${d.title ? `<p class="page-title">${esc(d.title)}</p>` : ''}
      </div>
      <ol class="thread">
        ${d.comments
          .map(
            (c, ci) => `<li class="c">
              <span class="avatar" aria-hidden="true">${esc(initials(c.author))}</span>
              <div class="main">
                <p class="who"><strong>${esc(c.author)}</strong> <span class="time">${when(c.createdAt)}</span></p>
                ${c.text ? `<p class="text">${esc(c.text)}</p>` : ''}
                ${
                  c.images && c.images.length
                    ? `<div class="imgs${c.images.length > 1 ? ' many' : ''}">${c.images
                        .map(
                          (src, i) =>
                            `<button type="button" data-img="${ci}:${i}" aria-label="Ver imagen ${i + 1} en grande"><img src="${src}" alt="Imagen ${i + 1} del comentario de ${esc(c.author)}"></button>`
                        )
                        .join('')}</div>`
                    : ''
                }
              </div>
            </li>`
          )
          .join('')}
      </ol>
      <div class="actions">
        <a class="btn" href="${esc(openUrl)}">Ver en la página</a>
        <p class="hint">Si tenés la extensión <strong>Comentalo</strong> en Chrome, vas a ver el comentario marcado sobre la web.</p>
      </div>`;

    card.querySelectorAll('[data-img]').forEach((b) =>
      b.addEventListener('click', () => {
        const [ci, i] = b.dataset.img.split(':').map(Number);
        openLightbox(d.comments[ci].images[i], b);
      })
    );
  }

  // Imagen en grande
  const lb = $('lightbox');
  let lastFocus = null;
  function openLightbox(src, from) {
    lastFocus = from;
    $('lb-img').src = src;
    $('lb-download').href = src;
    $('lb-download').download = `comentalo-${id}.${src.startsWith('data:image/png') ? 'png' : src.startsWith('data:image/jpeg') ? 'jpg' : 'webp'}`;
    lb.hidden = false;
    $('lb-close').focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  $('lb-close').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb.hidden) closeLightbox();
  });

  load();
})();
