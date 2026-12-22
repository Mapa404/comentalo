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
  // Dispositivo desde el que se dejó el comentario
  function envText(e) {
    if (!e || typeof e !== 'object') return '';
    const p = [];
    if (e.os) p.push(e.os);
    if (e.browser) p.push(e.browser);
    if (e.vw && e.vh) p.push(`${t('c.window')} ${e.vw} × ${e.vh}`);
    if (e.sw && e.sh) p.push(`${t('c.screen')} ${e.sw} × ${e.sh}${e.dpr && e.dpr !== 1 ? ` @${e.dpr}x` : ''}`);
    return p.join(' · ');
  }
  const STATUS = ['open', 'progress', 'wontfix', 'resolved'];
  const TYPES = ['bug', 'change', 'copy', 'idea'];
  const statusOf = (d) => (d.resolved ? 'resolved' : STATUS.includes(d.status) ? d.status : 'open');
  function chipsHtml(d) {
    const st = statusOf(d);
    return `${TYPES.includes(d.type) ? `<span class="chip t-${d.type}">${esc(t('c.type.' + d.type))}</span>` : ''}${st !== 'open' ? `<span class="chip s-${st}">${esc(t('c.status.' + st))}</span>` : ''}`;
  }
  function csvCell(v) {
    const x = v == null ? '' : String(v);
    return /[",\n\r]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
  }
  function downloadCSV(d, threads) {
    const rows = [['#', 'Status', 'Type', 'Quote / element', 'Author', 'Comment', 'Date', 'Attachments', 'Page', 'OS', 'Browser', 'Window', 'Screen']];
    for (const th of threads) {
      (th.comments || []).forEach((c, i) => {
        const e = c.env || {};
        rows.push([
          i === 0 ? th.n : `${th.n}.${i}`,
          i === 0 ? t('c.status.' + statusOf(th)) : '',
          i === 0 && TYPES.includes(th.type) ? t('c.type.' + th.type) : '',
          i === 0 ? (th.quote && th.quote.text) || th.target || '' : '',
          c.author || '',
          c.text || '',
          new Date(c.createdAt || Date.now()).toISOString().replace('T', ' ').slice(0, 16),
          (c.images || []).length,
          th.url || d.url,
          e.os || '',
          e.browser || '',
          e.vw ? `${e.vw}x${e.vh}` : '',
          e.sw ? `${e.sw}x${e.sh}${e.dpr && e.dpr !== 1 ? `@${e.dpr}x` : ''}` : '',
        ]);
      });
    }
    const csv = '\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const slug = (d.title || pretty(d.url) || 'comments').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
    a.download = `Comentalo-${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  const STORE = 'https://chromewebstore.google.com/detail/com%C3%A9ntalo/lmiadokbjehjccfiiojedlibgjmjkica?utm_source=comentalo&utm_medium=web&utm_campaign=comentario_compartido';
  const ICON = {
    globe: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="8" cy="8" r="5.6"/><path d="M2.4 8h11.2M8 2.4c1.6 1.6 2.3 3.5 2.3 5.6S9.6 12 8 13.6C6.4 12 5.7 10.1 5.7 8S6.4 4 8 2.4z"/></svg>',
    ext: '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5L7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/></svg>',
    dl: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M4.8 7L8 10.2 11.2 7M3.5 13h9"/></svg>',
    expand: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9"/></svg>',
    down: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5L8 10l3.5-3.5"/></svg>',
  };

  // Sobre qué está el comentario: "On Block (DIV)"
  function targetText(d) {
    if (d.quote && d.quote.text) return '';
    if (!d.target) return '';
    const [nm, tag] = String(d.target).split(' · ');
    return `${t('c.target')} ${nm}${tag ? ` (${tag})` : ''}`;
  }

  function attLabel(d, src, ci, i) {
    if (isVideo(src)) return 'Video';
    if (ext(src) === 'gif') return 'GIF';
    return ci === 0 && i === 0 && d.target ? t('c.shot') : t('c.imageLabel');
  }

  function detailsHtml(e) {
    if (!e || typeof e !== 'object') return '';
    const rows = [];
    if (e.os) rows.push([t('c.system'), e.os]);
    if (e.browser) rows.push([t('c.browser'), e.browser]);
    if (e.vw && e.vh) rows.push([t('c.window'), `${e.vw} × ${e.vh}`]);
    if (e.sw && e.sh) rows.push([t('c.screen'), `${e.sw} × ${e.sh}${e.dpr && e.dpr !== 1 ? ` @${e.dpr}x` : ''}`]);
    if (!rows.length) return '';
    return `<details class="sh-det"><summary>${esc(t('c.details'))}${ICON.down}</summary>
      <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>`;
  }

  // Una tarjeta por hilo: encabezado + mensajes
  function threadCard(d, ti) {
    const st = statusOf(d);
    const tt = targetText(d);
    const headId = `th-${ti}`;
    return `<article class="sh-card" aria-labelledby="${headId}">
      <header class="sh-th">
        <span class="sh-pin${st === 'resolved' ? ' done' : ''}" aria-hidden="true">${esc(d.n)}</span>
        <div class="sh-tt">
          <h2 id="${headId}">${esc(t('c.comment'))}<span class="vh"> #${esc(d.n)}</span></h2>
          ${tt ? `<p>${esc(tt)}</p>` : ''}
        </div>
        <div class="sh-chips">${chipsHtml(d)}</div>
      </header>
      ${d.quote && d.quote.text ? `<blockquote class="sh-quote">${esc(d.quote.text)}</blockquote>` : ''}
      ${d.comments
        .map((c, ci) => {
          const media = (c.images || []).map(safeSrc).filter(Boolean);
          return `<div class="sh-msg">
            <span class="sh-av" aria-hidden="true">${esc(initials(c.author))}</span>
            <div class="sh-body">
              <p class="sh-who"><strong>${esc(c.author)}</strong> <span>${when(c.createdAt)}</span></p>
              ${c.text ? `<p class="sh-text">${esc(c.text)}</p>` : ''}
              ${media
                .map((src, i) => {
                  const v = isVideo(src);
                  const lab = attLabel(d, src, ci, i);
                  const alt = t(v ? 'c.video' : 'c.image', { n: i + 1, author: c.author });
                  const view = esc(t('c.view', { kind: t(v ? 'c.kind.video' : 'c.kind.image'), n: i + 1 }));
                  return `<figure class="sh-cap">
                    <figcaption><span>${esc(lab)}</span><button type="button" data-img="${ti}:${ci}:${i}" aria-label="${view}">${ICON.expand}</button></figcaption>
                    <button type="button" class="sh-media" data-img="${ti}:${ci}:${i}" aria-label="${view}">${v
                      ? `<video src="${src}" muted loop autoplay playsinline preload="metadata" aria-label="${esc(alt)}"></video>`
                      : `<img src="${src}" alt="${esc(alt)}" loading="lazy">`}</button>
                  </figure>`;
                })
                .join('')}
              ${detailsHtml(c.env)}
            </div>
          </div>`;
        })
        .join('')}
    </article>`;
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
    const lang = window.i18n && window.i18n.lang === 'en' ? 'en-US' : 'es-AR';
    const date = d.sharedAt ? new Date(d.sharedAt).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    const meta = [date ? t('c.sharedOn', { date }) : '', t(isPage ? 'c.anyoneAll' : 'c.anyoneOne')].filter(Boolean).join(' · ');

    card.className = 'sh';
    card.innerHTML = `
      <section class="sh-card sh-sum" aria-labelledby="sh-h1">
        <div class="sh-sum-t">
          <h1 id="sh-h1">${esc(t(isPage ? 'c.sharedAll' : 'c.sharedOne'))}${isPage ? ` <span class="sh-count">${threads.length}</span>` : ''}</h1>
          <p>${esc(meta)}</p>
        </div>
        <div class="sh-page">
          <span class="sh-ic">${ICON.globe}</span>
          <div class="sh-page-t">
            <p class="sh-url">${esc(pretty(d.url))}</p>
            ${d.title ? `<p class="sh-ptitle">${esc(d.title)}</p>` : ''}
          </div>
          <a class="sh-btn link" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(t('c.openPage'))}${ICON.ext}<span class="vh"> (${esc(t('c.newTab'))})</span></a>
        </div>
        <div class="sh-acts">
          <a class="sh-btn primary" href="${esc(openUrl)}">${esc(t('c.open'))}</a>
          <button class="sh-btn" type="button" data-pdf>${ICON.dl}${esc(t('c.pdf'))}</button>
          <button class="sh-btn" type="button" data-csv>${ICON.dl}${esc(t('c.csv'))}</button>
        </div>
      </section>
      ${threads.map((th, ti) => threadCard(th, ti)).join('')}
      <aside class="sh-promo">
        <div><p class="sh-promo-t">${esc(t(isPage ? 'c.promoAll' : 'c.promoOne'))}</p><p>${esc(t('c.promoD'))}</p></div>
        <a class="sh-btn primary" href="${STORE}" rel="noopener">${esc(t('c.install'))}</a>
      </aside>
      <p class="print-only exported">${esc(t('c.exported', { date: new Date().toLocaleString(document.documentElement.lang || 'en'), url: location.href }))}</p>`;

    const pdfBtn = card.querySelector('[data-pdf]');
    if (pdfBtn) pdfBtn.addEventListener('click', () => {
      card.querySelectorAll('video').forEach((v) => { try { v.pause(); v.currentTime = 0; } catch (_) {} });
      const prev = document.title;
      const slug = (d.title || pretty(d.url) || 'comments').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
      document.title = 'Comentalo-' + slug;
      window.print();
      setTimeout(() => { document.title = prev; }, 500);
    });
    const csvBtn = card.querySelector('[data-csv]');
    if (csvBtn) csvBtn.addEventListener('click', () => downloadCSV(d, threads));

    card.querySelectorAll('[data-img]').forEach((b) =>
      b.addEventListener('click', () => {
        const [ti, ci, i] = b.dataset.img.split(':').map(Number);
        const media = (threads[ti].comments[ci].images || []).map(safeSrc).filter(Boolean);
        openLightbox(media[i], b);
      })
    );
  }
  // Al imprimir o guardar en PDF, los detalles técnicos van abiertos
  let detState = [];
  window.addEventListener('beforeprint', () => {
    detState = [...document.querySelectorAll('.sh-det')].map((x) => x.open);
    document.querySelectorAll('.sh-det').forEach((x) => (x.open = true));
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('.sh-det').forEach((x, i) => (x.open = !!detState[i]));
  });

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
