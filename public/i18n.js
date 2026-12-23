/* Comentalo · textos en español e inglés y selector de idioma */
(() => {
  const dict = {
    es: {
      'skip': 'Saltar al contenido',
      'lang.label': 'Idioma',
      'footer.by': 'Diseñado con amor desde Buenos Aires 🇦🇷 por',
      'footer.and': 'y Rebeca 🦮',
      'cta.install': 'Instalar la extensión',
      'cta.how': 'Cómo funciona',

      'home.title': 'Coméntalo · Comentarios en cualquier web',
      'home.desc': 'Extensión de Chrome para dejar comentarios, capturas, GIF y videos sobre cualquier página web, y compartirlos con un link.',
      'home.h1': 'Comentarios en cualquier web',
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
      'home.m1.d': 'Arrastrá para elegir la parte de la pantalla que querés mostrar. Antes de capturar, marcá lo importante con el resaltador, el lápiz, flechas, recuadros o círculos.',
      'home.m2.t': 'Video de hasta 15 segundos',
      'home.m2.d': 'Grabá la pestaña entera o solo una zona. Los pines y el panel no salen en el video.',
      'home.m3.t': 'GIF animados',
      'home.m3.d': 'Pegá o arrastrá un GIF y se queda animado en el comentario.',
      'home.m4.t': 'Tus archivos',
      'home.m4.d': 'Pegá un screenshot con <kbd>⌘</kbd> + <kbd>V</kbd> o arrastrá imágenes y videos que ya tengas.',

      'privacy.title': 'Política de privacidad · Coméntalo',
      'privacy.desc': 'Qué datos usa Coméntalo: tus comentarios quedan en tu navegador y solo se suben los que compartís con un link.',
      'privacy.h1': 'Política de privacidad',
      'privacy.updated': 'Última actualización: 21 de diciembre de 2026',
      'privacy.lead': 'Coméntalo es una extensión de Chrome para dejar comentarios sobre páginas web. Está hecha para que tus notas sean tuyas: no hay cuentas ni publicidad, y la extensión no te sigue.',
      'privacy.h.local': 'Lo que queda en tu navegador',
      'privacy.local': 'Tus comentarios, respuestas, capturas, GIF, videos, tu nombre y la dirección de cada página donde comentaste se guardan solo en tu navegador (<code>chrome.storage.local</code>). No salen de tu computadora salvo que vos compartas un comentario. Si desinstalás la extensión, Chrome borra esos datos.',
      'privacy.h.share': 'Lo que se sube cuando compartís',
      'privacy.share': 'Cuando tocás «Copiar link» en un comentario, se sube a <code>comentalo.app</code> solo ese hilo (o, con «Compartir todos», los comentarios de esa página): el texto de los mensajes, los nombres de quienes escribieron, la dirección y el título de la página, el estado y el tipo, sus adjuntos y los datos del dispositivo que se guardan con cada comentario: sistema operativo, navegador y versión, tamaño de la ventana, y tamaño y densidad de la pantalla. No se junta ningún otro dato de tu dispositivo. Cualquiera que tenga el link puede verlo. La primera vez que compartís, la extensión te pide confirmación.',
      'privacy.h.delete': 'Cómo borrarlo',
      'privacy.delete': 'Desde el menú del comentario, «Dejar de compartir» borra del servidor el hilo y sus adjuntos, y el link deja de funcionar. Solo puede hacerlo quien lo compartió.',
      'privacy.h.no': 'Lo que Coméntalo no hace',
      'privacy.no': '<ul><li>No lee ni guarda el contenido de las páginas que visitás.</li><li>La extensión no usa analítica ni cookies de seguimiento, y no hay publicidad.</li><li>No vende tus datos ni le pasa tus comentarios a nadie.</li><li>No pide cuentas ni contraseñas.</li></ul>',
      'privacy.h.site': 'Las estadísticas de este sitio',
      'privacy.site': '<p>Para saber qué partes de este sitio funcionan, usamos Google Analytics en la portada, en esta página y en la de «página no encontrada». Cuenta las visitas, a qué secciones llega la gente y los clics en los botones principales, con ubicación aproximada y tipo de dispositivo. Puede usar cookies, salvo en el Espacio Económico Europeo, el Reino Unido y Suiza, donde funciona sin ellas. No lo usamos para publicidad ni le mandamos tus comentarios o tu mail.</p><p>La extensión y las páginas de comentarios compartidos no tienen analítica. Podés bloquear Google Analytics en cualquier sitio con el <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">complemento de inhabilitación de Google</a>.</p>',
      'privacy.h.perms': 'Por qué pide cada permiso',
      'privacy.perms': '<ul><li><strong>Acceso a los sitios</strong>: para mostrar los pines y el panel sobre la página donde comentás.</li><li><strong>Almacenamiento</strong>: para guardar tus comentarios y adjuntos en tu navegador.</li><li><strong>Descargas</strong>: para guardar la copia de seguridad cuando tocás «Exportar copia».</li></ul>',
      'privacy.h.contact': 'Contacto',
      'privacy.contact': 'Si tenés dudas o querés que borremos algo, escribí a <a href="mailto:mapabianchi@gmail.com">mapabianchi@gmail.com</a>.',
      'footer.privacy': 'Privacidad',
      'install.title': 'Instalá Coméntalo · Extensión de Chrome',
      'install.desc': 'Cómo instalar Coméntalo en Chrome en un minuto: descargá el archivo, activá el modo de desarrollador y cargá la carpeta.',
      'install.h1': 'Instalá Coméntalo',
      'install.lead': 'Todavía no está en la Chrome Web Store, así que se instala a mano. Tarda un minuto.',
      'install.download': 'Descargar Coméntalo',
      'install.version': 'Versión 2.7 · archivo ZIP',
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
      'install.update.d': 'Para actualizarla, reemplazá la carpeta por la nueva y tocá el ícono de recargar en Coméntalo, dentro de chrome://extensions. Tus comentarios se mantienen. No la elimines: si la quitás de Chrome, se borran los comentarios guardados.',

      'c.title': 'Comentario compartido · Coméntalo',
      'c.titleFor': '{author} comentó en {where} · Coméntalo',
      'c.desc': 'Un comentario sobre una página web, compartido con Coméntalo.',
      'c.loading': 'Cargando comentario…',
      'c.comment': 'Comentario',
      'c.resolved': 'Resuelto',
      'c.on': 'en',
      'c.open': 'Ver en la página',
      'c.openAll': 'Ver todos en la página',
      'c.h1One': 'Comentario en',
      'c.h1All': '{n} comentarios en',
      'c.dl.pdf': 'PDF',
      'c.dl.pdfD': 'Con las capturas, para mandar',
      'c.dl.csv': 'CSV',
      'c.dl.csvD': 'Para abrir en una planilla',
      'c.element': 'Elemento',
      'c.shots': 'Capturas de este comentario',
      'c.shotN': 'Captura {n}',
      'c.nShots': '{n} capturas',
      'c.reply1': '1 respuesta',
      'c.replyN': '{n} respuestas',
      'c.filter': 'Filtrar comentarios',
      'c.f.pending': 'Pendientes',
      'c.f.closed': 'Cerrados',
      'c.f.all': 'Todos',
      'c.sharedOn': 'Compartido el {date}',
      'c.anyoneAll': 'Cualquiera con el link puede verlos',
      'c.anyoneOne': 'Cualquiera con el link puede verlo',
      'c.newTab': 'se abre en una pestaña nueva',
      'c.shot': 'Captura del elemento',
      'c.imageLabel': 'Imagen',
      'c.details': 'Detalles técnicos',
      'c.system': 'Sistema',
      'c.browser': 'Navegador',
      'c.promoAll': 'Mirá estos comentarios marcados sobre la web',
      'c.promoOne': 'Mirá este comentario marcado sobre la web',
      'c.promoD': 'Instalá Coméntalo en Chrome para verlos, responderlos y resolverlos en la misma página.',
      'c.window': 'Ventana',
      'c.screen': 'Pantalla',
      'c.status.open': 'Abierto',
      'c.status.progress': 'En curso',
      'c.status.wontfix': 'No se hace',
      'c.status.resolved': 'Resuelto',
      'c.type.bug': 'Error',
      'c.type.change': 'Cambio',
      'c.type.copy': 'Texto',
      'c.type.idea': 'Idea',
      'c.allTitle': 'Comentarios',
      'c.titleAll': '{n} comentarios en {where} · Coméntalo',
      'c.hintAll': 'Con la extensión Coméntalo en Chrome, vas a ver todos estos comentarios marcados sobre la web.',
      'c.err.goneAll': 'Puede que quien los compartió los haya dejado de compartir.',
      'c.target': 'Sobre',
      'c.exported': 'Exportado el {date} desde {url}',
      'c.hint': 'Con la extensión Coméntalo en Chrome, vas a ver el comentario marcado sobre la web.',
      'c.install': 'Instalar la extensión',
      'c.cafe': 'Invitame un Cafecito',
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

      '404.title': 'Página no encontrada · Coméntalo',
      '404.desc': 'Esta página no existe.',
      '404.h1': 'Esta página no existe',
      '404.d': 'Puede que el link esté mal copiado.',
      '404.home': 'Ir al inicio',
    },
    en: {
      'skip': 'Skip to content',
      'lang.label': 'Language',
      'footer.by': 'Designed with love from Buenos Aires 🇦🇷 by',
      'footer.and': 'and Rebeca 🦮',
      'cta.install': 'Install the extension',
      'cta.how': 'How it works',

      'home.title': 'Coméntalo · Comments on any website',
      'home.desc': 'A Chrome extension to leave comments, screenshots, GIFs and videos on any web page, and share them with a link.',
      'home.h1': 'Comments on any website',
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
      'home.m1.d': 'Drag to choose the part of the screen you want to show. Before capturing, mark what matters with the highlighter, pen, arrows, boxes or circles.',
      'home.m2.t': 'Videos up to 15 seconds',
      'home.m2.d': 'Record the whole tab or just an area. Pins and the panel stay out of the video.',
      'home.m3.t': 'Animated GIFs',
      'home.m3.d': 'Paste or drop a GIF and it stays animated in the comment.',
      'home.m4.t': 'Your own files',
      'home.m4.d': 'Paste a screenshot with <kbd>⌘</kbd> + <kbd>V</kbd>, or drop images and videos you already have.',

      'privacy.title': 'Privacy policy · Coméntalo',
      'privacy.desc': 'What data Coméntalo uses: your comments stay in your browser, and only the ones you share with a link are uploaded.',
      'privacy.h1': 'Privacy policy',
      'privacy.updated': 'Last updated: December 21, 2026',
      'privacy.lead': 'Coméntalo is a Chrome extension for leaving comments on web pages. It is built so your notes stay yours: no accounts, no ads, and no tracking in the extension.',
      'privacy.h.local': 'What stays in your browser',
      'privacy.local': 'Your comments, replies, screenshots, GIFs, videos, your name and the address of each page where you commented are stored only in your browser (<code>chrome.storage.local</code>). They never leave your computer unless you share a comment. If you uninstall the extension, Chrome deletes that data.',
      'privacy.h.share': 'What is uploaded when you share',
      'privacy.share': 'When you click “Copy share link” on a comment, only that thread is uploaded to <code>comentalo.app</code> (or, with “Share all”, the comments on that page): the message text, the names of the people who wrote it, the page address and title, its status and type, its attachments, and the device details saved with each comment: operating system, browser and version, window size, and screen size and pixel density. Nothing else about your device is collected. Anyone with the link can see it. The first time you share, the extension asks you to confirm.',
      'privacy.h.delete': 'How to delete it',
      'privacy.delete': 'From the comment menu, “Stop sharing” deletes the thread and its attachments from the server, and the link stops working. Only the person who shared it can do this.',
      'privacy.h.no': 'What Coméntalo does not do',
      'privacy.no': '<ul><li>It does not read or store the content of the pages you visit.</li><li>The extension uses no analytics or tracking cookies, and there are no ads.</li><li>It does not sell your data or hand your comments to anyone.</li><li>It asks for no accounts or passwords.</li></ul>',
      'privacy.h.site': 'This website’s statistics',
      'privacy.site': '<p>To know which parts of this website work, we use Google Analytics on the home page, this page and the “not found” page. It counts visits, the sections people reach and clicks on the main buttons, with approximate location and device type. It may set cookies, except in the European Economic Area, the United Kingdom and Switzerland, where it runs without them. We don’t use it for ads, and we don’t send your comments or your email address to it.</p><p>The extension and the pages of shared comments have no analytics. You can block Google Analytics on any site with <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">Google’s opt-out add-on</a>.</p>',
      'privacy.h.perms': 'Why it asks for each permission',
      'privacy.perms': '<ul><li><strong>Site access</strong>: to show the pins and the panel on the page where you comment.</li><li><strong>Storage</strong>: to keep your comments and attachments in your browser.</li><li><strong>Downloads</strong>: to save the backup when you click “Export backup”.</li></ul>',
      'privacy.h.contact': 'Contact',
      'privacy.contact': 'If you have questions or want something deleted, write to <a href="mailto:mapabianchi@gmail.com">mapabianchi@gmail.com</a>.',
      'footer.privacy': 'Privacy',
      'install.title': 'Install Coméntalo · Chrome extension',
      'install.desc': 'How to install Coméntalo in Chrome in one minute: download the file, turn on developer mode and load the folder.',
      'install.h1': 'Install Coméntalo',
      'install.lead': 'It isn’t on the Chrome Web Store yet, so you install it by hand. It takes a minute.',
      'install.download': 'Download Coméntalo',
      'install.version': 'Version 2.7 · ZIP file',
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
      'install.update.d': 'To update, replace the folder with the new one and click the reload icon on Coméntalo, in chrome://extensions. Your comments are kept. Don’t remove it: removing it from Chrome deletes your saved comments.',

      'c.title': 'Shared comment · Coméntalo',
      'c.titleFor': '{author} commented on {where} · Coméntalo',
      'c.desc': 'A comment about a web page, shared with Coméntalo.',
      'c.loading': 'Loading comment…',
      'c.comment': 'Comment',
      'c.resolved': 'Resolved',
      'c.on': 'on',
      'c.open': 'View on the page',
      'c.openAll': 'View all on the page',
      'c.h1One': 'Comment on',
      'c.h1All': '{n} comments on',
      'c.dl.pdf': 'PDF',
      'c.dl.pdfD': 'With the screenshots, ready to send',
      'c.dl.csv': 'CSV',
      'c.dl.csvD': 'To open in a spreadsheet',
      'c.element': 'Element',
      'c.shots': 'Screenshots in this comment',
      'c.shotN': 'Screenshot {n}',
      'c.nShots': '{n} screenshots',
      'c.reply1': '1 reply',
      'c.replyN': '{n} replies',
      'c.filter': 'Filter comments',
      'c.f.pending': 'Pending',
      'c.f.closed': 'Closed',
      'c.f.all': 'All',
      'c.sharedOn': 'Shared on {date}',
      'c.anyoneAll': 'Anyone with the link can see them',
      'c.anyoneOne': 'Anyone with the link can see it',
      'c.newTab': 'opens in a new tab',
      'c.shot': 'Element screenshot',
      'c.imageLabel': 'Image',
      'c.details': 'Technical details',
      'c.system': 'System',
      'c.browser': 'Browser',
      'c.promoAll': 'See these comments pinned on the website',
      'c.promoOne': 'See this comment pinned on the website',
      'c.promoD': 'Install Coméntalo for Chrome to view, reply and resolve them right on the page.',
      'c.window': 'Window',
      'c.screen': 'Screen',
      'c.status.open': 'Open',
      'c.status.progress': 'In progress',
      'c.status.wontfix': 'Won’t do',
      'c.status.resolved': 'Resolved',
      'c.type.bug': 'Bug',
      'c.type.change': 'Change',
      'c.type.copy': 'Copy',
      'c.type.idea': 'Idea',
      'c.allTitle': 'Comments',
      'c.titleAll': '{n} comments on {where} · Coméntalo',
      'c.hintAll': 'With the Coméntalo extension in Chrome, you’ll see all these comments pinned on the website.',
      'c.err.goneAll': 'Whoever shared them may have stopped sharing.',
      'c.target': 'On',
      'c.exported': 'Exported on {date} from {url}',
      'c.hint': 'With the Coméntalo extension in Chrome, you’ll see the comment pinned on the website.',
      'c.install': 'Install the extension',
      'c.cafe': 'Buy me a Cafecito',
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

      '404.title': 'Page not found · Coméntalo',
      '404.desc': 'This page doesn’t exist.',
      '404.h1': 'This page doesn’t exist',
      '404.d': 'The link may have been copied wrong.',
      '404.home': 'Go to the home page',
    },
  };

  const KEY = 'comentalo-lang';
  const KEYS = [KEY, 'comentalo-landing-lang'];
  // Idioma: el que eligió la persona; si no eligió, el del navegador; si no, inglés.
  const pick = () => {
    try {
      for (const k of KEYS) { const v = localStorage.getItem(k); if (v === 'es' || v === 'en') return v; }
    } catch (_) {}
    const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    return String(langs[0] || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  };
  let lang = pick();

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
      KEYS.forEach((k) => localStorage.setItem(k, lang));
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
