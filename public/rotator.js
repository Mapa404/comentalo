/* Coméntalo · la palabra resaltada del título va cambiando */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const WORDS = {
    en: ['the text', 'the image', 'the button', 'the section', 'the GIF', 'the video', 'the layout'],
    es: ['el texto', 'la imagen', 'el botón', 'la sección', 'el GIF', 'el video', 'el diseño'],
  };
  const lang = () => (typeof window.comentaloLang === 'function' && window.comentaloLang() === 'es' ? 'es' : 'en');
  let i = 0;
  let lastLang = lang();
  const tick = () => {
    if (document.hidden) return;
    const mark = document.querySelector('.hero h1 .mark');
    const word = mark && mark.querySelector('.mk-w');
    if (!word) return;
    const l = lang();
    if (l !== lastLang) { lastLang = l; i = 0; mark.style.width = ''; return; }
    const list = WORDS[l];
    i = (i + 1) % list.length;
    const from = mark.getBoundingClientRect().width;
    mark.style.width = from + 'px';
    word.classList.add('out');
    setTimeout(() => {
      word.textContent = list[i];
      word.classList.remove('out');
      word.classList.add('in');
      const pad = parseFloat(getComputedStyle(mark).paddingLeft) + parseFloat(getComputedStyle(mark).paddingRight);
      mark.style.width = word.getBoundingClientRect().width + pad + 'px';
      requestAnimationFrame(() => requestAnimationFrame(() => word.classList.remove('in')));
    }, 250);
  };
  setTimeout(() => setInterval(tick, 2200), 1200);
})();
