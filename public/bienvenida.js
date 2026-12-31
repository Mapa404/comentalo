/* Coméntalo · página de bienvenida: tilda los pasos a medida que la persona usa la extensión */
(() => {
  const KEY = 'comentalo-welcome';
  const ORDER = ['pin', 'mode', 'quote', 'element', 'share', 'panel'];
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '') || /Mac OS X/.test(navigator.userAgent);

  // En Windows (y Linux), el GIF del paso 2 muestra Alt + C y una ventana de Windows
  function modeGif() {
    if (isMac) return;
    const fig = document.querySelector('[data-step="mode"] .wl-fig');
    if (!fig) return;
    const img = fig.querySelector('img'), src = fig.querySelector('source');
    if (img && !/tour-mode-win-/.test(img.src)) {
      img.src = img.getAttribute('src').replace('tour-mode-', 'tour-mode-win-');
      img.height = 541;
      img.alt = img.alt.replace('Option C', 'Alt + C').replace('Opción C', 'Alt + C');
    }
    if (src && !/tour-mode-win-/.test(src.srcset)) src.srcset = src.getAttribute('srcset').replace('tour-mode-', 'tour-mode-win-');
  }
  function keys() {
    modeGif();
    const es = (document.documentElement.lang || '').startsWith('es');
    document.querySelectorAll('kbd.k-alt').forEach((k) => {
      k.textContent = isMac ? '⌥C' : 'Alt + C';
      // En Mac, aclarar también el atajo de Windows
      const next = k.nextElementSibling;
      if (next && next.classList.contains('k-win')) next.remove();
      if (isMac) k.insertAdjacentHTML('afterend', `<span class="k-win"> (${es ? '<kbd>Alt</kbd> + <kbd>C</kbd> en Windows' : '<kbd>Alt</kbd> + <kbd>C</kbd> on Windows'})</span>`);
    });
  }
  function paint() {
    const n = ORDER.filter((s) => done[s]).length;
    const next = ORDER.find((s) => !done[s]);
    document.querySelectorAll('.wl-step').forEach((li) => {
      const s = li.dataset.step;
      li.classList.toggle('done', !!done[s]);
      li.classList.toggle('now', s === next);
      if (done[s]) li.setAttribute('aria-label', li.querySelector('h3').textContent + ' ✓');
      else li.removeAttribute('aria-label');
    });
    const c = document.querySelector('.wl-n'); if (c) c.textContent = n;
    const bar = document.querySelector('.wl-bar span'); if (bar) bar.style.width = (n / ORDER.length) * 100 + '%';
    const fin = document.querySelector('.wl-finish'); if (fin) fin.hidden = n < ORDER.length;
    keys();
  }
  function mark(step) {
    if (!ORDER.includes(step) || done[step]) return;
    done[step] = true;
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (_) {}
    paint();
  }

  // Lo que avisa la extensión desde esta misma página
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.source !== 'comentalo-ext') return;
    const { type, kind } = e.data;
    if (type === 'mode') mark('mode');
    if (type === 'comment') { mark('mode'); mark(kind === 'quote' ? 'quote' : kind === 'element' ? 'element' : ''); }
    if (type === 'share') mark('share');
    if (type === 'panel') { mark('mode'); mark('panel'); }
  });

  const init = () => {
    paint();
    document.addEventListener('click', (e) => {
      if (e.target.closest('.wl-done')) mark('pin');
      // El selector de idioma vuelve a escribir los textos: reaplicar el estado
      if (e.target.closest('.lang [data-lang]')) setTimeout(paint, 0);
    });
    // El botón del ejemplo no hace nada a propósito: es para comentarlo
    const btn = document.getElementById('wl-btn');
    if (btn) btn.addEventListener('click', (e) => e.preventDefault());
    // Sin la extensión no hay nada para practicar
    setTimeout(() => {
      if (!document.documentElement.hasAttribute('data-comentalo-installed')) {
        const m = document.querySelector('.wl-missing'); if (m) m.hidden = false;
        const eb = document.querySelector('.wl-hero .eyebrow'); if (eb) eb.hidden = true;
      }
    }, 600);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
