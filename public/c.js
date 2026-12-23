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
  function host(u) {
    try {
      return new URL(u).host.replace(/^www\./, '');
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
    // Notion lleva todos los comentarios de la página: no va en el link de uno solo
    if (notionTest && isPage) fetch('/api/notion/status')
      .then((x) => (x.ok ? x.json() : null))
      .then((x) => {
        if (!x || !x.on) return;
        notionOn = true;
        const m = $('sh-dlm');
        if (!m) return;
        const tmp = document.createElement('div');
        tmp.innerHTML = downloadHtml();
        const a = tmp.querySelector('.sh-dlm a');
        a.addEventListener('click', () => { toggleDownload(false); closeNote(); });
        m.append(a);
        card.querySelector('.sh-dlt').textContent = t('c.export');
      })
      .catch(() => {});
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
    ext: '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5L7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/></svg>',
    dl: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M4.8 7L8 10.2 11.2 7M3.5 13h9"/></svg>',
    x: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    down: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5L8 10l3.5-3.5"/></svg>',
  };

  // Sobre qué está el comentario: "Sobre Block". La etiqueta HTML va en los detalles técnicos
  function targetText(d) {
    if (d.quote && d.quote.text) return '';
    if (!d.target) return '';
    return `${t('c.target')} ${String(d.target).split(' · ')[0]}`;
  }

  const mediaOf = (c) => (c.images || []).map(safeSrc).filter(Boolean);
  const isClosed = (d) => ['resolved', 'wontfix'].includes(statusOf(d));

  function detailRows(d) {
    const e = (d.comments[0] || {}).env;
    const rows = [];
    if (d.target && !(d.quote && d.quote.text)) {
      const [nm, tag] = String(d.target).split(' · ');
      if (tag) rows.push([t('c.element'), `${nm} (${tag})`]);
    }
    if (e && typeof e === 'object') {
      if (e.os) rows.push([t('c.system'), e.os]);
      if (e.browser) rows.push([t('c.browser'), e.browser]);
      if (e.vw && e.vh) rows.push([t('c.window'), `${e.vw} × ${e.vh}`]);
      if (e.sw && e.sh) rows.push([t('c.screen'), `${e.sw} × ${e.sh}${e.dpr && e.dpr !== 1 ? ` @${e.dpr}x` : ''}`]);
    }
    return rows;
  }

  // Miniatura: imagen o primer cuadro del video
  function thumbHtml(src) {
    return isVideo(src)
      ? `<video src="${src}#t=0.1" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>`
      : `<img src="${src}" alt="">`;
  }

  // Capturas de un mensaje: una a la vista y el resto en miniaturas (al imprimir salen todas)
  function stageHtml(c, ti, ci) {
    const media = mediaOf(c);
    if (!media.length) return '';
    return `<div class="sh-stage" data-stage="${ti}:${ci}">${media
      .map((src, i) => {
        const v = isVideo(src);
        const alt = esc(t(v ? 'c.video' : 'c.image', { n: i + 1, author: c.author }));
        const view = esc(t('c.view', { kind: t(v ? 'c.kind.video' : 'c.kind.image'), n: i + 1 }));
        return `<button type="button" class="sh-shot" data-img="${ti}:${ci}:${i}" aria-label="${view}"${i ? ' hidden' : ''}>${
          v
            ? `<video src="${src}" muted loop ${i ? '' : 'autoplay '}playsinline preload="metadata" aria-label="${alt}"></video>`
            : `<img src="${src}" alt="${alt}">`
        }</button>`;
      })
      .join('')}</div>`;
  }
  function pickerHtml(c, ti, ci) {
    const media = mediaOf(c);
    if (media.length < 2) return '';
    return `<div class="sh-picks" role="group" aria-label="${esc(t('c.shots'))}">${media
      .map((src, i) => `<button type="button" class="sh-pick" data-pick="${ti}:${ci}:${i}" aria-pressed="${!i}" aria-label="${esc(t('c.shotN', { n: i + 1 }))}">${thumbHtml(src)}</button>`)
      .join('')}</div>`;
  }

  // Una tarjeta por hilo: el comentario es el título, abajo la captura, las acciones y las respuestas.
  // En la página de varios comentarios cada tarjeta se abre y se cierra.
  function threadCard(d, ti) {
    const [c, ...replies] = d.comments;
    const open = !isPage || ti === openTi;
    const media = mediaOf(c);
    const n = media.length;
    const text = String(c.text || '').trim();
    const meta = [
      esc(c.author),
      when(c.createdAt),
      esc(targetText(d)),
      isPage && n > 1 ? esc(t('c.nShots', { n })) : '',
      isPage && replies.length ? esc(t(replies.length === 1 ? 'c.reply1' : 'c.replyN', { n: replies.length })) : '',
    ].filter(Boolean).join(' · ');
    const rows = detailRows(d);
    const link = !isPage || d.id ? `${d.url.split('#')[0]}#comentalo=${d.id || id}` : '';
    const inner = `
          <span class="sh-pin${isClosed(d) ? ' done' : ''}" aria-hidden="true">${esc(d.n)}</span>
          <span class="sh-tt">
            <span class="sh-title${text.length > 160 ? ' long' : ''}"><span class="vh">${esc(t('c.comment'))} #${esc(d.n)}: </span>${esc(text || t('c.comment'))}</span>
            <span class="sh-meta">${meta}</span>
          </span>
          <span class="sh-chips">${chipsHtml(d)}</span>
          ${isPage && n ? `<span class="sh-thumb">${thumbHtml(media[0])}</span>` : ''}
          ${isPage ? `<span class="sh-chev">${ICON.down}</span>` : ''}`;
    return `<article class="sh-card sh-thread${open ? ' open' : ''}${isClosed(d) ? ' closed' : ''}" data-ti="${ti}">
      <h2 class="sh-h">${
        isPage
          ? `<button type="button" class="sh-th" data-toggle="${ti}" aria-expanded="${open}" aria-controls="sh-b-${ti}">${inner}</button>`
          : `<span class="sh-th">${inner}</span>`
      }</h2>
      <div class="sh-b" id="sh-b-${ti}"${open ? '' : ' hidden'}>
        ${d.quote && d.quote.text ? `<blockquote class="sh-quote">${esc(d.quote.text)}</blockquote>` : ''}
        ${stageHtml(c, ti, 0)}
        <div class="sh-bar">
          ${link ? `<a class="sh-btn primary" href="${esc(link)}">${esc(t('c.open'))}</a>` : ''}
          ${rows.length ? `<button type="button" class="sh-detb" data-det="${ti}" aria-expanded="false" aria-controls="sh-d-${ti}">${esc(t('c.details'))}${ICON.down}</button>` : ''}
          ${pickerHtml(c, ti, 0)}
        </div>
        ${rows.length ? `<dl class="sh-dl" id="sh-d-${ti}" hidden>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        ${replies
          .map((x, i) => `<div class="sh-msg">
            <span class="sh-av" aria-hidden="true">${esc(initials(x.author))}</span>
            <div class="sh-body">
              <p class="sh-who"><strong>${esc(x.author)}</strong> <span>${when(x.createdAt)}</span></p>
              ${x.text ? `<p class="sh-text">${esc(x.text)}</p>` : ''}
              ${stageHtml(x, ti, i + 1)}
              ${pickerHtml(x, ti, i + 1)}
            </div>
          </div>`)
          .join('')}
      </div>
    </article>`;
  }

  // Filtros: siempre que haya más de un comentario; los que no tienen ninguno quedan apagados
  let filter = null;
  let openTi = -1;
  const FILTERS = { pending: (d) => !isClosed(d), closed: isClosed, all: () => true };
  function filtersHtml(threads) {
    if (!filter) return '';
    return `<div class="sh-filters" role="group" aria-label="${esc(t('c.filter'))}">${Object.keys(FILTERS)
      .map((k) => {
        const n = threads.filter(FILTERS[k]).length;
        return `<button type="button" data-filter="${k}" aria-pressed="${k === filter}"${n ? '' : ' disabled'}>${esc(t('c.f.' + k))} <span>${n}</span></button>`;
      })
      .join('')}</div>`;
  }
  // PDF, CSV y Notion en un solo botón. Notion aparece solo si la conexión está configurada
  let notionOn = false;
  // En prueba: solo lo ve quien entró una vez con ?prueba=notion (se apaga con ?prueba=no).
  // Al lanzarlo, borrar notionTest y volver a poner la sección «h-notion» en privacidad.html
  const notionTest = (() => {
    const q = new URLSearchParams(location.search).get('prueba');
    try {
      if (q === 'notion') localStorage.setItem('comentalo-prueba-notion', '1');
      if (q === 'no') localStorage.removeItem('comentalo-prueba-notion');
      return localStorage.getItem('comentalo-prueba-notion') === '1';
    } catch (_) {
      return q === 'notion';
    }
  })();
  let notionFailed = new URLSearchParams(location.search).get('notion') === 'error';
  // El aviso se muestra una vez: se limpia la dirección para que no vuelva al recargar o compartir
  if (new URLSearchParams(location.search).has('notion')) {
    const u = new URL(location.href);
    u.searchParams.delete('notion');
    history.replaceState(null, '', u);
  }
  function closeNote() {
    notionFailed = false;
    const n = card.querySelector('.sh-note');
    if (n) n.remove();
  }
  function downloadHtml() {
    const item = (k, attr) => `<button type="button" ${attr}><strong>${esc(t(`c.dl.${k}`))}</strong><span>${esc(t(`c.dl.${k}D`))}</span></button>`;
    return `<div class="sh-dlw"><button type="button" class="sh-btn" data-dl aria-expanded="false" aria-controls="sh-dlm">${ICON.dl}<span class="sh-dlt">${esc(t(notionOn ? 'c.export' : 'c.download'))}</span>${ICON.down}</button>
      <div class="sh-dlm" id="sh-dlm" hidden>${item('pdf', 'data-pdf')}${item('csv', 'data-csv')}${
        notionOn
          ? `<a href="/api/notion/start?k=${isPage ? 'p' : 'c'}&amp;id=${encodeURIComponent(id)}&amp;lang=${window.i18n && window.i18n.lang === 'en' ? 'en' : 'es'}" target="_blank" rel="noopener"><strong>${esc(t('c.dl.notion'))}</strong><span>${esc(t('c.dl.notionD'))}</span></a>`
          : ''
      }</div></div>`;
  }
  function toggleDownload(on) {
    const m = $('sh-dlm');
    if (!m) return;
    m.hidden = !on;
    card.querySelector('[data-dl]').setAttribute('aria-expanded', String(on));
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sh-dlw') || e.target.closest('.sh-dlm')) toggleDownload(false);
  });
  document.addEventListener('keydown', (e) => {
    const m = $('sh-dlm');
    if (e.key !== 'Escape' || !m || m.hidden) return;
    toggleDownload(false);
    card.querySelector('[data-dl]').focus();
  });
  function applyFilter(threads) {
    card.querySelectorAll('.sh-thread').forEach((x) => (x.hidden = !!filter && !FILTERS[filter](threads[+x.dataset.ti])));
    card.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  }
  function setOpen(ti) {
    openTi = ti;
    card.querySelectorAll('.sh-thread').forEach((x) => {
      const on = +x.dataset.ti === ti;
      x.classList.toggle('open', on);
      x.querySelector('.sh-b').hidden = !on;
      x.querySelector('[data-toggle]').setAttribute('aria-expanded', String(on));
    });
    syncVideos();
  }
  // Solo se reproduce el video que está a la vista
  function syncVideos() {
    card.querySelectorAll('.sh-shot video').forEach((v) => {
      if (v.closest('[hidden]')) v.pause();
      else v.play().catch(() => {});
    });
  }
  // Las capturas más chicas que la tarjeta van centradas, con aire alrededor
  function fitShot(img) {
    const w = img.naturalWidth;
    if (w) img.closest('.sh-shot').classList.toggle('small', w < 740 || img.naturalHeight / w > 0.75);
  }

  function render() {
    if (error) return showError();
    if (!data) return;
    const d = data;
    const threads = isPage ? d.threads : [d];
    const many = isPage && threads.length > 1;
    const openUrl = `${d.url.split('#')[0]}#comentalo-p=${d.id}`;
    if (isPage && openTi === -1) {
      if (threads.length > 1) filter = threads.every(isClosed) ? 'all' : 'pending';
      openTi = threads.findIndex(filter ? FILTERS[filter] : FILTERS.all);
    }
    if (isPage) {
      document.title = t('c.titleAll', { n: threads.length, where: pretty(d.url) });
    } else {
      const first = d.comments[0] || {};
      document.title = t('c.titleFor', { author: first.author || t('c.someone'), where: pretty(d.url) });
    }
    const lang = window.i18n && window.i18n.lang === 'en' ? 'en-US' : 'es-AR';
    const date = d.sharedAt ? new Date(d.sharedAt).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    const meta = [date ? t('c.sharedOn', { date }) : '', t(many ? 'c.anyoneAll' : 'c.anyoneOne')].filter(Boolean).join(' · ');

    card.className = 'sh';
    card.innerHTML = `
      <header class="sh-head">
        <div class="sh-head-t">
          <h1>${esc(many ? t('c.h1All', { n: threads.length }) : t('c.h1One'))} <a href="${esc(d.url)}" title="${esc(pretty(d.url))}" target="_blank" rel="noopener">${esc(host(d.url))}&nbsp;${ICON.ext}<span class="vh"> (${esc(t('c.newTab'))})</span></a></h1>
          <p class="sh-ptitle">${esc(d.title || pretty(d.url))}</p>
          <p class="sh-when">${esc(meta)}</p>
        </div>
        ${many ? `<a class="sh-btn primary" href="${esc(openUrl)}">${esc(t('c.openAll'))}</a>` : downloadHtml()}
      </header>
      ${notionFailed ? `<div class="sh-note" role="alert"><p>${esc(t('c.dl.notionErr'))}</p><button type="button" data-note aria-label="${esc(t('c.close'))}">${ICON.x}</button></div>` : ''}
      ${many ? `<div class="sh-tools">${filtersHtml(threads)}${downloadHtml()}</div>` : ''}
      ${threads.map((th, ti) => threadCard(th, ti)).join('')}
      <aside class="sh-promo">
        <div><p class="sh-promo-t">${esc(t(isPage ? 'c.promoAll' : 'c.promoOne'))}</p><p>${esc(t('c.promoD'))}</p></div>
        <a class="sh-btn primary" href="${STORE}" rel="noopener">${esc(t('c.install'))}</a>
      </aside>
      <p class="print-only exported">${esc(t('c.exported', { date: new Date().toLocaleString(document.documentElement.lang || 'en'), url: location.href }))}</p>`;

    card.querySelector('[data-dl]').addEventListener('click', () => toggleDownload($('sh-dlm').hidden));
    const pdfBtn = card.querySelector('[data-pdf]');
    if (pdfBtn) pdfBtn.addEventListener('click', async () => {
      await Promise.all([...card.querySelectorAll('.sh-shot img')].map((x) => x.decode().catch(() => {})));
      card.querySelectorAll('video').forEach((v) => { try { v.pause(); v.currentTime = 0; } catch (_) {} });
      const prev = document.title;
      const slug = (d.title || pretty(d.url) || 'comments').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
      document.title = 'Comentalo-' + slug;
      window.print();
      setTimeout(() => { document.title = prev; }, 500);
    });
    const csvBtn = card.querySelector('[data-csv]');
    if (csvBtn) csvBtn.addEventListener('click', () => downloadCSV(d, threads));

    const noteBtn = card.querySelector('[data-note]');
    if (noteBtn) noteBtn.addEventListener('click', closeNote);
    applyFilter(threads);
    card.querySelectorAll('.sh-shot img').forEach((x) => (x.complete ? fitShot(x) : x.addEventListener('load', () => fitShot(x))));
    card.querySelectorAll('[data-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        filter = b.dataset.filter;
        applyFilter(threads);
        // Que siempre quede uno abierto entre los que se ven
        if (openTi < 0 || !FILTERS[filter](threads[openTi])) setOpen(threads.findIndex(FILTERS[filter]));
      })
    );
    card.querySelectorAll('[data-toggle]').forEach((b) =>
      b.addEventListener('click', () => {
        const ti = +b.dataset.toggle;
        setOpen(ti === openTi ? -2 : ti);
        // Al cerrarse el de arriba, el que se abrió puede quedar fuera de la vista
        if (openTi === ti && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start' });
      })
    );
    card.querySelectorAll('[data-det]').forEach((b) =>
      b.addEventListener('click', () => {
        const dl = $('sh-d-' + b.dataset.det);
        dl.hidden = !dl.hidden;
        b.setAttribute('aria-expanded', String(!dl.hidden));
      })
    );
    card.querySelectorAll('[data-pick]').forEach((b) =>
      b.addEventListener('click', () => {
        const [ti, ci, i] = b.dataset.pick.split(':');
        card.querySelectorAll(`[data-stage="${ti}:${ci}"] .sh-shot`).forEach((x, k) => (x.hidden = k !== +i));
        b.parentElement.querySelectorAll('.sh-pick').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        syncVideos();
      })
    );
    syncVideos();

    card.querySelectorAll('[data-img]').forEach((b) =>
      b.addEventListener('click', () => {
        const [ti, ci, i] = b.dataset.img.split(':').map(Number);
        const media = mediaOf(threads[ti].comments[ci]);
        openLightbox(media[i], b);
      })
    );
  }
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
