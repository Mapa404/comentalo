(() => {
  const $ = (id) => document.getElementById(id);
  const t = (k, v) => (window.i18n ? window.i18n.t(k, v) : k);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const card = $('card');
  const id = location.pathname.split('/').filter(Boolean)[1] || '';
  let data = null;
  let error = null;

  const isVideo = (src) => /^data:video\//.test(src) || /\.(webm|mp4|mov)(\?|$)/i.test(src);
  const ext = (src) => {
    const m = src.match(/^data:(?:image|video)\/([a-z0-9.+-]+)/i) || src.match(/\.([a-z0-9]+)(\?|$)/i);
    const e = m ? m[1].toLowerCase() : 'webp';
    return { jpeg: 'jpg', quicktime: 'mov' }[e] || e;
  };
  // Solo adjuntos propios del sitio o imágenes inline: nada de URLs externas
  const safeSrc = (src) => (/^\/api\/media\/[a-z0-9]{12}\.[a-z0-9]+$/.test(src) || /^data:image\/(webp|jpeg|png|gif);base64,/.test(src) ? src : null);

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
    if (s < 60) return t('c.now');
    const m = Math.round(s / 60);
    if (m < 60) return t('c.min', { n: m });
    const h = Math.round(m / 60);
    if (h < 24) return t('c.hours', { n: h });
    const lang = window.i18n && window.i18n.lang === 'en' ? 'en-US' : 'es-AR';
    return new Date(ts).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function showError() {
    card.className = 'card pad';
    card.innerHTML = `<h1 class="title">${esc(t('c.notFound'))}</h1>
      <p class="muted">${esc(t(error))}</p>
      <p class="cta-row"><a class="btn-ghost" href="/">Comentalo</a></p>`;
    document.title = t('c.notFound') + ' · Comentalo';
  }

  const isPage = location.pathname.split('/').filter(Boolean)[0] === 'p';

  async function load() {
    if (!id) {
      error = 'c.err.incomplete';
      return showError();
    }
    let res;
    try {
      res = await fetch(`/api/${isPage ? 'p' : 'c'}/${encodeURIComponent(id)}`);
    } catch (_) {
      error = 'c.err.offline';
      return showError();
    }
    const d = await res.json().catch(() => null);
    if (!res.ok || !d || (isPage && !(d.threads || []).length)) {
      error = isPage ? 'c.err.goneAll' : 'c.err.gone';
      return showError();
    }
    data = d;
    render();
  }

  // Un hilo: comentario + respuestas, con sus adjuntos
  function threadHtml(d, ti) {
    return `<ol class="thread">
      ${d.comments
        .map((c, ci) => {
          const media = (c.images || []).map(safeSrc).filter(Boolean);
          return `<li class="c">
            <span class="avatar" aria-hidden="true">${esc(initials(c.author))}</span>
            <div class="main">
              <p class="who"><strong>${esc(c.author)}</strong> <span class="time">${when(c.createdAt)}</span></p>
              ${c.text ? `<p class="text">${esc(c.text)}</p>` : ''}
              ${
                media.length
                  ? `<div class="imgs${media.length > 1 ? ' many' : ''}">${media
                      .map((src, i) => {
                        const v = isVideo(src);
                        const label = t(v ? 'c.video' : 'c.image', { n: i + 1, author: c.author });
                        const tag = v
                          ? `<video src="${src}" muted loop autoplay playsinline preload="metadata" aria-label="${esc(label)}"></video><span class="tag">▶ VIDEO</span>`
                          : `<img src="${src}" alt="${esc(label)}" loading="lazy">${ext(src) === 'gif' ? '<span class="tag">GIF</span>' : ''}`;
                        return `<button type="button" data-img="${ti}:${ci}:${i}" aria-label="${esc(t('c.view', { kind: t(v ? 'c.kind.video' : 'c.kind.image'), n: i + 1 }))}">${tag}</button>`;
                      })
                      .join('')}</div>`
                  : ''
              }
            </div>
          </li>`;
        })
        .join('')}
    </ol>`;
  }

  // Qué señala el comentario: la frase citada o el elemento
  function contextHtml(d) {
    if (d.quote && d.quote.text) return `<blockquote class="quote">${esc(d.quote.text)}</blockquote>`;
    if (d.target) return `<p class="target">${esc(t('c.target'))} <strong>${esc(d.target)}</strong></p>`;
    return '';
  }

  function render() {
    if (error) return showError();
    if (!data) return;
    const d = data;
    const threads = isPage ? d.threads : [d];
    const openUrl = d.url.split('#')[0] + (isPage ? '#comentalo-p=' : '#comentalo=') + d.id;
    if (isPage) {
      document.title = t('c.titleAll', { n: threads.length, where: pretty(d.url) });
    } else {
      const first = d.comments[0] || {};
      document.title = t('c.titleFor', { author: first.author || t('c.someone'), where: pretty(d.url) });
    }

    card.className = 'card' + (isPage ? ' all' : '');
    card.innerHTML = `
      <div class="head">
        ${
          isPage
            ? `<h1 class="title">${esc(t('c.allTitle'))} <span class="num">${threads.length}</span></h1>`
            : `<h1 class="title">${esc(t('c.comment'))} <span class="num">#${d.n}</span>${d.resolved ? `<span class="badge">${esc(t('c.resolved'))}</span>` : ''}</h1>`
        }
        <p class="where">${esc(t('c.on'))} <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(pretty(d.url))}</a></p>
        ${d.title ? `<p class="page-title">${esc(d.title)}</p>` : ''}
      </div>
      ${
        isPage
          ? threads
              .map(
                (th, ti) => `<section class="th" aria-labelledby="th-${ti}">
                  <h2 class="th-title" id="th-${ti}">${esc(t('c.comment'))} <span class="num">#${th.n}</span>${th.resolved ? `<span class="badge">${esc(t('c.resolved'))}</span>` : ''}</h2>
                  ${contextHtml(th)}
                  ${threadHtml(th, ti)}
                </section>`
              )
              .join('')
          : `${contextHtml(d) ? `<div class="ctx">${contextHtml(d)}</div>` : ''}${threadHtml(d, 0)}`
      }
      <div class="actions">
        <p class="cta-row left">
          <a class="btn" href="${esc(openUrl)}">${esc(t('c.open'))}</a>
          <button class="btn-ghost" type="button" data-pdf>${PDF_SVG}${esc(t('c.pdf'))}</button>
          <a class="btn-ghost" href="https://chromewebstore.google.com/detail/com%C3%A9ntalo/lmiadokbjehjccfiiojedlibgjmjkica?utm_source=comentalo&amp;utm_medium=web&amp;utm_campaign=comentario_compartido" rel="noopener">${esc(t('c.install'))}</a>
        </p>
        <p class="hint">${esc(t(isPage ? 'c.hintAll' : 'c.hint'))}</p>
      </div>`;

    const exported = document.createElement('p');
    exported.className = 'print-only exported';
    exported.textContent = t('c.exported', { date: new Date().toLocaleString(document.documentElement.lang || 'en'), url: location.href });
    card.appendChild(exported);
    const pdfBtn = card.querySelector('[data-pdf]');
    if (pdfBtn) pdfBtn.addEventListener('click', () => {
      card.querySelectorAll('video').forEach((v) => { try { v.pause(); v.currentTime = 0; } catch (_) {} });
      const prev = document.title;
      const slug = (d.title || pretty(d.url) || 'comments').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
      document.title = 'Comentalo-' + slug;
      window.print();
      setTimeout(() => { document.title = prev; }, 500);
    });

    card.querySelectorAll('[data-img]').forEach((b) =>
      b.addEventListener('click', () => {
        const [ti, ci, i] = b.dataset.img.split(':').map(Number);
        const media = (threads[ti].comments[ci].images || []).map(safeSrc).filter(Boolean);
        openLightbox(media[i], b);
      })
    );
  }

  const PDF_SVG = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" style="margin-right:6px;vertical-align:-3px"><path d="M8 2v8m0 0l-3-3m3 3l3-3M3 12.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Adjunto en grande
  const lb = $('lightbox');
  let lastFocus = null;
  function openLightbox(src, from) {
    if (!src) return;
    lastFocus = from;
    $('lb-media').innerHTML = isVideo(src)
      ? `<video src="${src}" controls autoplay loop playsinline></video>`
      : `<img src="${src}" alt="">`;
    $('lb-download').href = src;
    $('lb-download').download = `comentalo-${id}.${ext(src)}`;
    lb.hidden = false;
    $('lb-close').focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    $('lb-media').innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }
  $('lb-close').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb.hidden) closeLightbox();
  });

  if (window.i18n) window.i18n.onChange(render);
  load();
})();
