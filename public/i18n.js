/* Comentalo · textos en español e inglés y selector de idioma */
(() => {
  const dict = {
    es: {
      'skip': 'Saltar al contenido',
      'lang.label': 'Idioma',
      'footer.by': 'Diseñado por',
      'cta.install': 'Instalar la extensión',
      'cta.how': 'Cómo funciona',

      'home.title': 'Comentalo · Comentarios tipo Figma en cualquier web',
      'home.desc': 'Extensión de Chrome para dejar comentarios, capturas, GIF y videos sobre cualquier página web, y compartirlos con un link.',
      'home.h1': 'Comentarios tipo Figma en cualquier web',
      'home.lead': 'Una extensión de Chrome para dejar notas sobre cualquier página, con capturas, GIF y videos, y compartirlas con un link.',
      'home.note': 'Gratis · Para Chrome en Mac y Windows',
      'home.how': 'Cómo funciona',
      'home.s1.t': 'Comentá',
      'home.s1.d': 'Apretá <kbd>⌥ Option</kbd> + <kbd>C</kbd> (<kbd>Alt</kbd> + <kbd>C</kbd> en Windows), hacé clic en la página y escribí.',
      'home.s2.t': 'Mostrá',
      'home.s2.d': 'Sumá capturas, GIF o un video corto. Elegí una zona de la pantalla o toda la pestaña, como en la Mac.',
      'home.s3.t': 'Guardá',
      'home.s3.d': 'Los comentarios quedan en tu navegador y vuelven a aparecer cada vez que entrás a esa página.',
      'home.s4.t': 'Compartí',
      'home.s4.d': 'Desde el menú ··· copiás el link de un comentario y se lo mandás a quien quieras.',
      'home.media.h': 'Mostrá exactamente lo que ves',
      'home.media.lead': 'Ideal para pasarle una animación o un error a un diseñador o a un dev.',
      'home.m1.t': 'Captura de una zona',
      'home.m1.d': 'Arrastrá para elegir la parte de la pantalla que querés mostrar. El pin del comentario queda marcado en la imagen.',
      'home.m2.t': 'Video de hasta 15 segundos',
      'home.m2.d': 'Grabá la pestaña entera o solo una zona. Los pines y el panel no salen en el video.',
      'home.m3.t': 'GIF animados',
      'home.m3.d': 'Pegá o arrastrá un GIF y se queda animado en el comentario.',
      'home.m4.t': 'Tus archivos',
      'home.m4.d': 'Pegá un screenshot con <kbd>⌘</kbd> + <kbd>V</kbd> o arrastrá imágenes y videos que ya tengas.',

      'install.title': 'Instalá Comentalo · Extensión de Chrome',
      'install.desc': 'Cómo instalar Comentalo en Chrome en un minuto: descargá el archivo, activá el modo de desarrollador y cargá la carpeta.',
      'install.h1': 'Instalá Comentalo',
      'install.lead': 'Todavía no está en la Chrome Web Store, así que se instala a mano. Tarda un minuto.',
      'install.download': 'Descargar Comentalo',
      'install.version': 'Versión 2.3 · archivo ZIP',
      'install.steps': 'Pasos',
      'install.1': 'Descomprimí el archivo que descargaste. Queda una carpeta llamada <strong>comentalo</strong>.',
      'install.2': 'En Chrome, abrí la página de extensiones:',
      'install.copy': 'Copiar',
      'install.copied': 'Copiado',
      'install.2b': 'Pegala en la barra de direcciones y apretá Enter.',
      'install.3': 'Activá el <strong>Modo de desarrollador</strong>, arriba a la derecha.',
      'install.4': 'Tocá <strong>Cargar descomprimida</strong> y elegí la carpeta <strong>comentalo</strong>.',
      'install.5': 'Listo. Entrá a cualquier web y apretá <kbd>⌥ Option</kbd> + <kbd>C</kbd> para comentar.',
      'install.update.h': '¿Ya la tenías instalada?',
      'install.update.d': 'Para actualizarla, reemplazá la carpeta por la nueva y tocá el ícono de recargar en Comentalo, dentro de chrome://extensions. Tus comentarios se mantienen. No la elimines: si la quitás de Chrome, se borran los comentarios guardados.',

      'c.title': 'Comentario compartido · Comentalo',
      'c.titleFor': '{author} comentó en {where} · Comentalo',
      'c.desc': 'Un comentario sobre una página web, compartido con Comentalo.',
      'c.loading': 'Cargando comentario…',
      'c.comment': 'Comentario',
      'c.resolved': 'Resuelto',
      'c.on': 'en',
      'c.open': 'Ver en la página',
      'c.hint': 'Con la extensión Comentalo en Chrome, vas a ver el comentario marcado sobre la web.',
      'c.install': 'Instalar la extensión',
      'c.notFound': 'No encontramos este comentario',
      'c.err.incomplete': 'El link está incompleto.',
      'c.err.offline': 'No hay conexión. Revisá tu internet y volvé a cargar la página.',
      'c.err.gone': 'Puede que quien lo compartió lo haya dejado de compartir.',
      'c.someone': 'Alguien',
      'c.image': 'Imagen {n} del comentario de {author}',
      'c.video': 'Video {n} del comentario de {author}',
      'c.view': 'Ver {kind} {n} en grande',
      'c.kind.image': 'imagen',
      'c.kind.video': 'video',
      'c.lb': 'Adjunto del comentario',
      'c.download': 'Descargar',
      'c.close': 'Cerrar',
      'c.now': 'recién',
      'c.min': 'hace {n} min',
      'c.hours': 'hace {n} h',

      '404.title': 'Página no encontrada · Comentalo',
      '404.desc': 'Esta página no existe.',
      '404.h1': 'Esta página no existe',
      '404.d': 'Puede que el link esté mal copiado.',
      '404.home': 'Ir al inicio',
    },
    en: {
      'skip': 'Skip to content',
      'lang.label': 'Language',
      'footer.by': 'Designed by',
      'cta.install': 'Install the extension',
      'cta.how': 'How it works',

      'home.title': 'Comentalo · Figma-style comments on any website',
      'home.desc': 'A Chrome extension to leave comments, screenshots, GIFs and videos on any web page, and share them with a link.',
      'home.h1': 'Figma-style comments on any website',
      'home.lead': 'A Chrome extension to leave notes on any page, with screenshots, GIFs and videos, and share them with a link.',
      'home.note': 'Free · For Chrome on Mac and Windows',
      'home.how': 'How it works',
      'home.s1.t': 'Comment',
      'home.s1.d': 'Press <kbd>⌥ Option</kbd> + <kbd>C</kbd> (<kbd>Alt</kbd> + <kbd>C</kbd> on Windows), click anywhere on the page and type.',
      'home.s2.t': 'Show',
      'home.s2.d': 'Add screenshots, GIFs or a short video. Pick an area of the screen or the whole tab, just like on a Mac.',
      'home.s3.t': 'Keep',
      'home.s3.d': 'Comments stay in your browser and show up again every time you visit that page.',
      'home.s4.t': 'Share',
      'home.s4.d': 'From the ··· menu, copy a link to any comment and send it to anyone.',
      'home.media.h': 'Show exactly what you see',
      'home.media.lead': 'Perfect for sending an animation or a bug to a designer or a developer.',
      'home.m1.t': 'Capture an area',
      'home.m1.d': 'Drag to choose the part of the screen you want to show. The comment pin is marked on the image.',
      'home.m2.t': 'Videos up to 15 seconds',
      'home.m2.d': 'Record the whole tab or just an area. Pins and the panel stay out of the video.',
      'home.m3.t': 'Animated GIFs',
      'home.m3.d': 'Paste or drop a GIF and it stays animated in the comment.',
      'home.m4.t': 'Your own files',
      'home.m4.d': 'Paste a screenshot with <kbd>⌘</kbd> + <kbd>V</kbd>, or drop images and videos you already have.',

      'install.title': 'Install Comentalo · Chrome extension',
      'install.desc': 'How to install Comentalo in Chrome in one minute: download the file, turn on developer mode and load the folder.',
      'install.h1': 'Install Comentalo',
      'install.lead': 'It isn’t on the Chrome Web Store yet, so you install it by hand. It takes a minute.',
      'install.download': 'Download Comentalo',
      'install.version': 'Version 2.3 · ZIP file',
      'install.steps': 'Steps',
      'install.1': 'Unzip the file you downloaded. You’ll get a folder called <strong>comentalo</strong>.',
      'install.2': 'In Chrome, open the extensions page:',
      'install.copy': 'Copy',
      'install.copied': 'Copied',
      'install.2b': 'Paste it into the address bar and press Enter.',
      'install.3': 'Turn on <strong>Developer mode</strong>, at the top right.',
      'install.4': 'Click <strong>Load unpacked</strong> and choose the <strong>comentalo</strong> folder.',
      'install.5': 'Done. Go to any website and press <kbd>⌥ Option</kbd> + <kbd>C</kbd> to comment.',
      'install.update.h': 'Already have it?',
      'install.update.d': 'To update, replace the folder with the new one and click the reload icon on Comentalo, in chrome://extensions. Your comments are kept. Don’t remove it: removing it from Chrome deletes your saved comments.',

      'c.title': 'Shared comment · Comentalo',
      'c.titleFor': '{author} commented on {where} · Comentalo',
      'c.desc': 'A comment about a web page, shared with Comentalo.',
      'c.loading': 'Loading comment…',
      'c.comment': 'Comment',
      'c.resolved': 'Resolved',
      'c.on': 'on',
      'c.open': 'View on the page',
      'c.hint': 'With the Comentalo extension in Chrome, you’ll see the comment pinned on the website.',
      'c.install': 'Install the extension',
      'c.notFound': 'We couldn’t find this comment',
      'c.err.incomplete': 'The link is incomplete.',
      'c.err.offline': 'You’re offline. Check your connection and reload the page.',
      'c.err.gone': 'Whoever shared it may have stopped sharing it.',
      'c.someone': 'Someone',
      'c.image': 'Image {n} from {author}’s comment',
      'c.video': 'Video {n} from {author}’s comment',
      'c.view': 'View {kind} {n} full size',
      'c.kind.image': 'image',
      'c.kind.video': 'video',
      'c.lb': 'Comment attachment',
      'c.download': 'Download',
      'c.close': 'Close',
      'c.now': 'just now',
      'c.min': '{n} min ago',
      'c.hours': '{n} h ago',

      '404.title': 'Page not found · Comentalo',
      '404.desc': 'This page doesn’t exist.',
      '404.h1': 'This page doesn’t exist',
      '404.d': 'The link may have been copied wrong.',
      '404.home': 'Go to the home page',
    },
  };

  const KEY = 'comentalo-lang';
  let lang = null;
  try {
    lang = localStorage.getItem(KEY);
  } catch (_) {}
  if (lang !== 'es' && lang !== 'en') lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';

  const listeners = [];
  const t = (key, vars) => {
    let s = (dict[lang] && dict[lang][key]) ?? dict.es[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
    return s;
  };

  function apply() {
    const html = document.documentElement;
    html.lang = lang === 'es' ? 'es-AR' : 'en';
    const page = document.body.dataset.page;
    if (page) {
      document.title = t(`${page}.title`);
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', t(`${page}.desc`));
    }
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    document.querySelectorAll('[data-i18n-attr]').forEach((el) =>
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':');
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      })
    );
    document.querySelectorAll('.lang button[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    listeners.forEach((fn) => fn(lang));
  }

  function set(next) {
    if (next === lang) return;
    lang = next;
    try {
      localStorage.setItem(KEY, lang);
    } catch (_) {}
    apply();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.lang button[data-lang]');
    if (b) set(b.dataset.lang);
  });

  window.i18n = { t, set, onChange: (fn) => listeners.push(fn), get lang() { return lang; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
