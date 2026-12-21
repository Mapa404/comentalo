/* Coméntalo · medición del sitio (Google Analytics 4, contenedor GTM-KXMJ6H38)
   Solo mide las páginas del sitio: ni la extensión ni las páginas de comentarios
   compartidos (/c/ y /p/) cargan este archivo.

   Eventos:
   - clic_instalar      { ubicacion }          clic en "Add to Chrome"
   - extension_detectada                       volvió con la extensión instalada (una vez por navegador)
   - probar_demo        { ubicacion }          prendió la demo (botón o teclado)
   - demo_comentario                           dejó un comentario en la demo
   - ver_seccion        { seccion }            se quedó al menos 1 segundo en una sección
   - ver_teams                                 llegó a la tarjeta de Coméntalo for Teams
   - ver_teams_form                            llegó al formulario de la lista de espera
   - teams_form_inicio                         entró al campo del mail
   - teams_clic_lista                          clic en "Join the waitlist"
   - teams_error        { motivo }             mail inválido o falla al guardar
   - generate_lead      { lista }              el mail quedó guardado
   - abrir_pregunta     { pregunta }           abrió una pregunta frecuente
   - cambiar_idioma     { idioma_nuevo }

   Para no contar las visitas propias: abrir comentalo.app/?interno=1 una vez en cada
   navegador (?interno=0 lo vuelve a contar). */
(() => {
  const ID = 'GTM-KXMJ6H38';
  const GA = 'G-E0BY9BZDJY'; // propiedad "comentalo" en Analytics
  const HOSTS = ['comentalo.app', 'www.comentalo.app', 'comentalo.netlify.app'];
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
    del: (k) => { try { localStorage.removeItem(k); } catch (_) {} },
  };

  window.comentaloMedir = () => {};

  const interno = new URLSearchParams(location.search).get('interno');
  if (interno === '1') store.set('comentalo-interno', '1');
  if (interno === '0') store.del('comentalo-interno');
  if (!HOSTS.includes(location.hostname) || store.get('comentalo-interno') === '1') return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Sin publicidad en ningún lado. En el Espacio Económico Europeo, Reino Unido y Suiza, sin cookies.
  const ADS = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', { ...ADS, analytics_storage: 'granted' });
  gtag('consent', 'default', {
    ...ADS,
    analytics_storage: 'denied',
    region: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'],
  });
  gtag('js', new Date());
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
  document.head.appendChild(s);

  const idioma = () => (typeof window.comentaloLang === 'function' ? window.comentaloLang() : document.documentElement.lang.slice(0, 2));
  const medir = (evento, datos) => gtag('event', evento, { send_to: GA, idioma: idioma(), ...datos });
  window.comentaloMedir = medir;

  /* ---------- Clics ---------- */
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const instalar = e.target.closest('a[data-instalar]');
    if (instalar) return medir('clic_instalar', { ubicacion: instalar.dataset.instalar });
    const lang = e.target.closest('.lang [data-lang]');
    if (lang && lang.dataset.lang !== idioma()) medir('cambiar_idioma', { idioma_nuevo: lang.dataset.lang });
  }, true);

  document.querySelectorAll('.faq-item').forEach((d) => {
    const clave = d.querySelector('[data-pregunta]');
    d.addEventListener('toggle', () => { if (d.open && clave) medir('abrir_pregunta', { pregunta: clave.dataset.pregunta }); });
  });

  /* ---------- Hasta dónde llega: cuenta si se queda al menos 1 segundo ---------- */
  function alVer(el, fn, opciones) {
    if (!el || !('IntersectionObserver' in window)) return;
    let reloj = null;
    const io = new IntersectionObserver(([x]) => {
      clearTimeout(reloj);
      if (!x.isIntersecting) return;
      reloj = setTimeout(() => { io.disconnect(); fn(); }, 1000);
    }, opciones);
    io.observe(el);
  }
  const SECCIONES = { 'how-h': 'como_funciona', 'choose-h': 'texto_o_elemento', 'feat-h': 'funciones', 'priv-h': 'privacidad', 'price-h': 'precios', 'faq-h': 'preguntas', 'final-h': 'cierre' };
  Object.entries(SECCIONES).forEach(([id, seccion]) => alVer(document.getElementById(id), () => medir('ver_seccion', { seccion }), { threshold: 0.6 }));
  alVer(document.getElementById('plan-teams'), () => medir('ver_teams'), { threshold: 1 });

  /* ---------- Lista de espera de Teams (el mail nunca se manda a Analytics) ---------- */
  const mail = document.getElementById('wl-email');
  if (mail) {
    alVer(mail, () => medir('ver_teams_form'), { threshold: 1 });
    mail.addEventListener('focus', () => medir('teams_form_inicio'), { once: true });
  }

  /* ---------- ¿Ya la tiene instalada? ---------- */
  if (document.body.classList.contains('landing') && !store.get('comentalo-ext-vista')) {
    setTimeout(() => {
      if (!document.documentElement.classList.contains('has-extension')) return;
      store.set('comentalo-ext-vista', '1');
      medir('extension_detectada');
    }, 1500);
  }
})();
