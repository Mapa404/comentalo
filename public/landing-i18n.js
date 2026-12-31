/* Coméntalo · idioma de la landing (EN por defecto, ES opcional) */
(() => {
  const ES = Object.assign({
  "k0": "Ir al contenido",
  "k3": "Cómo funciona",
  "k4": "Funciones",
  "k5": "Preguntas",
  "k6": "Privacidad",
  "k7": "Agregar a Chrome",
  "cafe": "Invitame un Cafecito",
  "newtab": "(se abre en otra pestaña)",
  "k8": "<span aria-hidden=\"true\" class=\"dot\"></span> Extensión gratis para Chrome",
  "k9": "Comentá cualquier web, <br/>justo sobre <span class=\"mark\"><span class=\"mk-w\">el texto</span></span>.",
  "k10": "Seleccioná una frase o hacé clic en cualquier parte de una página y dejá tu nota ahí mismo, con una captura o un video corto cuando no alcanzan las palabras. Coméntalo guarda el contexto, así cada comentario se entiende a la primera.",
  "k11": "Agregar a Chrome <span aria-hidden=\"true\">— es gratis</span>",
  "k12": "Probalo en esta página <kbd>⌥C</kbd>",
  "k13": "Esta página tiene Coméntalo. Apretá <kbd>⌥</kbd> <kbd>C</kbd> (<kbd>Alt</kbd> <kbd>C</kbd> en Windows) y seleccioná cualquier texto.",
  "k14": "Ya tenés Coméntalo. Apretá <kbd>⌥</kbd> <kbd>C</kbd> para comentar esta página.",
  "k17": "Notas de diseño · 4 min de lectura",
  "k18": "Diseñar también es decidir qué dejar afuera.",
  "k19": "El buen diseño no se trata de sumar cosas. <span class=\"hl\">Se trata de que cada pieza aparezca cuando hace falta</span><span class=\"pin-inline\">1</span> — y en ningún otro lado. Cuando una página quiere decir todo junto, la gente deja de leer.",
  "k20": "Las mejores interfaces se sienten tranquilas. Te dan un próximo paso claro y dejan el resto a mano.",
  "k24": "recién",
  "k26": "Me encanta esta frase. ¿La subimos a la intro?",
  "k30": "Seleccioná, señalá, compartí.",
  "k31": "Sin capturas para recortar, sin “el botón de la izquierda, abajo del título”. Señalalo.",
  "k34": "<picture><source media=\"(prefers-reduced-motion: reduce)\" srcset=\"/quote-text-es.png\"/><img alt=\"Animación: al arrastrar sobre una frase se resalta, se abre un comentario al lado con la cita y se escribe una nota.\" height=\"380\" loading=\"lazy\" src=\"/quote-text-es.gif\" width=\"760\"/></picture>",
  "k35": "Seleccioná texto para citarlo",
  "k36": "Arrastrá sobre cualquier frase. Se resalta y tu comentario se abre al lado, con las palabras exactas citadas.",
  "k40": "<picture><source media=\"(prefers-reduced-motion: reduce)\" srcset=\"/point-element-es.png\"/><img alt=\"Animación: al pasar el mouse se recuadra un botón, un clic abre la caja al lado, se escribe una nota y se envía con una captura.\" height=\"380\" loading=\"lazy\" src=\"/point-element-es.gif\" width=\"760\"/></picture>",
  "k41": "Hacé clic en un elemento para señalarlo",
  "k42": "Pasá el mouse para ver qué estás señalando —un título, un botón, una imagen— y hacé clic. Coméntalo adjunta una captura.",
  "k44": "<picture><source media=\"(prefers-reduced-motion: reduce)\" srcset=\"/share-link-es.png\"/><img alt=\"Animación: en un comentario abierto, al tocar Compartir se copia el link y aparecen las opciones de mandarlo por WhatsApp o por mail.\" height=\"380\" loading=\"lazy\" src=\"/share-link-es.gif\" width=\"760\"/></picture>",
  "k46": "Compartilo con un link",
  "k47": "Abrí el comentario y tocá <b>Compartir</b>. El link queda copiado y elegís cómo mandarlo: por <b>WhatsApp</b>, por <b>mail</b> o pegándolo donde quieras. Quien lo abre ve la nota, la cita y los adjuntos. Sin cuenta.",
  "k48": "Texto o elemento",
  "k49": "Vos elegís qué señalar.",
  "k50": "Hay comentarios sobre las palabras y otros sobre el diseño. Coméntalo resuelve los dos con el mismo cursor.",
  "k51": "<span>Para textos y contenido</span>",
  "k52": "Cita + resaltado",
  "k53": "El comentario queda atado a las palabras exactas. Cuando volvés, el texto sigue resaltado, aunque haya cambiado el diseño.",
  "k54": "Exacto",
  "k55": "Se puede copiar",
  "k56": "Liviano",
  "k57": "Sobrevive a recargas",
  "k58": "<span>Para diseño y maquetación</span>",
  "k59": "Elemento + captura",
  "k60": "Señalá un título, una tarjeta o una sección entera. Ves su nombre antes de hacer clic, y la captura muestra justo lo que querías decir.",
  "k61": "Visual",
  "k62": "Preciso",
  "k63": "Muestra el contexto",
  "k64": "Cualquier elemento",
  "k65": "Mostrá justo lo que ves.",
  "k66": "Ideal para mandarle un bug, una animación o un detalle de diseño a quien diseña o desarrolla.",
  "k67": "Marcá las capturas",
  "k68": "Capturá toda la pestaña o solo una zona, y sumá resaltados, flechas, recuadros y círculos antes de mandarla.",
  "k69": "Grabá videos cortos",
  "k70": "Hasta 15 segundos de una pestaña o una zona. Ideal para estados hover, animaciones y bugs difíciles de explicar.",
  "k71": "GIF que siguen animados",
  "k72": "Pegá o soltá un GIF y sigue moviéndose dentro del comentario. Las capturas se pegan con <kbd>⌘</kbd> <kbd>V</kbd>.",
  "k73": "Todos tus comentarios, en un panel",
  "k74": "Mirá cada nota de cada web, buscalas, marcalas como resueltas y volvé justo al lugar.",
  "k75": "Tus comentarios son tuyos.",
  "k76": "Viven en tu navegador. Sin cuenta, sin publicidad, y la extensión no te sigue. Solo se suben los comentarios que compartís con un link, y podés dejar de compartirlos cuando quieras.",
  "k77": "Leer la política de privacidad",
  "k78": "Preguntas frecuentes.",
  "k79": "¿Qué es Coméntalo?",
  "k80": "Coméntalo es una extensión gratis de Chrome para dejar comentarios en cualquier web. Seleccionás una frase o hacés clic en un elemento, escribís tu nota y queda fijada en ese lugar exacto.",
  "k81": "¿Coméntalo es gratis?",
  "k82": "Sí. Coméntalo es gratis, sin cuenta y sin publicidad.",
  "k83": "¿Necesito una cuenta?",
  "k84": "No. Tus comentarios se guardan en tu propio navegador. Solo subís un comentario cuando decidís compartirlo con un link.",
  "k85": "¿Funciona en cualquier web?",
  "k86": "Funciona en las páginas web comunes de Chrome, incluidos sitios publicados, entornos de prueba y páginas que estás armando. Chrome no deja que las extensiones corran en sus páginas internas ni en la Chrome Web Store.",
  "k87": "¿Cómo comparto un comentario?",
  "k88": "Tocá “Copiar link para compartir” en cualquier comentario. Quien abre el link ve la nota, el texto citado y los adjuntos, sin instalar nada.",
  "k89": "¿Puedo adjuntar capturas y videos?",
  "k90": "Sí. Podés capturar toda la pestaña o una zona, marcarla con resaltados, flechas, recuadros y círculos, grabar videos de hasta 15 segundos y pegar o soltar GIF.",
  "k91": "Que cada comentario se entienda <br/>a la primera.",
  "k92": "Gratis para Chrome en Mac y Windows.",
  "k94": "Diseñado con amor desde Buenos Aires 🇦🇷 por <a href=\"https://mapabianchi.online\" rel=\"author\">Mapa Bianchi</a> y Rebeca 🦮",
  "k96": "Instalar",
  "pr_nav": "Precios",
  "pr_label": "Precios",
  "pr_h": "Gratis para vos. Pronto, para tu equipo.",
  "pr_lead": "Coméntalo es gratis para uso personal, sin límites. Coméntalo for Teams suma comentarios compartidos y avisos para quienes revisan trabajo en equipo.",
  "pr_f_tag": "Para uso personal",
  "pr_f_per": "gratis para siempre",
  "pr_f_desc": "Para quienes diseñan, escriben, desarrollan o dan feedback sobre la web.",
  "pr_f0": "Comentarios ilimitados en cualquier web",
  "pr_f1": "Citá texto o señalá cualquier elemento",
  "pr_f2": "Capturas marcadas, videos cortos y GIF",
  "pr_f3": "Todos los comentarios de todas las webs en un panel",
  "pr_f4": "Compartí cualquier comentario con un link",
  "pr_f5": "Exportá e importá copias de seguridad",
  "pr_f6": "Sin cuenta: todo queda en tu navegador",
  "pr_t_tag": "Para equipos",
  "pr_soon": "Próximamente",
  "pr_t_per": "por persona / mes, pago anual",
  "pr_t_desc": "O USD 5 pagando mes a mes. Los clientes que invitás a revisar comentan gratis. Para estudios, agencias y equipos de producto y QA.",
  "pr_t0": "Todo lo del plan gratis",
  "pr_t1": "Comentarios compartidos: tu equipo ve cada nota en la página",
  "pr_t2": "@menciones, con un aviso en la extensión cuando alguien te necesita",
  "pr_t3": "Asigná comentarios y resolvelos en equipo",
  "pr_t4": "Resumen por mail de respuestas y menciones nuevas",
  "pr_t5": "Tus comentarios sincronizados entre dispositivos",
  "pr_t6": "Acceso gratis para clientes que revisan tu trabajo",
  "pr_wl_label": "Accedé antes que nadie",
  "pr_wl_btn": "Sumarme a la lista",
  "pr_wl_note": "Sin spam. Un solo mail cuando salga, con un precio de lanzamiento.",
  "fq7q": "¿Coméntalo va a seguir siendo gratis?",
  "fq7a": "Sí. Todo lo de la extensión gratis sigue siendo gratis. Coméntalo for Teams va a ser un plan pago aparte para quienes comentan en equipo.",
  "pr_t7": "Reportes en PDF con capturas de la página y todos los comentarios, listos para QA y clientes"
}, {"b_share": "Compartir", "b_reply": "Responder", "foot_clients": "Para clientes", "foot_agencies": "Para agencias"}, window.LANDING_ES || {});
  const HEAD_ES = window.LANDING_HEAD_ES || {"title": "Coméntalo · Comentá cualquier web, justo sobre el texto", "desc": "Una extensión gratis de Chrome para comentar cualquier web: citá las palabras exactas, señalá cualquier elemento, sumá capturas y videos, y compartilo todo con un link."};
  const KEY = 'comentalo-landing-lang';
  const els = [...document.querySelectorAll('[data-i18n]')];
  const EN = new Map(els.map((el) => [el, el.innerHTML]));
  const meta = document.querySelector('meta[name="description"]');
  const HEAD_EN = { title: document.title, desc: meta ? meta.content : '' };
  const ARIA = { en: { brand: 'Coméntalo, home', main: 'Main', lang: 'Language' }, es: { brand: 'Coméntalo, inicio', main: 'Principal', lang: 'Idioma' } };
  let current = 'en';
  // Idioma: el que eligió la persona; si no eligió, el del navegador; si no, inglés.
  const KEYS = [KEY, 'comentalo-lang'];
  const get = () => {
    try { for (const k of KEYS) { const v = localStorage.getItem(k); if (v === 'es' || v === 'en') return v; } } catch (_) {}
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    return String(langs[0] || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  };
  function apply(lang) {
    current = lang;
    els.forEach((el) => { el.innerHTML = lang === 'es' && ES[el.dataset.i18n] != null ? ES[el.dataset.i18n] : EN.get(el); });
    document.documentElement.lang = lang === 'es' ? 'es-AR' : 'en';
    document.title = lang === 'es' ? HEAD_ES.title : HEAD_EN.title;
    if (meta) meta.content = lang === 'es' ? HEAD_ES.desc : HEAD_EN.desc;
    document.querySelectorAll('.brand').forEach((b) => b.setAttribute('aria-label', ARIA[lang].brand));
    const mainNav = document.querySelector('.nav nav'); if (mainNav) mainNav.setAttribute('aria-label', ARIA[lang].main);
    document.querySelectorAll('.lang').forEach((g) => g.setAttribute('aria-label', ARIA[lang].lang));
    document.querySelectorAll('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  window.comentaloLang = () => current;
  const init = () => {
    if (get() === 'es') apply('es');
    document.querySelectorAll('.lang [data-lang]').forEach((b) => b.addEventListener('click', () => {
      const lang = b.dataset.lang;
      if (lang === current) return;
      try { KEYS.forEach((k) => localStorage.setItem(k, lang)); } catch (_) {}
      // La demo toma el idioma al cargarse: si ya está andando, se recarga en el mismo lugar
      if (window.comentaloDemo && window.comentaloDemo.loaded && window.comentaloDemo.loaded()) {
        try { sessionStorage.setItem('comentalo-scroll', String(window.scrollY)); } catch (_) {}
        location.reload();
        return;
      }
      apply(lang);
    }));
    try { const y = sessionStorage.getItem('comentalo-scroll'); if (y) { sessionStorage.removeItem('comentalo-scroll'); window.scrollTo(0, +y); } } catch (_) {}
  };
  init();
})();
