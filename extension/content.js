/* Comentalo — comentarios en cualquier web.
   C: modo comentario · Shift+C: mostrar/ocultar · Esc: salir */
(async () => {
  if (window.__comentalo) return;
  window.__comentalo = true;

  // Atajo: Option+C (comentar) · Option+Shift+C (mostrar/ocultar).
  // Se escucha en todos los marcos para que funcione en Google Sheets/Docs,
  // donde el foco está dentro de un iframe.
  function shortcutOf(e) {
    if (!e.altKey || e.metaKey || e.ctrlKey || e.repeat || e.code !== 'KeyC') return null;
    return e.shiftKey ? 'toggleVisible' : 'toggleMode';
  }

  if (window.top !== window) {
    window.addEventListener(
      'keydown',
      (e) => {
        const cmd = shortcutOf(e);
        if (cmd) {
          e.preventDefault();
          e.stopPropagation();
          chrome.runtime.sendMessage({ type: 'relay', cmd }).catch(() => {});
        } else if (e.key === 'Escape') {
          chrome.runtime.sendMessage({ type: 'relay', cmd: 'escape' }).catch(() => {});
        }
      },
      true
    );
    return;
  }

  // ---------- Idioma ----------
  let LANG = 'en';
  try {
    const { settings: s0 = {} } = await chrome.storage.local.get('settings');
    // Coméntalo está en inglés; el español queda como opción en Ajustes
    LANG = s0.lang === 'es' ? 'es' : 'en';
  } catch (_) {}
  const EN = {
    'Con captura': 'With screenshot',
    'Tamaño y color del resaltador': 'Highlighter size and color',
    'Tamaño': 'Size',
    'Color': 'Color',
    'Fino, para texto chico (1)': 'Thin, for small text (1)',
    'Medio, para texto común (2)': 'Medium, for body text (2)',
    'Grueso, para títulos (3)': 'Thick, for headings (3)',
    'Amarillo': 'Yellow',
    'Naranja': 'Orange',
    'Rojo': 'Red',
    'Verde': 'Green',
    'Azul': 'Blue',
    'Violeta': 'Violet',
    'Resaltador (con Shift, línea derecha)': 'Highlighter (hold Shift for a straight line)',
    'Lápiz (con Shift, línea derecha)': 'Pen (hold Shift for a straight line)',
    'Ver la captura del elemento que va con el comentario': 'See the element screenshot that goes with the comment',
    'Ver captura del elemento': 'View element screenshot',
    'Deshacer': 'Undo',
    'Comentario resuelto': 'Comment resolved',
    'Comentario borrado': 'Comment deleted',
    'Respuesta borrada': 'Reply deleted',
    'Solo lectura': 'Read-only',
    'Guardar en los míos': 'Save to mine',
    'Borrar': 'Delete',
    'Firmá como': 'Sign as',
    'Tu nombre en los comentarios': 'Your name on comments',
    'Escribir una respuesta': 'Write a reply',
    'Abrir página': 'Open page',
    'Resolver': 'Resolve',
    'Captura del elemento': 'Element screenshot',
    'Imagen': 'Image',
    'Detalles técnicos': 'Technical details',
    'Sistema': 'System',
    'Navegador': 'Browser',
    'Sobre el texto seleccionado': 'On the selected text',
    'Ver en grande': 'View larger',
    'Abrir la página en una pestaña nueva': 'Open the page in a new tab',
    'Esta página ': 'This page',
    'Todas las páginas': 'All pages',
    'Qué comentarios mostrar': 'Which comments to show',
    'Buscar sitios, URLs o comentarios': 'Search sites, URLs or comments',
    'Más recientes': 'Newest first',
    'Más antiguos': 'Oldest first',
    'Ordenar': 'Sort',
    'Sitios y páginas': 'Sites and pages',
    '{n} sitio': '{n} site',
    '{n} sitios': '{n} sites',
    '{n} página': '{n} page',
    '{n} páginas': '{n} pages',
    '{n} comentario': '{n} comment',
    '{n} comentarios': '{n} comments',
    'Página actual': 'Current page',
    'Compartir': 'Share',
    'Exportar CSV': 'Export CSV',
    'Mostrar u ocultar {x}': 'Show or hide {x}',
    'Ocultar': 'Hide',
    'Salir': 'Exit',
    'Abierto': 'Open',
    'En curso': 'In progress',
    'No se hace': 'Won’t do',
    'Estado': 'Status',
    'Tipo': 'Type',
    'Sin tipo': 'No type',
    'Error': 'Bug',
    'Cambio': 'Change',
    'Texto ': 'Copy',
    'Idea': 'Idea',
    'Siguiente comentario': 'Next comment',
    'Link copiado · No se pudieron subir los últimos cambios': 'Link copied · The latest changes couldn’t be uploaded',
    'No hay otros comentarios pendientes en esta página.': 'No other open comments on this page.',
    'Exportar CSV': 'Export CSV',
    'Exportar los comentarios de esta página en CSV': 'Export this page’s comments as CSV',
    'CSV descargado': 'CSV downloaded',
    'Compartir todos los de esta página': 'Share all on this page',
    '¿Con qué nombre firmás tus comentarios?': 'What name should your comments show?',
    'Así sabe quién lo escribió quien recibe el link.': 'So whoever gets the link knows who wrote it.',
    'Tu nombre': 'Your name',
    'Guardar': 'Save',
    'Ahora no': 'Not now',
    'Ventana': 'Window',
    'Pantalla': 'Screen',
    'Compartir todos': 'Share all',
    'Compartir todos los comentarios de esta página': 'Share all comments on this page',
    'Compartiendo {n} comentarios…': 'Sharing {n} comments…',
    'Link copiado · Cualquiera con el link puede ver todos los comentarios de esta página': 'Link copied · Anyone with the link can see every comment on this page',
    'Estos comentarios ya no están compartidos.': 'These comments are no longer shared.',
    'No hay comentarios para compartir en esta página.': 'There are no comments to share on this page.',
    "Título": "Heading",
    "Párrafo": "Paragraph",
    "Link": "Link",
    "Botón": "Button",
    "Imagen": "Image",
    "Video": "Video",
    "Campo": "Field",
    "Etiqueta": "Label",
    "Ítem de lista": "List item",
    "Lista": "List",
    "Menú": "Menu",
    "Encabezado": "Header",
    "Pie de página": "Footer",
    "Formulario": "Form",
    "Tabla": "Table",
    "Sección": "Section",
    "Texto": "Text",
    "Bloque": "Block",
    "Captura de": "Screenshot of",
    "Sobre": "On",
    "Hacé clic en un elemento o seleccioná un texto para comentarlo · <kbd>Esc</kbd> para salir": "Click an element or select text to comment on it · <kbd>Esc</kbd> to exit",
    "Cursor: navegá y seleccioná texto para comentarlo": "Cursor: browse and select text to comment on it",
    "Cursor": "Cursor",
    "Comentar: elegí un elemento de la página": "Comment: pick an element on the page",
    "Hacé clic en un elemento para comentarlo · <kbd>Esc</kbd> para salir": "Click an element to comment on it · <kbd>Esc</kbd> to exit",
    "comentar": "comment",
    "ocultar": "hide",
    "salir": "exit",
    "en": "on",
    "Comentar": "Comment",
    "Comentar el texto seleccionado": "Comment on the selected text",
    "Modo": "Mode",
    "Inspeccionar: seleccioná texto o hacé clic en un elemento": "Inspect: select text or click an element",
    "Inspeccionar": "Inspect",
    "Comentar en cualquier lugar": "Comment anywhere",
    "Seleccioná un texto o hacé clic en un elemento · <kbd>Esc</kbd> para salir": "Select text or click an element · <kbd>Esc</kbd> to exit",
    "Mover el panel al otro lado": "Move the panel to the other side",
    "Plegar el panel para ver la página": "Collapse the panel to see the page",
    "Plegar el panel": "Collapse the panel",
    "Salir del modo comentario (Esc)": "Exit comment mode (Esc)",
    "Salir del modo comentario": "Exit comment mode",
    "Buscar comentarios": "Search comments",
    "Buscar": "Search",
    "Mostrar el panel de comentarios": "Show the comments panel",
    "Mostrar resueltos": "Show resolved",
    "Comentarios": "Comments",
    "Comentario": "Comment",
    "Esta página": "This page",
    "Dejá feedback, una pregunta o una nota para vos. Hacé clic en cualquier parte de la página para comentar.": "Leave feedback, a question or a note to yourself. Click anywhere on the page to comment.",
    "No hay comentarios que coincidan con “{q}”.": "No comments match “{q}”.",
    "Abrir {u}": "Open {u}",
    "Abrir {u} en una pestaña nueva": "Open {u} in a new tab",
    "recién": "just now",
    "hace {n} min": "{n} min ago",
    "hace {n} h": "{n} h ago",
    "respuesta": "reply",
    "respuestas": "replies",
    "Resuelto": "Resolved",
    "Hacé clic donde quieras comentar · <kbd>Esc</kbd> para salir": "Click wherever you want to comment · <kbd>Esc</kbd> to exit",
    "Comentarios visibles": "Comments visible",
    "Comentarios ocultos · <kbd>{k}</kbd> para mostrarlos": "Comments hidden · <kbd>{k}</kbd> to show them",
    "No se pudo guardar. Recargá la página e intentá de nuevo.": "Couldn't save. Reload the page and try again.",
    "Nuevo comentario": "New comment",
    "Agregá un comentario": "Add a comment",
    "Responder": "Reply",
    "Enviar": "Send",
    "Emoji": "Emoji",
    "Agregar emoji": "Add emoji",
    "Adjuntar imagen, GIF o video": "Attach an image, GIF or video",
    "Adjuntar imagen, GIF o video (también podés pegar con ⌘V)": "Attach an image, GIF or video (you can also paste with ⌘V)",
    "Adjuntar imagen, GIF o video (también podés pegar con Ctrl+V)": "Attach an image, GIF or video (you can also paste with Ctrl+V)",
    "Adjuntar captura de la pantalla": "Attach a screenshot",
    "Capturar la pantalla": "Take a screenshot",
    "Grabar un video corto de la pestaña": "Record a short video of the tab",
    "Grabar un video corto de la pestaña (hasta 15 s)": "Record a short video of the tab (up to 15 s)",
    "Cerrar": "Close",
    "Más opciones": "More options",
    "Reabrir": "Reopen",
    "Marcar como resuelto": "Mark as resolved",
    "Marcar como no resuelto": "Mark as unresolved",
    "Compartido con vos": "Shared with you",
    "Lo compartió {a} con Coméntalo. No es un mensaje de {h}: desconfiá de pedidos de datos, pagos o llamados.": "{a} shared this with Coméntalo. It isn't a message from {h}: be wary of requests for data, payments or calls.",
    "alguien": "someone",
    "Compartido": "Shared",
    "Editar": "Edit",
    "Editar comentario": "Edit comment",
    "(editado)": "(edited)",
    "Enter para guardar · Esc para cancelar": "Enter to save · Esc to cancel",
    "Ver {k} {n} en grande": "View {k} {n} larger",
    "video": "video",
    "imagen": "image",
    "Video {n} del comentario": "Comment video {n}",
    "Imagen {n} del comentario": "Comment image {n}",
    "Solo lectura. Lo compartió {who}.": "Read only. Shared by {who}.",
    "alguien": "someone",
    "Guardar en mis comentarios": "Save to my comments",
    "Vos": "You",
    "Copiar link": "Copy link",
    "Link copiado": "Link copied",
    "Copiar dirección de la página": "Copy page address",
    "Dirección copiada": "Address copied",
    "Copiar link para compartir": "Copy share link",
    "¿Cómo lo querés mandar?": "How do you want to send it?",
    "Mandar por WhatsApp o mail": "Send by WhatsApp or email",
    "Por WhatsApp": "WhatsApp",
    "Por mail": "Email",
    "Copiar link": "Copy link",
    "Link copiado": "Link copied",
    "Link copiado otra vez": "Link copied again",
    "Te dejé un comentario en {h}:": "I left you a comment on {h}:",
    "Te dejé {n} comentarios en {h}:": "I left you {n} comments on {h}:",
    "Comentario sobre {h}": "Comment on {h}",
    "Comentarios sobre {h}": "Comments on {h}",
    "No se pudieron subir los últimos cambios.": "The latest changes couldn't be uploaded.",
    "Cualquiera con el link ve todos los comentarios de esta página.": "Anyone with the link sees every comment on this page.",
    "Cualquiera con el link puede ver este comentario.": "Anyone with the link can see this comment.",
    "Invitá a alguien a usar Coméntalo": "Invite someone to use Coméntalo",
    "Invitar": "Invite",
    "Copiar": "Copy",
    "Mail": "Email",
    "{n} te invita a usar Coméntalo": "{n} invites you to use Coméntalo",
    "Te invitan a usar Coméntalo": "You're invited to use Coméntalo",
    "¡Hola! Uso Coméntalo para dejar comentarios sobre cualquier web: marcás un texto o un botón, escribís y compartís el link. Es gratis para Chrome.": "Hi! I use Coméntalo to leave comments on any website: you highlight some text or a button, write your note and share the link. It's free for Chrome.",
    "Probalo acá:": "Try it here:",
    "Le llega con tu nombre: “{n} te invita a usar Coméntalo”.": "They'll get it with your name: “{n} invites you to use Coméntalo”.",
    "Firmá tus comentarios para que sepan quién invita.": "Sign your comments so they know who's inviting them.",
    "Invitación copiada · Pegala donde quieras": "Invite copied · Paste it anywhere",
    "No se pudo copiar": "Couldn't copy",
    "¿Alguien más debería usarlo?": "Should someone else use it?",
    "Invitalo": "Invite them",
    "Comentarios de esta página": "Comments on this page",
    "Comentario anterior": "Previous comment",
    "Comentario siguiente": "Next comment",
    "Anterior": "Previous",
    "Siguiente": "Next",
    "{i} de {n}": "{i} of {n}",
    "Copiá el link y mandáselo a quien quieras": "Copy the link and send it to anyone",
    "Ya está compartido. Tocá para copiar el link otra vez": "Already shared. Click to copy the link again",
    "Dejar de compartir": "Stop sharing",
    "Borrar hilo": "Delete thread",
    "Copiar texto": "Copy text",
    "Copiado": "Copied",
    "Borrar comentario": "Delete comment",
    "No se pudo copiar": "Couldn't copy",
    "No se pudo conectar. Revisá tu internet.": "Couldn't connect. Check your internet connection.",
    "No se pudo subir un adjunto.": "Couldn't upload an attachment.",
    "No se pudo compartir. Probá de nuevo.": "Couldn't share. Try again.",
    "SHARE_CONSENT": "Share this comment\n\nTo create the link, this comment (text, images and videos, your name, the page address and your device details: system, browser, window and screen size) is uploaded to comentalo.app. Anyone with the link will be able to see it.\n\nYour other comments stay stored only in your browser. You can stop sharing anytime from the arrow next to Share.\n\nShare?",
    "Actualizando link…": "Updating link…",
    "Generando link…": "Creating link…",
    "Link copiado · Cualquiera con el link puede ver este comentario": "Link copied · Anyone with the link can see this comment",
    "¿Dejar de compartir este comentario? El link va a dejar de funcionar.": "Stop sharing this comment? The link will stop working.",
    "No se pudo dejar de compartir.": "Couldn't stop sharing.",
    "Ya no está compartido": "No longer shared",
    "Este comentario ya no está compartido.": "This comment is no longer shared.",
    "Guardado en tus comentarios": "Saved to your comments",
    "¿Borrar el comentario #{n} y sus respuestas?": "Delete comment #{n} and its replies?",
    " El link compartido también va a dejar de funcionar.": " The shared link will also stop working.",
    "¿Borrar este comentario?": "Delete this comment?",
    "Adjunto {n}": "Attachment {n}",
    "Marcar adjunto {n}": "Mark attachment {n}",
    "Quitar adjunto {n}": "Remove attachment {n}",
    "Marcar la imagen": "Mark up the image",
    "Grabación cancelada": "Recording canceled",
    "No se pudo agregar el adjunto": "Couldn't add the attachment",
    "No se pudo leer la imagen": "Couldn't read the image",
    "No se pudo leer el archivo": "Couldn't read the file",
    "El archivo pesa {mb} MB. El máximo es 12 MB: probá con un video más corto.": "The file is {mb} MB. The maximum is 12 MB: try a shorter video.",
    "Imagen a marcar": "Image to mark up",
    "Arrastrá sobre la imagen para marcar": "Drag over the image to mark it up",
    "Herramientas para marcar": "Markup tools",
    "Recuadro": "Box",
    "Resaltador": "Highlighter",
    "Deshacer": "Undo",
    "Cancelar": "Cancel",
    "Sin marcar": "Skip",
    "Listo": "Done",
    "Lápiz": "Pen",
    "Flecha": "Arrow",
    "Círculo": "Circle",
    "Capturar": "Capture",
    "Capturar (Enter)": "Capture (Enter)",
    "Cancelar (Esc)": "Cancel (Esc)",
    "Deshacer ({k}Z)": "Undo ({k}Z)",
    "Marcar la captura": "Mark up the screenshot",
    "Zona a capturar: dibujá para marcar": "Area to capture: draw to mark it up",
    "Elegir zona": "Choose area",
    "Arrastrá para elegir la zona a capturar": "Drag to choose the area to capture",
    "Arrastrá para elegir la zona a grabar": "Drag to choose the area to record",
    "Toda la pestaña": "Whole tab",
    "Chrome no permitió capturar esta pestaña": "Chrome didn't allow capturing this tab",
    "Este navegador no permite grabar la pestaña": "This browser can't record the tab",
    "Esta página no permite grabar la pantalla. Podés grabar con la Mac (⌘⇧5) y arrastrar el video.": "This page doesn't allow screen recording. You can record with your Mac (⌘⇧5) and drag the video in.",
    "La grabación quedó vacía": "The recording is empty",
    "Empieza en {n}… · Para terminar: <kbd>Esc</kbd> o “Dejar de compartir” · máx. {max} s": "Starts in {n}… · To stop: <kbd>Esc</kbd> or “Stop sharing” · max. {max} s",
    "Grabando · 0:{s} de 0:{max} · <kbd>Esc</kbd> para terminar": "Recording · 0:{s} of 0:{max} · <kbd>Esc</kbd> to stop",
    "Video del comentario": "Comment video",
    "Imagen del comentario": "Comment image",
    "Descargar": "Download",
    "Ruta inválida": "Invalid route",
    "No se pudo conectar con Coméntalo. Revisá tu internet.": "Couldn't connect to Coméntalo. Check your internet connection.",
    "No se pudo subir el adjunto. Revisá tu internet.": "Couldn't upload the attachment. Check your internet connection.",
    "Esperá un segundo y volvé a intentar la captura": "Wait a second and try the capture again",
    "Chrome no deja capturar esta página": "Chrome doesn't allow capturing this page",
    "No se pudo capturar la pantalla": "Couldn't take the screenshot",
    "Ese tipo de archivo no se puede compartir.": "That file type can't be shared.",
    "El archivo está vacío.": "The file is empty.",
    "El archivo es demasiado grande para compartir (máximo 4 MB).": "The file is too large to share (4 MB max).",
    "No se pudo guardar el archivo.": "Couldn't save the file.",
    "El comentario es demasiado grande o no es válido.": "The comment is too large or invalid.",
    "El comentario no es válido.": "The comment is invalid.",
    "No se pudo generar el link. Probá de nuevo.": "Couldn't create the link. Try again.",
    "Link inválido.": "Invalid link.",
    "No autorizado.": "Not authorized.",
    "Método no permitido.": "Method not allowed.",
    'Vos y {n}': 'You and {n}',
    'Mencionar a alguien': 'Mention someone',
    'Invitar a {e}': 'Mention {e}',
    'Nadie con ese nombre. Escribí su mail completo.': 'No one by that name. Type their full email.',
    'Escribí el mail de la persona.': 'Type the person’s email.',
    'Para mencionar personas, entrá desde el ícono de Coméntalo.': 'To mention people, sign in from the Coméntalo icon.',
    'Enviado a {n}': 'Sent to {n}',
    'Sin enviar': 'Not sent',
    'Reintentar': 'Try again',
    'Salir de esta conversación': 'Leave this conversation',
    '¿Borrar este comentario para todos?': 'Delete this comment for everyone?',
    '¿Salir de esta conversación? No vas a recibir más avisos.': 'Leave this conversation? You won’t get any more notifications.',
    '¿Borrar esta respuesta para todos?': 'Delete this reply for everyone?',
    'Este comentario ya no está disponible.': 'This comment is no longer available.',
    'No se pudo guardar el cambio para los demás. Probá de nuevo.': 'Couldn’t save the change for everyone. Try again.'
  };
  function L(str, vars) {
    let out = LANG === 'en' && typeof str === 'string' && EN[str] != null ? EN[str] : str;
    if (vars) out = String(out).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return out;
  }

  const ACCENT = '#0A6FC0';
  const SHARE_BASE = 'https://comentalo.app';
  const OLD_BASE = 'https://comentalo.netlify.app'; // dominio anterior: adjuntos ya compartidos
  const IS_MAC = /mac/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');
  const ALT = IS_MAC ? '⌥' : 'Alt+';
  const SHIFT = IS_MAC ? '⇧' : 'Shift+';
  const EMOJIS = ['👍', '👎', '❤️', '🔥', '👀', '✅', '❌', '⚠️', '💡', '🎨', '✏️', '🐛', '🤔', '😅', '🙌', '⭐', '📌', '🚀', '😍', '👌', '💬', '🔗', '📱', '🖥️'];

  // ---------- Estado ----------
  // Versión B: modo inspector (seleccionar texto o elementos). El build de Comentalo B cambia esta línea.
  const VARIANT = 'B';
  const IS_B = VARIANT === 'B';
  // Coméntalo xTeams (menciones y avisos). La enciende scripts/build-xteams.mjs; en Coméntalo gratis queda apagada.
  const XTEAMS = false;
  // Demo en la landing (comentalo.app): sin capturas de pantalla
  const DEMO = !!window.__comentaloDemo;

  // Resaltador: alto del trazo en píxeles de la web, pensado para texto
  // chico (12-14 px), texto común (15-20 px) y títulos
  const HL_SIZES = { s: 16, m: 24, l: 40 };
  const HL_COLORS = { yellow: '#FFD43B', orange: '#FF9F43', red: '#FF6B6B', green: '#5FD068', blue: '#4DA3FF', violet: '#B388FF' };

  const state = {
    hl: { size: 'm', color: 'yellow' },
    threads: [],
    mode: false,
    visible: true,
    showResolved: false,
    openId: null,
    draft: null, // { selector, xPct, yPct, pageX, pageY }
    search: '',
    scope: 'all',
    sort: 'recent',
    closed: new Set(),
    details: new Set(),
    name: L('Vos'),
    editing: null,
    menu: null,
    lightbox: null,
    remote: [],
    team: null, // { user, contacts } si entraste a Coméntalo for Teams
    panelCollapsed: true, // el panel arranca plegado; se abre desde la pastilla
    panelLeft: false,
    tool: 'comment', // solo versión B: 'pointer' (navegar y citar texto) | 'comment' (inspeccionar y comentar)
    pendingQuote: null, // solo versión B: selección de texto lista para comentar
  };
  let pageKey = keyFor(location);
  let lastSavedAt = 0;
  let loadedKey = null; // página cuyos comentarios ya están en memoria

  function keyFor(l) {
    return 'page:' + l.origin + l.pathname;
  }

  // ---------- Contenedor aislado (Shadow DOM) ----------
  const host = document.createElement('comentalo-root');
  host.style.cssText =
    'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;';
  const root = host.attachShadow({ mode: 'open' });

  // Cursor: globito blanco con borde oscuro, como en Figma
  const cursorSvg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><path d='M3 21V11.5A8.5 8.5 0 0 1 11.5 3h1A8.5 8.5 0 0 1 12.5 20H4z' fill='white' stroke='#1e1e1e' stroke-width='1.6' stroke-linejoin='round'/></svg>`
    );

  const SORT_SVG = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M3 4.5h10M5 8h6M7 11.5h2"/></svg>';
  const GLOBE_SVG = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#5B6069" stroke-width="1.35" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="M2.4 8h11.2M8 2.4c1.6 1.6 2.3 3.5 2.3 5.6S9.6 12 8 13.6C6.4 12 5.7 10.1 5.7 8S6.4 4 8 2.4z"/></svg>';
  const DOC_SVG = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 2.5h4.8l2.2 2.2v8.8h-7z"/><path d="M9.2 2.5v2.3h2.3"/></svg>';
  const DOWN_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5L8 10l3.5-3.5"/></svg>';
  const DL_SVG = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5M4.8 7L8 10.2 11.2 7M3.5 13h9"/></svg>';
  const CHECK_SM_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
  const REOPEN_SM_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6"/><path d="M3 2.5v3h3"/></svg>';
  const SHIELD_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.8l5 1.9v3.9c0 3.1-2.1 5.6-5 6.6-2.9-1-5-3.5-5-6.6V3.7z"/><path d="M8 5.2v3.3M8 10.6v.1"/></svg>';
  const HEART_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M8 13.5S2.5 10.2 2.5 6.2A2.9 2.9 0 0 1 8 4.9a2.9 2.9 0 0 1 5.5 1.3C13.5 10.2 8 13.5 8 13.5z"/></svg>';
  const COPY_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V3.8a1.3 1.3 0 0 0-1.3-1.3H3.8a1.3 1.3 0 0 0-1.3 1.3v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7"/></svg>';
  const WA_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.6 13.4l.8-2.6A5.6 5.6 0 1 1 5.6 13l-3 .4z"/><path d="M6 5.6c0 2.3 2.1 4.4 4.4 4.4l.8-1-1.2-.7-.6.5A3.2 3.2 0 0 1 7.3 7l.5-.6-.7-1.2z" fill="currentColor" stroke="none"/></svg>';
  const MAIL_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 9l5.5-4.5"/></svg>';
  const SIDE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>';
  const COLLAPSE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M15 4.5v15M9 10l2 2-2 2"/></svg>';
  const PANEL_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 21V11.5A8.5 8.5 0 0 1 11.5 3h1A8.5 8.5 0 0 1 12.5 20H4z"/></svg>';
  const CLOSE_SVG_P =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  root.innerHTML = `
  <style>
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; }
    .overlay { position: fixed; inset: 0; pointer-events: none; }
    .overlay.on { pointer-events: auto; cursor: url("${cursorSvg}") 3 21, crosshair; }
    .layer { position: fixed; inset: 0; pointer-events: none; }
    .layer.hidden .pin { display: none; }

    /* Pin: burbuja con la esquina inferior izquierda recta */
    .pin {
      position: absolute; top: 0; left: 0;
      width: 32px; height: 32px; margin: 0; padding: 0;
      border: 2px solid #fff; border-radius: 50% 50% 50% 0;
      background: ${ACCENT}; color: #fff;
      font-size: 12px; font-weight: 600; line-height: 28px; text-align: center;
      box-shadow: 0 1px 4px rgba(0,0,0,.2), 0 0 0 .5px rgba(0,0,0,.08);
      cursor: pointer; pointer-events: auto;
    }
    .pin:hover { box-shadow: 0 2px 10px rgba(0,0,0,.28); }
    .pin.active { box-shadow: 0 0 0 3px rgba(10,111,192,.35), 0 2px 10px rgba(0,0,0,.25); }
    .pin.resolved { background: #6B7280; }
    .pin.draft { color: transparent; pointer-events: none; }
    .pin.draft.plus { font-size: 0; color: transparent; background-image: linear-gradient(#fff, #fff), linear-gradient(#fff, #fff); background-size: 12px 2px, 2px 12px; background-position: center; background-repeat: no-repeat; }
    .pin.remote { background: #6D4FE0; }
    .chip { display: inline-block; font-size: 11px; font-weight: 600; color: #0A6FC0; background: #E8F3FF; border-radius: 999px; padding: 1px 8px; margin-left: 4px; vertical-align: 1px; }
    .chip.remote { color: #5B3FD9; background: #EFEBFF; }
    .ro { padding: 10px 14px 14px 18px; border-top: 1px solid #ececec; display: flex; align-items: center; gap: 8px; font-size: 12px; color: #5c5c5c; }
    .ro span { flex: 1; }
    .ro button { all: unset; cursor: pointer; padding: 6px 12px; border-radius: 6px; background: ${ACCENT}; color: #fff; font-weight: 600; font-size: 12px; }
    .ro button:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; }

    /* Caja para escribir */
    .pop {
      position: fixed; pointer-events: auto; background: #fff; color: #1e1e1e;
      border-radius: 12px; font-size: 13px; line-height: 1.45;
      box-shadow: 0 6px 24px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.06);
    }
    .composer { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 14px; }
    .composer textarea {
      flex: 1; min-width: 0; border: 0; outline: none; resize: none; background: transparent;
      font-size: 14px; line-height: 20px; color: #1e1e1e; padding: 6px 0; height: 32px; max-height: 180px;
    }
    .composer textarea::placeholder { color: #8f8f8f; }
    .tools { display: none; align-items: center; gap: 2px; }
    .composer.filled { flex-direction: column; align-items: stretch; padding: 10px 10px 8px 14px; gap: 6px; }
    .composer.filled textarea { padding-right: 4px; flex: none; }
    .composer.filled .tools { display: flex; border-top: 1px solid #ececec; padding-top: 8px; margin-left: -4px; }
    .composer.filled .tools .spacer { flex: 1; }
    .composer > .send { flex: none; }
    .quick { display: flex; flex: none; gap: 0; }
    .quick .tool { width: 28px; height: 28px; }
    .composer.filled > .quick { display: none; }
    .composer.drag { outline: 2px dashed ${ACCENT}; outline-offset: -2px; }
    .atts { display: flex; flex-wrap: wrap; gap: 6px; }
    .atts[hidden] { display: none; }
    .att { position: relative; width: 64px; height: 48px; border-radius: 6px; overflow: hidden; background: #f2f2f2; box-shadow: 0 0 0 1px rgba(0,0,0,.08); }
    .att img, .att video { width: 100%; height: 100%; object-fit: cover; display: block; }
    .att .kind { position: absolute; left: 3px; bottom: 3px; font-size: 9px; font-weight: 700; color: #fff; background: rgba(30,30,30,.75); border-radius: 4px; padding: 0 4px; }
    .att button {
      all: unset; position: absolute; top: 2px; right: 2px; width: 18px; height: 18px; border-radius: 50%;
      background: rgba(30,30,30,.8); color: #fff; font-size: 11px; display: grid; place-items: center; cursor: pointer;
    }
    .att.loading::after { content: ''; position: absolute; inset: 0; background: rgba(255,255,255,.6); }
    .imgs { display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 0 8px; }
    .imgs button { all: unset; cursor: zoom-in; border-radius: 6px; overflow: hidden; box-shadow: 0 0 0 1px rgba(0,0,0,.1); }
    .imgs button:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; }
    .imgs img, .imgs video { display: block; max-width: 248px; max-height: 160px; }
    .imgs button { position: relative; }
    .imgs .play { position: absolute; left: 6px; bottom: 6px; font-size: 10px; font-weight: 700; color: #fff; background: rgba(30,30,30,.75); border-radius: 4px; padding: 1px 5px; }
    .rec-bar {
      position: fixed; left: 50%; top: 14px; transform: translateX(-50%); pointer-events: auto;
      display: flex; align-items: center; gap: 10px; padding: 9px 16px; border-radius: 999px;
      background: #1e1e1e; color: #fff; font-size: 13px; box-shadow: 0 6px 24px rgba(0,0,0,.3);
    }
    .rec-bar .dot { width: 10px; height: 10px; border-radius: 50%; background: #E5484D; animation: comentalo-pulse 1s infinite; }
    .rec-bar kbd { background: rgba(255,255,255,.15); border-color: transparent; color: #fff; }
    @keyframes comentalo-pulse { 50% { opacity: .35; } }
    .region { position: fixed; inset: 0; pointer-events: auto; cursor: crosshair; background: rgba(15,15,15,.28); touch-action: none; }
    .region.dragging { background: transparent; }
    .region-box {
      position: fixed; border: 1.5px dashed #fff; outline: 1px solid rgba(0,0,0,.35);
      box-shadow: 0 0 0 100vmax rgba(15,15,15,.32);
    }
    .region-box[hidden] { display: none; }
    .region-size {
      position: absolute; right: 0; bottom: -26px; font-size: 11px; font-weight: 600; color: #fff;
      background: rgba(20,20,20,.85); border-radius: 4px; padding: 2px 6px; white-space: nowrap;
    }
    .region-hint {
      position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); cursor: default;
      display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 16px; border-radius: 12px;
      background: #1e1e1e; color: #fff; font-size: 13px; box-shadow: 0 8px 28px rgba(0,0,0,.35); white-space: nowrap;
    }
    .region-hint button {
      all: unset; cursor: pointer; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,.12); font-size: 12px; font-weight: 600;
    }
    .region-hint button:hover { background: rgba(255,255,255,.22); }
    .region-hint button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .region-hint kbd { background: rgba(255,255,255,.15); border-color: transparent; color: #fff; margin-left: 4px; }
    .rec-frame { position: fixed; border: 3px solid #E5484D; border-radius: 4px; pointer-events: none; box-sizing: border-box; }
    .att .mark { right: auto; left: 2px; font-size: 10px; }
    .annot { position: fixed; inset: 0; pointer-events: auto; cursor: default; touch-action: none; }
    .annot-frame { position: fixed; outline: 1.5px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.35), 0 0 0 100vmax rgba(15,15,15,.32); pointer-events: none; }
    .annot canvas { position: fixed; cursor: crosshair; touch-action: none; }
    .annot-bar {
      position: fixed; display: flex; flex-direction: row; align-items: center; gap: 2px; padding: 5px; border-radius: 12px;
      background: #fff; box-shadow: 0 8px 28px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06);
    }
    .annot-bar button {
      all: unset; cursor: pointer; width: 34px; height: 34px; border-radius: 8px; display: grid; place-items: center; color: #1e1e1e;
    }
    .annot-bar button:hover { background: #f0f0f0; }
    .annot-bar button:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .annot-bar button[aria-pressed="true"] { background: #E5F4FF; color: ${ACCENT}; }
    .annot-bar button[disabled] { opacity: .35; cursor: default; background: none; }
    .annot-bar .go { background: ${ACCENT}; color: #fff; width: auto; display: inline-flex; gap: 6px; padding: 0 12px 0 10px; font-size: 13px; font-weight: 600; margin-left: 4px; }
    .annot-bar .go:hover { background: ${ACCENT}; filter: brightness(1.08); }
    .annot-bar hr { all: unset; display: block; width: 1px; height: 22px; background: #e6e6e6; margin: 0 4px; }
    .att.editable img { cursor: pointer; }
    .marker {
      position: fixed; inset: 0; background: rgba(15,15,15,.86); pointer-events: auto;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px;
    }
    .marker-stage { position: relative; line-height: 0; box-shadow: 0 12px 40px rgba(0,0,0,.45); border-radius: 4px; overflow: hidden; }
    .marker-stage img { display: block; max-width: calc(100vw - 48px); max-height: calc(100vh - 130px); user-select: none; -webkit-user-drag: none; }
    .marker-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; }
    .marker-bar {
      display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 12px;
      background: #1e1e1e; color: #fff; font-size: 13px; box-shadow: 0 8px 28px rgba(0,0,0,.35);
    }
    .marker-bar button {
      all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; color: #fff;
    }
    .marker-bar button:hover { background: rgba(255,255,255,.12); }
    .marker-bar button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .marker-bar button[aria-pressed="true"] { background: rgba(255,255,255,.2); }
    .marker-bar button[disabled] { opacity: .4; cursor: default; background: none; }
    .marker-bar .sw { width: 12px; height: 12px; border-radius: 3px; display: inline-block; }
    .marker-bar .sep { width: 1px; height: 20px; background: rgba(255,255,255,.18); margin: 0 2px; }
    .hl-pop { position: fixed; z-index: 3; display: flex; align-items: center; gap: 2px; padding: 6px; border-radius: 10px; background: #fff; box-shadow: 0 8px 28px rgba(0,0,0,.24), 0 0 0 1px rgba(0,0,0,.06); }
    .hl-pop[hidden] { display: none; }
    .hl-pop [role="group"] { display: flex; gap: 2px; }
    .hl-pop [role="group"] + [role="group"] { margin-left: 14px; }
    .hl-pop button { all: unset; box-sizing: border-box; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 8px; color: #16243D; cursor: pointer; }
    .hl-pop button:hover { background: #F1F3F5; }
    .hl-pop button[aria-pressed="true"] { background: #DCE2EC; }
    .hl-pop button:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: -2px; }
    .hl-pop i { display: block; width: 24px; height: 24px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); }
    .hl-pop::after { content: ""; position: absolute; left: calc(var(--tip) - 6px); width: 12px; height: 12px; background: #fff; transform: rotate(45deg); }
    .hl-pop.up::after { bottom: -5px; }
    .hl-pop.down::after { top: -5px; }
    .marker-bar .done { background: ${ACCENT}; }
    .marker-bar .done:hover { background: ${ACCENT}; filter: brightness(1.08); }
    .imgs.many img, .imgs.many video { width: 120px; height: 80px; object-fit: cover; }
    .lightbox {
      position: fixed; inset: 0; background: rgba(15,15,15,.82); pointer-events: auto;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 32px;
    }
    .lightbox img, .lightbox video { max-width: 100%; max-height: calc(100% - 56px); border-radius: 8px; box-shadow: 0 10px 40px rgba(0,0,0,.4); background: #fff; }
    .lb-bar { display: flex; gap: 8px; }
    .lb-bar a, .lb-bar button {
      all: unset; cursor: pointer; padding: 7px 14px; border-radius: 999px; font-size: 13px;
      background: rgba(255,255,255,.14); color: #fff;
    }
    .lb-bar a:hover, .lb-bar button:hover { background: rgba(255,255,255,.26); }
    .lb-bar a:focus-visible, .lb-bar button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .composer.filled > .send { display: none; }
    .tool {
      all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 6px;
      display: grid; place-items: center; color: #5c5c5c; font-size: 16px;
    }
    .tool:hover { background: #f2f2f2; color: #1e1e1e; }
    .send {
      all: unset; cursor: pointer; width: 28px; height: 28px; border-radius: 50%;
      background: ${ACCENT}; color: #fff; display: grid; place-items: center;
    }
    .send svg { width: 14px; height: 14px; }
    .send[disabled] { background: #e6e6e6; color: #9a9a9a; cursor: default; }
    .tool:focus-visible, .send:focus-visible, .icon:focus-visible, .row:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }

    .emojis {
      display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px;
      padding: 6px; border-top: 1px solid #ececec;
    }
    .emojis button { all: unset; cursor: pointer; font-size: 18px; text-align: center; padding: 4px 0; border-radius: 6px; }
    .emojis button:hover { background: #f2f2f2; }

    /* Hilo abierto */
    .pop.thread { width: 340px; max-height: 72vh; display: flex; flex-direction: column; }
    .head { display: flex; align-items: center; gap: 2px; padding: 10px 10px 10px 18px; border-bottom: 1px solid #ececec; }
    .head .title { flex: 1; font-weight: 600; font-size: 14px; color: #1e1e1e; margin-right: 6px; }
    .head .title small { font-weight: 400; color: #8f8f8f; font-size: 12px; }
    .icon.tip { position: relative; }
    .icon.tip::after { content: attr(data-tip); position: absolute; top: calc(100% + 6px); left: 50%; transform: translateX(-50%); padding: 5px 8px; border-radius: 6px; background: #1e1e1e; color: #fff; font-size: 12px; font-weight: 500; line-height: 1.3; white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .12s; z-index: 5; }
    .icon.tip:hover::after, .icon.tip:focus-visible::after, .icon.tip.tip-on::after { opacity: 1; transition-delay: .25s; }
    @media (prefers-reduced-motion: reduce) { .icon.tip::after { transition: none; } }
    .icon { all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 6px; display: grid; place-items: center; color: #1e1e1e; }
    .icon svg { width: 18px; height: 18px; }
    .icon:hover { background: #f2f2f2; }
    .head .title { min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 5px; row-gap: 1px; }
    .head .title .t { width: 100%; }
        .head .title a {
      flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-weight: 400; font-size: 12px; color: ${ACCENT}; text-decoration: none;
    }
    .head .title a:hover { text-decoration: underline; }
    .head .title a:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; border-radius: 3px; }
    .head .title .en { flex: none; font-weight: 400; font-size: 12px; color: #8f8f8f; }
    .list { overflow: auto; padding: 4px 0; }
    .c { display: flex; gap: 10px; padding: 12px 10px 6px 18px; }
    .avatar {
      flex: none; width: 28px; height: 28px; border-radius: 50%;
      background: #E8F3FF; color: ${ACCENT}; font-size: 11px; font-weight: 700;
      display: grid; place-items: center; letter-spacing: .02em;
    }
    .c .main { flex: 1; min-width: 0; }
    .who { display: flex; align-items: center; gap: 8px; min-height: 28px; }
    .who .name { font-weight: 600; font-size: 14px; }
    .who .time { color: #8f8f8f; font-size: 13px; flex: 1; }
    .who .icon { opacity: 0; width: 26px; height: 26px; }
    .c:hover .who .icon, .who .icon:focus-visible, .who .icon[aria-expanded="true"] { opacity: 1; }
    .text { white-space: pre-wrap; word-wrap: break-word; font-size: 14px; line-height: 1.5; padding: 2px 0 6px; }
    .edited { color: #8f8f8f; font-size: 12px; }
    .edit-box { width: 100%; border: 1px solid ${ACCENT}; border-radius: 8px; padding: 6px 8px; font-size: 14px; line-height: 1.5; resize: none; outline: none; color: #1e1e1e; }
    .edit-hint { font-size: 11px; color: #8f8f8f; margin: 4px 0 6px; }
    .reply { display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px 14px 18px; }
    .reply .composer {
      flex: 1; min-width: 0; background: #f5f5f5; border: 1px solid transparent; border-radius: 10px; padding: 4px 4px 4px 12px;
    }
    .reply .composer:focus-within { border-color: ${ACCENT}; }
    .reply .composer.filled { padding: 8px 8px 6px 12px; }
    .reply .avatar { margin-top: 4px; }

    /* Menú ··· */
    .menu {
      position: absolute; z-index: 2; min-width: 170px; padding: 6px 0;
      background: #1e1e1e; color: #fff; border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,.25);
    }
    .menu button { all: unset; display: block; width: 100%; box-sizing: border-box; padding: 7px 14px; font-size: 13px; cursor: pointer; }
    .menu button:hover, .menu button:focus-visible { background: ${ACCENT}; }

    /* Panel lateral */
    .panel {
      position: fixed; top: 0; right: 0; bottom: 0; width: 300px; pointer-events: auto;
      background: #fff; color: #1e1e1e; border-left: 1px solid #e6e6e6;
      box-shadow: -4px 0 20px rgba(0,0,0,.06);
      display: flex; flex-direction: column; font-size: 13px;
      transform: translateX(100%); transition: transform .18s ease;
    }
    .panel.open { transform: none; }
    .panel.left { right: auto; left: 0; border-left: 0; border-right: 1px solid #e6e6e6; box-shadow: 4px 0 20px rgba(0,0,0,.06); transform: translateX(-100%); }
    .panel.left.open { transform: none; }
    .panel.open.collapsed { transform: translateX(100%); }
    .panel.left.open.collapsed { transform: translateX(-100%); }
    .p-head .icon { width: 28px; height: 28px; }
    .p-head .icon svg { width: 16px; height: 16px; }
    .tab {
      position: fixed; top: 12px; right: 12px; display: none; align-items: center; gap: 8px;
      padding: 7px 12px 7px 10px; border: 0; border-radius: 999px; cursor: pointer; pointer-events: auto;
      background: #fff; color: #1e1e1e; font-size: 13px; font-weight: 600;
      box-shadow: 0 4px 16px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.06);
    }
    .tab.left { right: auto; left: 12px; }
    .tab.show { display: flex; }
    .tab:hover { background: #f8f9fb; }
    .tab:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; }
    .tab .n { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px; background: ${ACCENT}; color: #fff; font-size: 11px; display: grid; place-items: center; }
    .p-head { display: flex; align-items: center; padding: 14px 10px 10px 16px; }
    .p-head h2 { flex: 1; margin: 0; font-size: 13px; font-weight: 600; }
    .p-search { display: flex; align-items: center; gap: 6px; margin: 0 12px 8px; }
    .p-search label { flex: 1; display: flex; align-items: center; gap: 6px; background: #f5f5f5; border-radius: 6px; padding: 0 8px; }
    .p-search input { all: unset; flex: 1; height: 30px; font-size: 13px; color: #1e1e1e; }
    .p-search input::placeholder { color: #8f8f8f; }
    .p-filter { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #5c5c5c; padding: 0 16px 10px; cursor: pointer; }
    .p-filter input { margin: 0; accent-color: ${ACCENT}; }
    .p-list { flex: 1; overflow: auto; border-top: 1px solid #ececec; }
    .row { all: unset; display: flex; gap: 10px; width: 100%; box-sizing: border-box; padding: 12px 16px; cursor: pointer; border-bottom: 1px solid #f4f4f4; }
    .row:hover { background: #f8f9fb; }
    .row .num {
      flex: none; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; background: ${ACCENT};
      color: #fff; font-size: 11px; font-weight: 600; display: grid; place-items: center;
    }
    .row.resolved .num { background: #b3b3b3; }
    .row .body { min-width: 0; flex: 1; }
    .row .snippet { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; word-wrap: break-word; }
    .row .sub { font-size: 11px; color: #8f8f8f; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .grp { display: flex; flex-direction: column; padding: 12px 16px 6px; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
    .grp-title { font-size: 11px; font-weight: 600; color: #5c5c5c; text-transform: uppercase; letter-spacing: .04em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: flex; align-items: center; gap: 8px; }
    .grp-acts { margin-left: auto; display: inline-flex; gap: 6px; }
    .grp-share { all: unset; display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0; text-transform: none; color: ${ACCENT}; background: rgba(10,111,192,.08); cursor: pointer; }
    .grp-share:hover { background: rgba(10,111,192,.16); }
    .grp-share:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .grp-share svg { width: 12px; height: 12px; }
    .grp-url { font-size: 11px; color: #8f8f8f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-decoration: none; }
    a.grp-url { color: ${ACCENT}; }
    a.grp-url:hover { text-decoration: underline; }
    .empty { display: flex; gap: 10px; padding: 18px 16px; color: #3d3d3d; line-height: 1.5; }
    .empty svg { flex: none; margin-top: 2px; }
    .p-foot { font-size: 11px; color: #8f8f8f; padding: 10px 16px; border-top: 1px solid #ececec; }
    kbd { font-family: inherit; font-size: 11px; background: #f2f2f2; border: 1px solid #e3e3e3; border-radius: 4px; padding: 0 4px; color: #3d3d3d; }

    /* Firmar el primer comentario */
    .sign { display: flex; align-items: center; gap: 8px; margin: 10px 10px 0; padding: 8px 10px; background: #F7F6F3; border: 1px solid #E4E3DF; border-radius: 8px; font-size: 12px; color: #5B6069; }
    .sign-av { flex: none; width: 22px; height: 22px; border-radius: 50%; background: #E8F3FF; color: #0A6FC0; font-size: 10px; font-weight: 700; display: grid; place-items: center; }
    .sign-l { flex: none; font-weight: 500; }
    .sign-in { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font: inherit; font-size: 13px; font-weight: 600; color: #16181D; padding: 2px 0; }
    .sign-in::placeholder { color: #8A8D94; font-weight: 400; }
    .sign:focus-within { border-color: #0A6FC0; box-shadow: 0 0 0 1px #0A6FC0; }
    /* ---- Panel 1.1 ---- */
    .panel { width: 320px; color: #16181D; border-left-color: #E4E3DF; }
    .panel.left { border-right-color: #E4E3DF; }
    .p-head { padding: 16px 12px 16px 16px; gap: 2px; }
    .p-head h2 { font-size: 20px; font-weight: 700; color: #16181D; letter-spacing: -.01em; }
    .p-controls { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; background: #F7F6F3; border-bottom: 1px solid #E4E3DF; }
    .seg { display: flex; gap: 3px; padding: 3px; background: #F0EFEC; border-radius: 9px; }
    .seg button { all: unset; flex: 1; box-sizing: border-box; height: 31px; display: grid; place-items: center; border-radius: 6px; font-size: 12px; font-weight: 500; color: #5B6069; cursor: pointer; }
    .seg button:hover { color: #16181D; }
    .seg button[aria-pressed="true"] { background: #fff; box-shadow: inset 0 0 0 1px #E4E3DF; color: #0A6FC0; font-weight: 600; }
    .seg button:focus-visible, .sort:focus-visible, .site-h:focus-visible, .chev-btn:focus-visible, .pg-btn:focus-visible, .pg-tt a:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .p-search { margin: 0; }
    .p-search label { box-sizing: border-box; height: 37px; gap: 8px; padding: 0 10px; background: #fff; border: 1px solid #E4E3DF; border-radius: 8px; }
    .p-search label:focus-within { border-color: ${ACCENT}; }
    .p-search input { height: 35px; font-size: 12px; color: #16181D; }
    .p-search input::placeholder { color: #5B6069; }
    .p-filters { display: flex; align-items: center; gap: 8px; }
    .p-filter { flex: 1; padding: 0; gap: 7px; font-size: 11px; font-weight: 500; color: #5B6069; }
    .sort { all: unset; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; background: #fff; border: 1px solid #E4E3DF; border-radius: 6px; font-size: 11px; font-weight: 600; color: #5B6069; cursor: pointer; }
    .sort:hover { color: #16181D; }
    .p-list { border-top: 0; padding: 0 12px 12px; display: flex; flex-direction: column; gap: 10px; }
    .p-sum { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 14px 4px 4px; }
    .p-sum h3 { margin: 0; font-size: 13px; font-weight: 600; color: #16181D; }
    .p-sum span { font-size: 11px; font-weight: 500; color: #5B6069; }
    .site { flex: none; background: #fff; border: 1px solid #E4E3DF; border-radius: 10px; overflow: hidden; }
    .site-h { all: unset; box-sizing: border-box; width: 100%; height: 36px; display: flex; align-items: center; gap: 7px; padding: 0 11px; background: #F7F6F3; cursor: pointer; }
    .site-h .nm { flex: 1; min-width: 0; font-size: 12px; font-weight: 600; color: #16181D; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .site-h .ct { font-size: 11px; color: #5B6069; white-space: nowrap; }
    .site-h svg, .doc svg { flex: none; }
    .chev { display: grid; place-items: center; color: #5B6069; transition: transform .15s; }
    [aria-expanded="false"] .chev { transform: rotate(-90deg); }
    .pg { border-top: 1px solid #E4E3DF; }
    .pg-h { display: flex; flex-direction: column; gap: 7px; padding: 7px 11px; }
    .pg.here .pg-h { padding: 9px 11px; background: #EBF5FF; }
    .pg-ctx { display: flex; align-items: flex-start; gap: 7px; }
    .doc { display: grid; place-items: center; color: #5B6069; padding-top: 1px; }
    .pg.here .doc, .pg.here .chev { color: #0A6FC0; }
    .pg-tt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .pg-tt b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 11px; font-weight: 600; line-height: 15px; color: #16181D; word-break: break-word; }
    .pg.here .pg-tt b { font-size: 12px; line-height: 18px; }
    .pg-tt a { color: inherit; text-decoration: none; border-radius: 3px; }
    .pg-tt a:hover b { text-decoration: underline; }
    .pg-tt .path { font-size: 11px; font-weight: 500; color: #5B6069; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cnt { flex: none; padding: 2px 7px; border-radius: 5px; background: #F7F6F3; font-size: 11px; font-weight: 600; line-height: 15px; color: #5B6069; }
    .pg.here .cnt { background: #fff; }
    .chev-btn { all: unset; flex: none; width: 20px; height: 20px; display: grid; place-items: center; border-radius: 4px; cursor: pointer; margin: -1px -3px 0 0; }
    .chev-btn:hover { background: rgba(0,0,0,.05); }
    .pg-acts { display: flex; gap: 6px; }
    .pg-btn { all: unset; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; background: #fff; border: 1px solid #E4E3DF; border-radius: 6px; font-size: 11px; font-weight: 600; color: #5B6069; cursor: pointer; }
    .pg-btn svg { width: 13px; height: 13px; flex: none; }
    .pg-btn.share { color: #0A6FC0; }
    .pg-btn:hover { background: #F7F6F3; }
    .pg-rows { border-top: 1px solid #E4E3DF; }
    .pg-rows[hidden], .site-b[hidden] { display: none; }
    .site .row { padding: 8px 12px; }
    .site .row:last-child { border-bottom: 0; }
    .site .row .num { background: #0A6FC0; }
    .site .row.resolved .num { background: #8A8D94; }
    .site .row .snippet { color: #16181D; }
    .site .row .sub { color: #5B6069; display: flex; align-items: center; }
    .p-foot { background: #F7F6F3; border-top-color: #E4E3DF; color: #5B6069; }
    .p-foot .keys { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .p-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .inv-btn { all: unset; display: inline-flex; align-items: center; gap: 5px; flex: none; padding: 5px 9px; border-radius: 7px; border: 1px solid #E4E3DF; background: #fff; color: #16181D; font-size: 12px; font-weight: 600; cursor: pointer; }
    .inv-btn svg { width: 14px; height: 14px; color: #E5484D; }
    .inv-btn:hover, .inv-btn.on { background: #FFF1F1; border-color: #F5C9CA; }
    .inv-btn:focus-visible, .inv-row button:focus-visible, .t-act:focus-visible { outline: 2px solid #0A6FC0; outline-offset: 2px; }
    .p-invite { padding: 12px 16px 14px; border-top: 1px solid #E4E3DF; background: #fff; }
    .p-invite[hidden] { display: none; }
    .inv-t { margin: 0 0 3px; font-size: 13px; font-weight: 650; color: #16181D; }
    .inv-d { margin: 0 0 10px; font-size: 12px; line-height: 1.4; color: #5B6069; }
    .inv-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .inv-row button { all: unset; display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 32px; border-radius: 8px; border: 1px solid #E4E3DF; font-size: 12px; font-weight: 600; color: #16181D; cursor: pointer; }
    .inv-row button:hover { background: #F7F6F3; }
    .inv-row svg { width: 14px; height: 14px; color: #5B6069; }
    .toast .t-act { all: unset; margin-left: 8px; padding: 3px 9px; border-radius: 6px; background: #fff; color: #16181D; font-weight: 700; cursor: pointer; pointer-events: auto; }
    .p-foot kbd { color: #5B6069; }
    .empty { padding: 18px 4px; }
    .toast {
      position: fixed; left: 50%; top: 16px; transform: translateX(-50%); max-width: calc(100vw - 32px); box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; z-index: 40;
      background: #1e1e1e; color: #fff; padding: 8px 14px; border-radius: 999px;
      font-size: 12px; box-shadow: 0 4px 16px rgba(0,0,0,.25); pointer-events: none;
      opacity: 0; transition: opacity .15s; white-space: nowrap;
    }
    .toast.show { opacity: 1; }
    .ss-back { position: fixed; inset: 0; z-index: 41; background: rgba(22, 24, 29, .28); pointer-events: auto; opacity: 0; transition: opacity .18s; }
    .ss-back[hidden] { display: none; }
    .ss-back.show { opacity: 1; }
    .ssheet { pointer-events: auto; position: fixed; left: 50%; top: 50%; transform: translate(-50%, -48%) scale(.98); z-index: 42; width: 440px; max-width: calc(100vw - 32px); box-sizing: border-box; padding: 22px 22px 22px; border-radius: 18px; background: #fff; color: #16181D; box-shadow: 0 0 0 1px #E4E3DF, 0 24px 60px rgba(22,24,29,.28); opacity: 0; transition: opacity .18s, transform .18s; font-size: 14px; }
    .ssheet[hidden] { display: none; }
    .ssheet.show { opacity: 1; transform: translate(-50%, -50%); }
    .ss-head { display: flex; align-items: flex-start; gap: 12px; }
    .ss-head > div { flex: 1; min-width: 0; }
    .ss-ok { flex: none; width: 32px; height: 32px; border-radius: 50%; background: #1E8E5A; color: #fff; display: grid; place-items: center; }
    .ss-ok svg { width: 18px; height: 18px; }
    .ss-t { margin: 2px 0 3px; font-size: 18px; font-weight: 750; overflow-wrap: anywhere; }
    .ss-d { margin: 0; font-size: 13.5px; line-height: 1.45; color: #5B6069; }
    .ss-x { all: unset; flex: none; width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; color: #5B6069; cursor: pointer; }
    .ss-x:hover { background: #F4F3F0; }
    .ss-x svg { width: 16px; height: 16px; }
    .ss-q { margin: 20px 0 10px; font-size: 14px; font-weight: 650; color: #16181D; }
    .ss-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .ss-row button { all: unset; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; height: 92px; border-radius: 14px; border: 1px solid #E4E3DF; font-size: 14px; font-weight: 650; color: #16181D; cursor: pointer; text-align: center; transition: background-color .15s, border-color .15s, transform .15s; }
    .ss-row button:hover { background: #F7F6F3; transform: translateY(-1px); }
    .ss-row button[data-ss="wa"]:hover { background: #EDF9F1; border-color: #BFE7CD; }
    .ss-row button[data-ss="mail"]:hover { background: #EBF5FF; border-color: #C9E2F8; }
    .ss-row button[data-ss="wa"] svg { color: #1FA855; }
    .ss-row button[data-ss="mail"] svg { color: #0A6FC0; }
    .ss-row svg { width: 26px; height: 26px; color: #5B6069; }
    .ss-row button:focus-visible, .ss-x:focus-visible { outline: 2px solid #0A6FC0; outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .ssheet, .ss-back, .ss-row button { transition: none; } }
    .toast kbd { background: rgba(255,255,255,.15); border-color: transparent; color: #fff; }
    .hls { position: fixed; inset: 0; pointer-events: none; }
    .hl { position: fixed; border-radius: 4px; background: rgba(10, 111, 192, .12); box-shadow: inset 0 0 0 1px rgba(10, 111, 192, .4); }
    .hl.on { background: rgba(10, 111, 192, .2); box-shadow: inset 0 0 0 1.5px rgba(10, 111, 192, .7); }
    .hov, .selbox { position: fixed; border-radius: 6px; pointer-events: none; box-sizing: border-box; }
    .hov { border: 1.5px solid ${ACCENT}; background: rgba(10, 111, 192, .06); }
    .selbox { border: 2px solid ${ACCENT}; background: rgba(10, 111, 192, .08); }
    .eltag {
      position: fixed; pointer-events: none; white-space: nowrap; padding: 2px 7px; border-radius: 5px;
      background: ${ACCENT}; color: #fff; font: 600 11px/16px system-ui, sans-serif; box-shadow: 0 1px 4px rgba(0,0,0,.18);
    }
    .eltag small { font-weight: 500; opacity: .8; margin-left: 4px; }
    .meta-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 12px 8px; }
    .sel-wrap { position: relative; display: inline-flex; align-items: center; }
    .sel-wrap select { -webkit-appearance: none; appearance: none; font: inherit; font-size: 12px; font-weight: 600; padding: 4px 24px 4px 10px; border-radius: 999px; border: 1px solid #e4e4e4; background: #fafafa url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M2.5 3.8L5 6.3l2.5-2.5' fill='none' stroke='%23666' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 8px center; color: #333; cursor: pointer; }
    .sel-wrap select:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .sel-wrap.s-progress select, .schip.s-progress { background-color: #FFF4D6; border-color: #F2D27A; color: #7A5200; }
    .sel-wrap.s-wontfix select, .schip.s-wontfix { background-color: #F1F1F1; border-color: #D6D6D6; color: #555; }
    .sel-wrap.s-resolved select, .schip.s-resolved { background-color: #E3F6EA; border-color: #A8DDBB; color: #12784A; }
    .sel-wrap.t-bug select, .tchip.t-bug { background-color: #FDECEC; border-color: #F3B8B3; color: #B42318; }
    .sel-wrap.t-change select, .tchip.t-change { background-color: #EAF4FF; border-color: #B7D9FA; color: #0A6FC0; }
    .sel-wrap.t-copy select, .tchip.t-copy { background-color: #F3EEFF; border-color: #D3C4FA; color: #5B3CC4; }
    .sel-wrap.t-idea select, .tchip.t-idea { background-color: #FFF8DB; border-color: #F0DE8A; color: #6B5600; }
    .tchip, .schip { display: inline-block; margin-right: 6px; padding: 1px 7px; border-radius: 999px; border: 1px solid #e4e4e4; font-size: 10.5px; font-weight: 600; line-height: 1.5; }
    .ro-meta { margin-top: 2px; }
    .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .env { margin-top: 4px; font-size: 11px; color: #8a8a8a; line-height: 1.45; }
    .ask { position: fixed; inset: 0; z-index: 30; display: grid; place-items: center; background: rgba(20, 20, 20, .35); pointer-events: auto; }
    .ask-box { width: min(360px, calc(100vw - 32px)); padding: 20px; border-radius: 14px; background: #fff; box-shadow: 0 20px 60px rgba(0,0,0,.25); font-family: inherit; }
    .ask-t { margin: 0 0 4px; font-size: 15px; font-weight: 700; color: #1a1a1a; }
    .ask-d { margin: 0 0 14px; font-size: 13px; color: #666; line-height: 1.45; }
    .ask input { box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px; border: 1px solid #ddd; border-radius: 10px; font: inherit; font-size: 14px; }
    .ask input:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .ask-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
    .ask-actions button { all: unset; padding: 8px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .ask-actions .primary { background: ${ACCENT}; color: #fff; }
    .ask-actions .ghost { color: #555; }
    .ask-actions button:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; }
    .capnote { display: flex; align-items: center; gap: 6px; margin: 10px 10px 0; font-size: 12px; color: #4a4a4a; }
    .capnote b { font-weight: 600; color: #1e1e1e; }
    .capnote small { color: #8a8a8a; font-weight: 600; font-size: 10px; letter-spacing: .02em; }
    .pop.thread .capnote { margin: 0 12px 6px; }
    .addq {
      all: unset; position: fixed; width: 30px; height: 30px; cursor: pointer; pointer-events: auto;
      display: grid; place-items: center; color: #fff; font: 600 18px/1 system-ui, sans-serif;
      background: ${ACCENT}; border: 2px solid #fff; border-radius: 15px 15px 15px 3px; box-shadow: 0 4px 14px rgba(0,0,0,.25);
    }
    .addq[hidden] { display: none; }
    .addq:focus-visible { outline: 2px solid #1e1e1e; outline-offset: 2px; }
    .dock {
      position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; gap: 2px; padding: 4px;
      background: #1e1e1e; border-radius: 999px; box-shadow: 0 8px 28px rgba(0,0,0,.28); pointer-events: auto;
    }
    .dock[hidden] { display: none; }
    .dock button { all: unset; cursor: pointer; width: 46px; height: 34px; border-radius: 999px; display: grid; place-items: center; color: #cfcfcf; }
    .dock button:hover { color: #fff; }
    .dock button[aria-pressed="true"] { background: ${ACCENT}; color: #fff; }
    .dock button:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
    .quote {
      margin: 0 0 8px; padding: 6px 10px; border-left: 3px solid ${ACCENT}; background: #F0F8FF; border-radius: 0 6px 6px 0;
      font-size: 12px; line-height: 1.45; color: #3d3d3d; max-height: 84px; overflow: auto; white-space: pre-wrap;
    }
    /* ---- Comentario 1.2: una sola caja, al lado del pin ---- */
    .pop { width: 320px; color: #16181D; border: 1.5px solid ${ACCENT}; border-radius: 14px; font-size: 15px; box-shadow: 0 4px 16px rgba(22,24,29,.14); }
    .pop.done { border-color: #6B7280; }
    .pop.remote { border-color: #6D4FE0; }
    .pop.thread { width: 320px; }
    .pop .composer { padding: 5px 6px 5px 16px; gap: 4px; }
    .pop .composer textarea { font-size: 15px; line-height: 22px; padding: 5px 0; color: #16181D; }
    .pop .composer textarea::placeholder, .sign-in::placeholder { color: #5A606B; opacity: 1; }
    .pop .composer.filled { padding: 5px 0 0; gap: 0; }
    .pop .composer.filled textarea { padding: 5px 16px; }
    .pop .composer.filled .tools { margin: 0; padding: 5px 6px 5px 8px; gap: 2px; border-top: 1px solid #E3E6EA; }
    .pop .composer .atts { padding: 4px 16px 10px; }
    .pop .tool { width: 32px; height: 32px; border-radius: 8px; color: #5A606B; }
    .pop .tool:hover { background: #F1F3F5; color: #16181D; }
    .pop .tool svg { width: 18px; height: 18px; }
    .pop .send { width: 32px; height: 32px; }
    .pop .send svg { width: 16px; height: 16px; }
    .pop .send[disabled] { background: #E6E8EB; color: #5A606B; }
    .pop .emojis { border-top: 1px solid #E3E6EA; }
    .shot-note { all: unset; margin-right: 6px; padding: 4px 6px; border-radius: 6px; font-size: 13px; color: #5A606B; cursor: pointer; }
    .shot-note[hidden] { display: none; }
    .shot-note:hover, .shot-note[aria-pressed="true"] { background: #F1F3F5; color: #16181D; }
    .cita { margin: 10px 16px 0; font-size: 13px; line-height: 1.5; color: #5A606B; max-height: 80px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
    .sign { margin: 5px 16px 0; padding: 0; gap: 6px; background: none; border: 0; border-radius: 0; font-size: 13px; color: #5A606B; }
    .sign:focus-within { box-shadow: none; }
    .sign-in { height: 32px; padding: 0; font-size: 14px; }
    .th-head { flex: none; display: flex; align-items: center; gap: 4px; min-height: 42px; box-sizing: border-box; padding: 5px 6px 5px 16px; }
    .pop .name { min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pop .time { flex: 1; min-width: 0; font-size: 13px; color: #5A606B; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pop .icon { flex: none; width: 32px; height: 32px; border-radius: 8px; color: #5A606B; }
    .pop .icon:hover, .pop .icon[aria-expanded="true"] { background: #EEF1F4; color: #16181D; }
    .pop .icon.res { color: ${ACCENT}; }
    .pop .icon.res.on { background: #DCEBFB; }
    .sh-split { position: relative; display: inline-flex; align-items: stretch; box-sizing: border-box; height: 28px; margin: 0 2px; border: 1px solid #C9E2F8; border-radius: 8px; background: #EBF5FF; color: #0A6FC0; flex: none; }
    .sh-split button { all: unset; display: inline-flex; align-items: center; cursor: pointer; color: inherit; }
    .sh-split .sh-main { gap: 5px; padding: 0 9px 0 8px; font-size: 12px; font-weight: 600; white-space: nowrap; border-radius: 7px 0 0 7px; }
    .sh-split svg { width: 14px; height: 14px; flex: none; }
    .sh-split .sh-more { width: 22px; justify-content: center; border-left: 1px solid #C9E2F8; border-radius: 0 7px 7px 0; }
    .sh-split button:hover, .sh-split .sh-more[aria-expanded="true"] { background: #DCEEFF; }
    .sh-split button:focus-visible { outline: 2px solid #0A6FC0; outline-offset: -2px; border-radius: 7px; }
    .sh-split.on { background: #fff; border-color: #E4E3DF; color: #16181D; }
    .sh-split.on .sh-more { border-left-color: #E4E3DF; }
    .sh-split.on .sh-main svg { color: #1E8E5A; }
    .sh-split.on button:hover, .sh-split.on .sh-more[aria-expanded="true"] { background: #F4F3F0; }
    .sh-split::after { content: attr(data-tip); position: absolute; top: calc(100% + 8px); right: -30px; padding: 7px 10px; border-radius: 8px; background: #0A6FC0; color: #fff; font-size: 12px; font-weight: 600; line-height: 1.3; white-space: nowrap; pointer-events: none; opacity: 0; transform: translateY(-3px); transition: opacity .2s, transform .2s; z-index: 6; box-shadow: 0 6px 18px rgba(10,111,192,.28); }
    .sh-split::before { content: ""; position: absolute; top: calc(100% + 3px); left: 40px; border: 6px solid transparent; border-top: 0; border-bottom-color: #0A6FC0; opacity: 0; transition: opacity .2s; z-index: 6; }
    .sh-split.tip-on::after, .sh-split.tip-on::before { opacity: 1; transform: none; }
    .sh-split.tip-on { animation: sh-pulse 1.6s ease-out 2; }
    @keyframes sh-pulse { 0% { box-shadow: 0 0 0 0 rgba(10,111,192,.45); } 100% { box-shadow: 0 0 0 10px rgba(10,111,192,0); } }
    @media (prefers-reduced-motion: reduce) { .sh-split::after, .sh-split::before { transition: none; } .sh-split.tip-on { animation: none; } }
    .pop.thread .list { display: flex; flex-direction: column; gap: 10px; padding: 0 6px 10px 16px; min-height: 0; }
    .pop.thread .cita { margin: 0 10px 0 0; }
    .pop.thread .c { display: flex; flex-direction: column; gap: 6px; padding: 0; }
    .pop.thread .c > * { margin-right: 10px; }
    .pop.thread .who { min-height: 28px; gap: 6px; margin-right: 0; }
    .pop.thread .who .icon { width: 28px; height: 28px; opacity: 0; }
    .pop.thread .c:hover .who .icon, .pop.thread .who .icon:focus-visible, .pop.thread .who .icon[aria-expanded="true"] { opacity: 1; }
    @media (hover: none) { .pop.thread .who .icon { opacity: 1; } }
    .pop.thread .text { padding: 0; font-size: 15px; line-height: 1.45; color: #16181D; overflow-wrap: anywhere; }
    .pop.thread .who + .text { margin-top: -6px; }
    .pop .edited { font-size: 13px; color: #5A606B; }
    .pop.thread .imgs { padding: 0; }
    .pop.thread .tchip, .pop.thread .schip { margin: 0 6px 0 0; padding: 2px 8px; border: 0; font-size: 12px; font-weight: 500; }
    .det dl { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 4px 8px; margin: 0; font-size: 13px; line-height: 1.5; }
    .det dt { color: #5A606B; }
    .det dd { margin: 0; }
    .pop .edit-box { display: block; width: 100%; box-sizing: border-box; min-height: 54px; padding: 5px 0; border: 0; border-radius: 0; font-size: 15px; line-height: 22px; background: transparent; color: #16181D; }
    .th-foot { flex: none; border-top: 1px solid #E3E6EA; }
    .th-row { display: flex; align-items: center; justify-content: flex-end; gap: 4px; padding: 5px 6px 5px 16px; }
    .th-row span { flex: 1; font-size: 13px; color: #5A606B; }
    .tbtn { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; height: 32px; padding: 0 14px; border-radius: 8px; font-size: 14px; font-weight: 600; color: #5A606B; cursor: pointer; }
    .tbtn:hover { background: #F1F3F5; }
    .tbtn.main { background: ${ACCENT}; color: #fff; }
    .pop.remote .tbtn.main { background: #6D4FE0; }
    .tbtn.main:hover { filter: brightness(1.08); }
    .tbtn:focus-visible, .shot-note:focus-visible, .pop .icon:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 1px; }
    .pop .menu { z-index: 5; width: 262px; box-sizing: border-box; padding: 6px; background: #fff; color: #16181D; border-radius: 12px; box-shadow: 0 0 0 1px rgba(22,24,29,.08), 0 8px 28px rgba(22,24,29,.16); }
    .pop .menu button { padding: 7px 10px; border-radius: 6px; font-size: 14px; line-height: 20px; }
    .pop .menu button:hover, .pop .menu button:focus-visible { background: #EEF1F4; }
    .pop .menu button:focus-visible, .pop .menu select:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: -2px; }
    .pop .menu button.danger { color: #B42318; }
    .pop .menu:focus { outline: none; }
    .menu hr { height: 1px; margin: 4px 0; border: 0; background: #E3E6EA; }
    .menu label { display: flex; align-items: center; justify-content: space-between; min-height: 34px; padding: 0 4px 0 10px; font-size: 14px; }
    .menu select { height: 28px; padding: 0 2px; border: 0; border-radius: 6px; background: transparent; font-size: 14px; color: #5A606B; cursor: pointer; }
    .toast { top: auto; bottom: 24px; }
    .pop .menu.who-list { width: auto; left: 10px; right: 10px; max-height: 208px; overflow: auto; }
    .pop .menu.who-list button { display: flex; align-items: baseline; gap: 6px; }
    .pop .menu.who-list button[aria-selected="true"] { background: #EEF1F4; }
    .who-list b { flex: none; max-width: 60%; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .who-list b:only-child { max-width: 100%; }
    .who-list span { min-width: 0; font-size: 13px; color: #5A606B; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .who-list p { margin: 0; padding: 7px 10px; font-size: 13px; line-height: 1.5; color: #5A606B; }
    .with { flex: none; margin: -6px 16px 8px; font-size: 13px; line-height: 1.5; color: #5A606B; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ext-note { flex: none; display: flex; align-items: flex-start; gap: 7px; margin: -4px 16px 8px; padding: 8px 10px; border-radius: 8px; background: #FFF6E5; border: 1px solid #EAD29B; color: #5E4210; font-size: 12px; line-height: 1.45; }
    .ext-note svg { flex: none; width: 14px; height: 14px; margin-top: 1px; }
    .at { color: #0A6FC0; font-weight: 600; }
    .unsent { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #B42318; }
    .unsent .tbtn { height: 28px; padding: 0 8px; font-size: 13px; color: #0A6FC0; }
    .toast button { all: unset; margin: -4px -6px -4px 12px; padding: 5px 10px; border-radius: 999px; background: #3A3E47; font-weight: 600; cursor: pointer; }
    .toast button:focus-visible { outline: 2px solid #fff; }
    .toast.show.undo { pointer-events: auto; }


  </style>
  <div class="overlay"></div>
  <div class="hls" aria-hidden="true"></div>
  <div class="layer"></div>
  <div class="popwrap"></div>
  <aside class="panel" aria-label="${L('Comentarios')}">
    <div class="p-head">
      <h2>${L('Comentarios')}</h2>
      <button class="icon" data-act="side" title="${L('Mover el panel al otro lado')}" aria-label="${L('Mover el panel al otro lado')}">${SIDE_SVG}</button>
      <button class="icon" data-act="collapse" title="${L('Plegar el panel para ver la página')}" aria-label="${L('Plegar el panel')}">${COLLAPSE_SVG}</button>
      <button class="icon" data-act="close-panel" title="${L('Salir del modo comentario (Esc)')}" aria-label="${L('Salir del modo comentario')}">${CLOSE_SVG_P}</button>
    </div>
    <div class="p-controls">
      <div class="seg" role="group" aria-label="${L('Qué comentarios mostrar')}">
        <button type="button" data-scope="page" aria-pressed="false">${L('Esta página ')}</button>
        <button type="button" data-scope="all" aria-pressed="true">${L('Todas las páginas')}</button>
      </div>
      <div class="p-search">
        <label>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5B6069" stroke-width="1.35" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5" stroke-linecap="round"/></svg>
          <input type="search" placeholder="${L('Buscar sitios, URLs o comentarios')}" aria-label="${L('Buscar sitios, URLs o comentarios')}">
        </label>
      </div>
      <div class="p-filters">
        <label class="p-filter"><input type="checkbox" data-act="resolved"> ${L('Mostrar resueltos')}</label>
        <button type="button" class="sort" data-act="sort" aria-label="${L('Ordenar')}">${SORT_SVG}<span>${L('Más recientes')}</span></button>
      </div>
    </div>
    <div class="p-list"></div>
    <div class="p-invite" hidden>
      <p class="inv-t">${L('Invitá a alguien a usar Coméntalo')}</p>
      <p class="inv-d"></p>
      <div class="inv-row">
        <button type="button" data-inv="copy">${COPY_SVG}<span>${L('Copiar')}</span></button>
        <button type="button" data-inv="wa">${WA_SVG}<span>WhatsApp</span></button>
        <button type="button" data-inv="mail">${MAIL_SVG}<span>${L('Mail')}</span></button>
      </div>
    </div>
    <div class="p-foot">
      <div class="keys"><kbd>${ALT}C</kbd> ${L('Comentar')} <kbd>${ALT}${SHIFT}C</kbd> ${L('Ocultar')} <kbd>Esc</kbd> ${L('Salir')}</div>
      <button type="button" class="inv-btn" data-act="invite" aria-expanded="false">${HEART_SVG}<span>${L('Invitar')}</span></button>
    </div>
  </aside>
  <button class="tab" type="button" aria-label="${L('Mostrar el panel de comentarios')}">${PANEL_SVG}<span>${L('Comentarios')}</span><span class="n">0</span></button>
  <div class="toast" role="status" aria-live="polite"></div>
  <div class="ss-back" hidden></div>
  <div class="ssheet" role="dialog" aria-modal="true" aria-labelledby="ss-t" hidden>
    <div class="ss-head"><span class="ss-ok" aria-hidden="true">${CHECK_SM_SVG}</span><div><p class="ss-t" id="ss-t"></p><p class="ss-d"></p></div>
      <button type="button" class="ss-x" data-ss="close" aria-label="${L('Cerrar')}">${CLOSE_SVG_P}</button></div>
    <p class="ss-q">${L('¿Cómo lo querés mandar?')}</p>
    <div class="ss-row">
      <button type="button" data-ss="wa">${WA_SVG}<span>${L('Por WhatsApp')}</span></button>
      <button type="button" data-ss="mail">${MAIL_SVG}<span>${L('Por mail')}</span></button>
      <button type="button" data-ss="copy">${COPY_SVG}<span>${L('Copiar link')}</span></button>
    </div>
  </div>
  ${IS_B ? `<button type="button" class="addq" hidden title="${L('Comentar')} (C)" aria-label="${L('Comentar el texto seleccionado')}"><span>+</span></button>
  <div class="dock" role="toolbar" aria-label="${L('Modo')}" hidden>
    <button type="button" data-tool="pointer" title="${L('Cursor: navegá y seleccioná texto para comentarlo')} (V)" aria-label="${L('Cursor')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3l14 7-6.2 1.8L10 18z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
    <button type="button" data-tool="comment" title="${L('Comentar: elegí un elemento de la página')} (C)" aria-label="${L('Comentar')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V12a8 8 0 1 1 8 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
  </div>` : ''}
  `;

  const overlay = root.querySelector('.overlay');
  const layer = root.querySelector('.layer');
  const popwrap = root.querySelector('.popwrap');
  const hls = root.querySelector('.hls');
  const dock = root.querySelector('.dock');
  const addq = root.querySelector('.addq');
  const panel = root.querySelector('.panel');
  const pList = root.querySelector('.p-list');
  const pSearch = root.querySelector('.p-search input');
  const pResolved = root.querySelector('[data-act="resolved"]');
  const toast = root.querySelector('.toast');
  // ---------- Hoja para mandar el link: WhatsApp, mail o copiar ----------
  const ssheet = root.querySelector('.ssheet');
  const ssBack = root.querySelector('.ss-back');
  ssBack.addEventListener('click', (e) => { e.stopPropagation(); closeSheet(); });
  let ssData = null, ssTimer = 0, ssAfter = null;
  function shareSheet(link, { count = 1, stale = false } = {}) {
    const host = location.hostname.replace(/^www\./, '');
    ssData = {
      link,
      text: count > 1 ? L('Te dejé {n} comentarios en {h}:', { n: count, h: host }) + ' ' + link : L('Te dejé un comentario en {h}:', { h: host }) + ' ' + link,
      subject: count > 1 ? L('Comentarios sobre {h}', { h: host }) : L('Comentario sobre {h}', { h: host }),
    };
    toast.classList.remove('show');
    ssheet.querySelector('.ss-t').textContent = L('Link copiado');
    ssheet.querySelector('.ss-d').textContent = stale ? L('No se pudieron subir los últimos cambios.') : count > 1 ? L('Cualquiera con el link ve todos los comentarios de esta página.') : L('Cualquiera con el link puede ver este comentario.');
    // El comentario se cierra: queda solo la hoja para mandar el link, en el centro
    state.openId = null; state.draft = null;
    ssBack.hidden = false; ssheet.hidden = false;
    requestAnimationFrame(() => { ssheet.classList.add('show'); ssBack.classList.add('show'); ssheet.querySelector('[data-ss="wa"]').focus({ preventScroll: true }); });
  }
  function armSheet() {}
  function closeSheet() {
    clearTimeout(ssTimer);
    if (ssheet.hidden) return;
    ssheet.classList.remove('show'); ssheet.hidden = true;
    ssBack.classList.remove('show'); ssBack.hidden = true;
    if (ssAfter) { const f = ssAfter; ssAfter = null; setTimeout(f, 400); }
  }
  ssheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); } });
  ssheet.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ss]'); if (!b || !ssData) return;
    e.stopPropagation();
    const k = b.dataset.ss;
    if (k === 'close') return closeSheet();
    if (k === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(ssData.text), '_blank', 'noopener');
    if (k === 'mail') window.open('mailto:?subject=' + encodeURIComponent(ssData.subject) + '&body=' + encodeURIComponent(ssData.text), '_blank', 'noopener');
    if (k === 'copy') { copyLink(ssData.link).then((ok) => { ssheet.querySelector('.ss-t').textContent = ok ? L('Link copiado otra vez') : ssData.link; }); }
    if (k !== 'copy') closeSheet();
  });
  const tab = root.querySelector('.tab');

  const SEND_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/></svg>';
  const NEXT_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 3.5l5 4.5-5 4.5M11.5 3.5v9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PREV_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5"/></svg>';
  const NEXT2_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>';
  const DOTS_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  const CHECK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9"/></svg>';
  const REOPEN_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';
  const IMAGE_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4.5 4"/></svg>';
  const REC_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/><circle cx="9.5" cy="12" r="2.2" fill="#E5484D" stroke="none"/></svg>';
  const CAMERA_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 8.5A2 2 0 0 1 6 6.5h1.8l1.4-2h5.6l1.4 2H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.4"/></svg>';
  const LINK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>';
  const EMPTY_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3d3d3d" stroke-width="1.5" stroke-linejoin="round"><path d="M3 21V11.5A8.5 8.5 0 0 1 11.5 3h1A8.5 8.5 0 0 1 12.5 20H4z"/></svg>';

  // Capa superior del navegador: así ninguna publicidad ni barra fija de la página tapa a Coméntalo
  try { host.setAttribute('popover', 'manual'); } catch (_) {}
  function raise() {
    try {
      if (!host.isConnected || typeof host.showPopover !== 'function') return;
      if (host.matches(':popover-open')) host.hidePopover();
      host.showPopover();
    } catch (_) {}
  }
  function mount() {
    if (!host.isConnected) {
      document.documentElement.appendChild(host);
      raise();
    }
  }
  mount();

  // ---------- Utilidades ----------
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function timeAgo(ts) {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return L('recién');
    const m = Math.round(s / 60);
    if (m < 60) return L('hace {n} min', { n: m });
    const h = Math.round(m / 60);
    if (h < 24) return L('hace {n} h', { n: h });
    return new Date(ts).toLocaleString(LANG === 'en' ? 'en-US' : 'es-AR', { dateStyle: 'short', timeStyle: 'short' });
  }

  function cssPath(el) {
    if (!el || el.nodeType !== 1) return 'body';
    const parts = [];
    while (el && el.nodeType === 1 && el !== document.documentElement) {
      if (el.id) {
        const sel = '#' + CSS.escape(el.id);
        try {
          if (document.querySelectorAll(sel).length === 1) {
            parts.unshift(sel);
            break;
          }
        } catch (_) {}
      }
      let part = el.localName;
      const parent = el.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter((c) => c.localName === el.localName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(el) + 1})`;
      }
      parts.unshift(part);
      el = parent;
    }
    return parts.join(' > ') || 'body';
  }

  function posOf(t) {
    let el = null;
    try {
      el = t.selector ? document.querySelector(t.selector) : null;
    } catch (_) {}
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) return { x: r.left + t.xPct * r.width, y: r.top + t.yPct * r.height };
    }
    return { x: t.pageX - window.scrollX, y: t.pageY - window.scrollY };
  }

  function findThread(id) {
    return state.threads.find((x) => x.id === id) || state.remote.find((x) => x.id === id);
  }

  // Adjuntos: data: URLs (guardados en el navegador) o links de comentalo.app (compartidos)
  function isVideo(src) {
    return /^data:video\//.test(src) || /\.(webm|mp4|mov)(\?|$)/i.test(src);
  }
  function mediaExt(src) {
    const m = src.match(/^data:(?:image|video)\/([a-z0-9+.-]+)/i) || src.match(/\.([a-z0-9]+)(\?|$)/i);
    const t = m ? m[1].toLowerCase() : 'webp';
    return { jpeg: 'jpg', quicktime: 'mov', 'svg+xml': 'svg' }[t] || t;
  }
  function mediaHTML(src, cls, label) {
    return isVideo(src)
      ? `<video class="${cls}" src="${src}" muted loop autoplay playsinline preload="metadata" aria-label="${label}"></video>`
      : `<img class="${cls}" src="${src}" alt="${label}">`;
  }

  function snippetOf(c) {
    if (!c) return '';
    if (c.text) return c.text;
    const all = c.images || [];
    const v = all.filter(isVideo).length;
    const i = all.length - v;
    if (v && !i) return v === 1 ? '🎬 Video' : `🎬 ${v} videos`;
    return all.length ? (all.length === 1 ? '📷 Imagen' : `📷 ${all.length} adjuntos`) : '';
  }

  function threadUrl(t) {
    return t.url || location.origin + location.pathname;
  }
  function prettyUrl(u) {
    try {
      const x = new URL(u);
      return (x.host + x.pathname + x.search).replace(/^www\./, '').replace(/\/$/, '');
    } catch (_) {
      return u;
    }
  }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  let toastTimer;
  toast.addEventListener('click', (e) => {
    if (!e.target.closest('[data-act="invite-open"]')) return;
    e.stopPropagation();
    toast.classList.remove('show');
    state.panelCollapsed = false; applyPanel();
    toggleInvite(true);
  });
  function showToast(html, ms) {
    toast.classList.remove('undo');
    toast.innerHTML = L(html);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    if (ms) toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
  }

  // ---------- Guardado ----------
  // Aviso con "Deshacer": se puede volver atrás durante unos segundos
  function showUndo(text, undo) {
    showToast(`<span>${esc(L(text))}</span><button type="button">${L('Deshacer')}</button>`, 6000);
    toast.classList.add('undo');
    const key = pageKey;
    toast.querySelector('button').addEventListener('click', () => {
      toast.classList.remove('show', 'undo');
      if (key === pageKey) undo();
    });
  }

  async function load() {
    try {
      const r = await chrome.storage.local.get(pageKey);
      state.threads = (r[pageKey] && r[pageKey].threads) || [];
    } catch (_) {
      state.threads = [];
    }
    loadedKey = pageKey;
    render();
    checkPendingFocus();
    checkSharedHash();
    checkPendingTeam();
    refreshTeam();
  }

  async function save() {
    lastSavedAt = Date.now();
    try {
      if (!state.threads.length) {
        await chrome.storage.local.remove(pageKey);
      } else {
        await chrome.storage.local.set({
          [pageKey]: {
            url: location.origin + location.pathname,
            title: document.title,
            updatedAt: lastSavedAt,
            threads: state.threads,
          },
        });
      }
    } catch (_) {
      showToast(L('No se pudo guardar. Recargá la página e intentá de nuevo.'), 3000);
    }
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.team) setTeam(changes.team.newValue);
    if (changes.teamInbox) refreshTeam();
    if (changes.pendingTeam && changes.pendingTeam.newValue) checkPendingTeam();
    if (changes[pageKey]) {
      const nv = changes[pageKey].newValue;
      if (nv && nv.updatedAt === lastSavedAt) return; // cambio propio
      state.threads = (nv && nv.threads) || [];
      if (state.openId && !state.threads.some((t) => t.id === state.openId)) state.openId = null;
      render();
    }
    if (changes.settings) {
      const { hl: oldHl, ...was } = changes.settings.oldValue || {};
      const { hl, ...now } = changes.settings.newValue || {};
      // Elegir tamaño o color del resaltador no redibuja nada: no se pierde lo que se está escribiendo
      if (hl && JSON.stringify(was) === JSON.stringify(now)) state.hl = hl;
      else applySettings(changes.settings.newValue);
    }
    if (state.mode && Object.keys(changes).some((k) => k.startsWith('page:') && k !== pageKey)) loadAllPages();
  });

  function applySettings(s) {
    state.showResolved = !!(s && s.showResolved);
    state.name = (s && s.name && s.name.trim()) || L('Vos');
    state.hasName = !!(s && s.name && s.name.trim());
    state.modeTipSeen = !!(s && s.modeTipSeen);
    state.shareTipSeen = !!(s && s.shareTipSeen);
    if (s && s.hl) state.hl = { size: HL_SIZES[s.hl.size] ? s.hl.size : 'm', color: HL_COLORS[s.hl.color] ? s.hl.color : 'yellow' };
    state.inviteTipSeen = !!(s && s.inviteTipSeen);
    state.panelLeft = !!(s && s.panelLeft);
    state.scope = s && s.scope === 'page' ? 'page' : 'all';
    state.sort = s && s.sort === 'oldest' ? 'oldest' : 'recent';
    applyPanel();
    pResolved.checked = state.showResolved;
    render();
  }
  chrome.storage.local.get('settings').then((r) => applySettings(r.settings)).catch(() => {});

  async function checkPendingFocus() {
    try {
      const { pendingFocus } = await chrome.storage.local.get('pendingFocus');
      if (pendingFocus && pendingFocus.key === pageKey) {
        await chrome.storage.local.remove('pendingFocus');
        focusThread(pendingFocus.id);
      }
    } catch (_) {}
  }

  function focusThread(id) {
    const t = findThread(id);
    if (!t) return;
    state.visible = true;
    let el = null;
    try {
      el = document.querySelector(t.selector);
    } catch (_) {}
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    else window.scrollTo({ top: t.pageY - window.innerHeight / 2, behavior: 'smooth' });
    state.draft = null;
    state.openId = id;
    render();
    setTimeout(layout, 400);
  }

  // ---------- Modo comentario ----------
  function setMode(on) {
    if (on && !state.mode) raise();
    state.mode = on;
    if (on) state.panelCollapsed = true; // siempre arranca plegado
    overlay.classList.toggle('on', on);
    applyPanel();
    if (IS_B) applyTool();
    if (on) {
      state.visible = true;
      loadAllPages();
      showToast(IS_B ? L('Hacé clic en un elemento o seleccioná un texto para comentarlo · <kbd>Esc</kbd> para salir') : L('Hacé clic donde quieras comentar · <kbd>Esc</kbd> para salir'), state.modeTipSeen || DEMO ? 2500 : 7000);
      if (!state.modeTipSeen && !DEMO) { state.modeTipSeen = true; saveSetting({ modeTipSeen: true }); }
      tell('mode');
    } else {
      clearTimeout(toastTimer);
      toast.classList.remove('show');
    }
    render();
  }

  overlay.addEventListener('click', (e) => {
    if (state.draft && draftHasText()) {
      const ta = popwrap.querySelector('textarea');
      if (ta) ta.focus();
      return;
    }
    if (state.openId) {
      // Igual que Figma: el primer clic afuera cierra el hilo abierto
      state.openId = null;
      render();
      return;
    }
    const els = document.elementsFromPoint(e.clientX, e.clientY).filter((el) => el !== host);
    const el = els[0] || document.body;
    if (IS_B && el !== document.body && el !== document.documentElement) {
      startElementDraft(el, e.clientX, e.clientY);
      return;
    }
    const r = el.getBoundingClientRect();
    state.draft = {
      selector: cssPath(el),
      xPct: r.width ? (e.clientX - r.left) / r.width : 0,
      yPct: r.height ? (e.clientY - r.top) / r.height : 0,
      pageX: e.clientX + window.scrollX,
      pageY: e.clientY + window.scrollY,
    };
    render();
  });

  function draftHasText() {
    const ta = popwrap.querySelector('.pop.new textarea');
    return !!(ta && ta.value.trim());
  }

  // Hay una respuesta o una edición a medio escribir: no se cierra con un clic afuera
  function replyPending() {
    const ta = popwrap.querySelector('.pop.thread textarea');
    const busy = !!(ta && (state.editing || ta.value.trim() || popwrap.querySelector('.pop.thread .att')));
    if (busy) ta.focus();
    return busy;
  }

  function closeAll() {
    state.editing = null;
    state.draft = null;
    state.openId = null;
    render();
  }

  // ---------- Panel lateral ----------
  function panelWidth() {
    return state.mode && !state.panelCollapsed ? 320 : 0;
  }

  function applyPanel() {
    panel.classList.toggle('open', state.mode);
    panel.classList.toggle('collapsed', state.panelCollapsed);
    panel.classList.toggle('left', state.panelLeft);
    tab.classList.toggle('left', state.panelLeft);
    tab.classList.toggle('show', state.mode && state.panelCollapsed);
    tab.querySelector('.n').textContent = state.threads.filter((t) => !t.resolved).length;
    if (typeof layout === 'function') layout();
  }

  // Avisa a la página de bienvenida de comentalo.app cómo va la práctica
  const ON_SITE = /^(comentalo\.app|comentalo\.netlify\.app)$/.test(location.hostname) && window === window.top;
  function tell(type, extra) {
    if (!ON_SITE || DEMO) return;
    try { window.postMessage({ source: 'comentalo-ext', type, ...(extra || {}) }, location.origin); } catch (_) {}
  }

  // De a uno: dos ajustes guardados a la vez no se pisan
  let settingQueue = Promise.resolve();
  function saveSetting(patch) {
    settingQueue = settingQueue.then(async () => {
      const { settings = {} } = await chrome.storage.local.get('settings');
      await chrome.storage.local.set({ settings: { ...settings, ...patch } });
    }).catch(() => {});
    return settingQueue;
  }

  root.querySelector('[data-act="collapse"]').addEventListener('click', () => {
    state.panelCollapsed = true;
    applyPanel();
    tab.focus();
  });
  tab.addEventListener('click', () => {
    state.panelCollapsed = false;
    applyPanel();
    tell('panel');
  });
  // ---------- Invitar a alguien (con el nombre de la persona) ----------
  const invBtn = root.querySelector('[data-act="invite"]');
  const invBox = root.querySelector('.p-invite');
  function inviteData(medium) {
    const name = state.hasName ? state.name : '';
    const url = `https://comentalo.app/?${name ? 'de=' + encodeURIComponent(name) + '&' : ''}utm_source=invite&utm_medium=${medium}&utm_campaign=invite`;
    const subject = name ? L('{n} te invita a usar Coméntalo').replace('{n}', name) : L('Te invitan a usar Coméntalo');
    const body = L('¡Hola! Uso Coméntalo para dejar comentarios sobre cualquier web: marcás un texto o un botón, escribís y compartís el link. Es gratis para Chrome.') + '\n\n' + L('Probalo acá:') + ' ' + url + (name ? '\n\n' + name : '');
    return { name, url, subject, body };
  }
  function paintInvite() {
    const { name } = inviteData('x');
    invBox.querySelector('.inv-d').textContent = name
      ? L('Le llega con tu nombre: “{n} te invita a usar Coméntalo”.').replace('{n}', name)
      : L('Firmá tus comentarios para que sepan quién invita.');
  }
  async function toggleInvite(open) {
    const show = open == null ? invBox.hidden : open;
    if (show && !state.hasName) { await ensureName(); }
    invBox.hidden = !show;
    invBtn.setAttribute('aria-expanded', String(show));
    invBtn.classList.toggle('on', show);
    if (show) paintInvite();
  }
  invBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleInvite(); });
  invBox.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-inv]');
    if (!b) return;
    e.stopPropagation();
    const kind = b.dataset.inv;
    const d = inviteData(kind === 'copy' ? 'copy' : kind === 'wa' ? 'whatsapp' : 'email');
    if (kind === 'copy') {
      copyText(d.body, L('Invitación copiada · Pegala donde quieras'));
    } else if (kind === 'wa') {
      window.open('https://wa.me/?text=' + encodeURIComponent(d.body), '_blank', 'noopener');
    } else {
      window.open('mailto:?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(d.body), '_blank', 'noopener');
    }
  });

  root.querySelector('[data-act="side"]').addEventListener('click', () => {
    state.panelLeft = !state.panelLeft;
    applyPanel();
    saveSetting({ panelLeft: state.panelLeft });
  });

  pSearch.addEventListener('input', () => {
    state.search = pSearch.value;
    renderPanel();
  });
  ['keydown', 'keyup', 'keypress'].forEach((ev) =>
    pSearch.addEventListener(ev, (e) => {
      e.stopPropagation();
      if (ev === 'keydown' && e.key === 'Escape') pSearch.blur();
    })
  );
  root.querySelectorAll('[data-scope]').forEach((b) =>
    b.addEventListener('click', () => {
      state.scope = b.dataset.scope;
      saveSetting({ scope: state.scope });
      renderPanel();
    })
  );
  root.querySelector('[data-act="sort"]').addEventListener('click', () => {
    state.sort = state.sort === 'recent' ? 'oldest' : 'recent';
    saveSetting({ sort: state.sort });
    renderPanel();
  });
  pResolved.addEventListener('change', async () => {
    try {
      const { settings = {} } = await chrome.storage.local.get('settings');
      await chrome.storage.local.set({ settings: { ...settings, showResolved: pResolved.checked } });
    } catch (_) {
      applySettings({ showResolved: pResolved.checked });
    }
  });

  let allPages = [];
  async function loadAllPages() {
    try {
      const all = await chrome.storage.local.get(null);
      allPages = Object.entries(all)
        .filter(([k, v]) => k.startsWith('page:') && v && Array.isArray(v.threads))
        .map(([key, v]) => ({ key, ...v }));
    } catch (_) {
      allPages = [];
    }
    renderPanel();
  }

  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ''); } catch (_) { return u; }
  }
  function pathOf(u) {
    try { const x = new URL(u); return (x.pathname + x.search) || '/'; } catch (_) { return ''; }
  }
  const plural = (n, one, many) => L(n === 1 ? one : many, { n });

  function renderPanel() {
    if (!state.mode) return;
    // Controles
    root.querySelectorAll('[data-scope]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scope === state.scope)));
    const sortBtn = root.querySelector('[data-act="sort"] span');
    if (sortBtn) sortBtn.textContent = state.sort === 'recent' ? L('Más recientes') : L('Más antiguos');

    const q = state.search.trim().toLowerCase();
    const last = (t) => { const c = t.comments[t.comments.length - 1]; return (c && c.createdAt) || t.createdAt || 0; };
    const dir = state.sort === 'recent' ? -1 : 1;

    // Esta página (con los datos en vivo) y, si corresponde, el resto
    const current = { key: pageKey, url: location.origin + location.pathname, title: document.title, threads: state.threads, here: true };
    const pages = [current];
    if (state.scope === 'all') pages.push(...allPages.filter((p) => p.key !== pageKey));

    // Filtrar comentarios de cada página
    const shown = [];
    for (const p of pages) {
      const pageHit = q && [hostOf(p.url), p.url, p.title || ''].some((x) => x.toLowerCase().includes(q));
      const items = p.threads
        .filter((t) => (state.showResolved || !t.resolved) && (!q || pageHit || t.comments.some((c) => (c.text || '').toLowerCase().includes(q))))
        .sort((a, b) => dir * (last(a) - last(b)));
      if (!items.length) continue;
      shown.push({ ...p, host: hostOf(p.url), items, activity: Math.max(...items.map(last)) });
    }

    // Agrupar por sitio: el sitio actual primero
    const sites = new Map();
    for (const p of shown) {
      if (!sites.has(p.host)) sites.set(p.host, { host: p.host, pages: [], activity: 0, here: false });
      const st = sites.get(p.host);
      st.pages.push(p);
      st.activity = Math.max(st.activity, p.activity);
      if (p.here) st.here = true;
    }
    const siteList = [...sites.values()].sort((a, b) => (b.here - a.here) || dir * (a.activity - b.activity));
    siteList.forEach((st) => st.pages.sort((a, b) => ((b.here ? 1 : 0) - (a.here ? 1 : 0)) || dir * (a.activity - b.activity)));
    const total = shown.reduce((n, p) => n + p.items.length, 0);

    if (!total) {
      pList.innerHTML = q
        ? `<div class="empty">${L('No hay comentarios que coincidan con “{q}”.', { q: esc(state.search) })}</div>`
        : `<div class="empty">${EMPTY_SVG}<span>${L('Dejá feedback, una pregunta o una nota para vos. Hacé clic en cualquier parte de la página para comentar.')}</span></div>`;
      return;
    }

    const sum = state.scope === 'all'
      ? `<div class="p-sum"><h3>${L('Sitios y páginas')}</h3><span>${plural(siteList.length, '{n} sitio', '{n} sitios')} · ${plural(shown.length, '{n} página', '{n} páginas')}</span></div>`
      : `<div class="p-sum"><h3>${L('Esta página ')}</h3><span>${plural(total, '{n} comentario', '{n} comentarios')}</span></div>`;

    const rowHtml = (p, t) => {
      const first = snippetOf(t.comments[0]);
      const replies = t.comments.length - 1;
      return `<button class="row${t.resolved ? ' resolved' : ''}" data-key="${esc(p.key)}" data-id="${t.id}" data-url="${esc(t.url || p.url)}">
        <span class="num">${t.n}</span>
        <span class="body">
          <span class="snippet">${esc(first)}</span>
          <span class="sub">${t.type ? `<span class="tchip t-${t.type}">${typeLabel(t.type)}</span>` : ''}${statusOf(t) !== 'open' ? `<span class="schip s-${statusOf(t)}">${statusLabel(statusOf(t))}</span>` : ''}${timeAgo(last(t))}${replies ? ` · ${replies} ${replies === 1 ? L('respuesta') : L('respuestas')}` : ''}</span>
        </span>
      </button>`;
    };

    let html = sum;
    for (const st of siteList) {
      const sOpen = !state.closed.has('site:' + st.host);
      const sid = 'site-' + st.host.replace(/[^a-z0-9]/gi, '-');
      html += `<section class="site">
        <button type="button" class="site-h" data-toggle="${esc('site:' + st.host)}" aria-expanded="${sOpen}" aria-controls="${sid}" aria-label="${esc(L('Mostrar u ocultar {x}', { x: st.host }))}">
          ${GLOBE_SVG}<span class="nm">${esc(st.host)}</span><span class="ct">${plural(st.pages.length, '{n} página', '{n} páginas')}</span><span class="chev">${DOWN_SVG}</span>
        </button>
        <div class="site-b" id="${sid}"${sOpen ? '' : ' hidden'}>`;
      for (const p of st.pages) {
        const pOpen = !state.closed.has('page:' + p.key);
        const title = p.here ? L('Página actual') : p.title || pathOf(p.url);
        html += `<div class="pg${p.here ? ' here' : ''}">
          <div class="pg-h">
            <div class="pg-ctx">
              <span class="doc">${DOC_SVG}</span>
              <span class="pg-tt">${p.here ? `<b>${esc(title)}</b>` : `<a href="${esc(p.url)}" target="_blank" rel="noopener" title="${L('Abrir {u}', { u: esc(p.url) })}"><b>${esc(title)}</b></a>`}<span class="path">${esc(pathOf(p.url))}</span></span>
              <span class="cnt">${p.items.length}</span>
              <button type="button" class="chev-btn" data-toggle="${esc('page:' + p.key)}" aria-expanded="${pOpen}" aria-label="${esc(L('Mostrar u ocultar {x}', { x: title }))}"><span class="chev">${DOWN_SVG}</span></button>
            </div>
            ${p.here && state.threads.length ? `<div class="pg-acts">${DEMO ? '' : `<button type="button" class="pg-btn share" data-share-page title="${L('Compartir todos los comentarios de esta página')}">${LINK_SVG}${L('Compartir')}</button>`}<button type="button" class="pg-btn" data-csv title="${L('Exportar los comentarios de esta página en CSV')}">${DL_SVG}${L('Exportar CSV')}</button></div>` : ''}
          </div>
          <div class="pg-rows"${pOpen ? '' : ' hidden'}>${p.items.map((t) => rowHtml(p, t)).join('')}</div>
        </div>`;
      }
      html += `</div></section>`;
    }
    pList.innerHTML = html;
    const sp = pList.querySelector('[data-share-page]');
    if (sp) sp.addEventListener('click', (e) => { e.stopPropagation(); sharePage(); });
    const cb = pList.querySelector('[data-csv]');
    if (cb) cb.addEventListener('click', (e) => { e.stopPropagation(); exportCSV(); });
    pList.querySelectorAll('[data-toggle]').forEach((b) =>
      b.addEventListener('click', () => {
        const k = b.dataset.toggle;
        if (state.closed.has(k)) state.closed.delete(k); else state.closed.add(k);
        renderPanel();
        const again = [...pList.querySelectorAll('[data-toggle]')].find((x) => x.dataset.toggle === k);
        if (again) again.focus();
      })
    );
    pList.querySelectorAll('.row').forEach((row) =>
      row.addEventListener('click', async () => {
        if (row.dataset.key === pageKey) return focusThread(row.dataset.id);
        try {
          await chrome.storage.local.set({ pendingFocus: { key: row.dataset.key, id: row.dataset.id } });
        } catch (_) {}
        window.open(row.dataset.url, '_blank', 'noopener');
      })
    );
  }

  // ---------- Atajos ----------
  function isTyping(e) {
    const t = e.composedPath()[0];
    if (!t || !t.tagName) return false;
    const tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }

  window.addEventListener(
    'keydown',
    (e) => {
      const cmd = shortcutOf(e);
      if (cmd) {
        // Funciona aunque estés escribiendo (en Mac Option+C escribiría "ç")
        e.preventDefault();
        e.stopPropagation();
        if (cmd === 'toggleVisible') toggleVisible();
        else setMode(!state.mode);
        return;
      }
      if (state.recording || state.selecting || state.annotating) return;
      if (e.key === 'Escape' && state.lightbox) {
        e.stopPropagation();
        closeLightbox();
        return;
      }
      if (e.key === 'Escape' && !ssheet.hidden) {
        e.stopPropagation();
        closeSheet();
        return;
      }
      if (e.key !== 'Escape' || isTyping(e)) return;
      if (state.menu) {
        e.stopPropagation();
        closeMenu();
      } else if (state.mode || state.draft || state.openId) {
        e.stopPropagation();
        if (state.draft || state.openId) closeAll();
        else setMode(false);
      }
    },
    true
  );

  function toggleVisible() {
    state.visible = !state.visible;
    if (!state.visible) {
      state.draft = null;
      state.openId = null;
      if (state.mode) setMode(false);
    }
    showToast(
      state.visible ? L('Comentarios visibles') : L('Comentarios ocultos · <kbd>{k}</kbd> para mostrarlos', { k: `${ALT}${SHIFT}C` }),
      1800
    );
    render();
  }

  // ---------- Render ----------
  function render() {
    mount();
    layer.classList.toggle('hidden', !state.visible);
    layer.innerHTML = '';

    for (const t of [...state.threads, ...state.remote]) {
      if (t.resolved && !state.showResolved && t.id !== state.openId && !t.remote) continue;
      const b = document.createElement('button');
      b.className = 'pin' + (t.resolved ? ' resolved' : '') + (t.remote ? ' remote' : '') + (t.id === state.openId ? ' active' : '');
      b.dataset.id = t.id;
      b.textContent = t.n;
      b.title = snippetOf(t.comments[0]).slice(0, 80);
      b.setAttribute('aria-label', `${L('Comentario')} ${t.n}`);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.draft && draftHasText()) return;
        state.draft = null;
        state.editing = null;
        state.openId = state.openId === t.id ? null : t.id;
        render();
      });
      layer.appendChild(b);
    }

    if (state.draft) {
      const d = document.createElement('div');
      d.className = 'pin draft';
      d.dataset.draft = '1';
      layer.appendChild(d);
    }

    renderPopover();
    renderPanel();
    tab.querySelector('.n').textContent = state.threads.filter((t) => !t.resolved).length;
    layout();
  }

  const SMILE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.3 2.200 2 3.500 2s2.500-.7 3.500-2M9 9.500v.5M15 9.500v.5"/></svg>';

  // En reposo es una línea (texto y enviar); con la primera letra se despliega la barra
  function composerHTML(placeholder, label) {
    const pick = L(IS_MAC ? 'Adjuntar imagen, GIF o video (también podés pegar con ⌘V)' : 'Adjuntar imagen, GIF o video (también podés pegar con Ctrl+V)');
    return `
      <div class="composer">
        <textarea rows="1" placeholder="${placeholder}" aria-label="${label}"></textarea>
        <button class="send" disabled aria-label="${L('Enviar')}">${SEND_SVG}</button>
        <div class="atts" hidden></div>
        <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden>
        <div class="tools">
          <button class="tool" data-act="emoji" title="${L('Emoji')}" aria-label="${L('Agregar emoji')}" aria-expanded="false">${SMILE_SVG}</button>
          <button class="tool" data-act="shot" title="${L('Capturar la pantalla')}" aria-label="${L('Adjuntar captura de la pantalla')}">${CAMERA_SVG}</button>
          <button class="tool" data-act="rec" title="${L('Grabar un video corto de la pestaña (hasta 15 s)')}" aria-label="${L('Grabar un video corto de la pestaña')}">${REC_SVG}</button>
          <button class="tool" data-act="pick" title="${pick}" aria-label="${L('Adjuntar imagen, GIF o video')}">${IMAGE_SVG}</button>
          <span class="spacer"></span>
          <button type="button" class="shot-note" data-act="auto" aria-pressed="false" title="${L('Ver la captura del elemento que va con el comentario')}" hidden>${L('Con captura')}</button>
          <button class="send" disabled aria-label="${L('Enviar')}">${SEND_SVG}</button>
        </div>
      </div>`;
  }

  function renderPopover() {
    state.menu = null;
    // Lo que se estaba respondiendo no se pierde si el hilo se vuelve a dibujar
    const oldPop = popwrap.querySelector('.pop.thread');
    const oldTa = oldPop && oldPop.querySelector('.composer textarea');
    const keepReply = oldTa && oldPop.dataset.id === state.openId ? oldTa.value : '';
    // Si se redibuja porque llegó una respuesta, no se lleva el foco de lo que estés haciendo en la página
    const grabFocus = !quiet || (oldTa && root.activeElement === oldTa);
    popwrap.innerHTML = '';
    if (!state.visible) return;

    if (state.draft) {
      const pop = document.createElement('div');
      pop.className = 'pop new';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', L('Nuevo comentario'));
      pop.innerHTML = composerHTML(L('Agregá un comentario'), L('Nuevo comentario'));
      if (state.draft.quote) pop.insertAdjacentHTML('afterbegin', `<blockquote class="cita">“${esc(state.draft.quote.text)}”</blockquote>`);
      if (!state.hasName && !DEMO) pop.querySelector('.composer').insertAdjacentHTML('beforebegin', `<label class="sign"><span class="sign-l">${L('Firmá como')}</span><input type="text" class="sign-in" maxlength="60" autocomplete="name" placeholder="${L('Tu nombre')}" aria-label="${L('Tu nombre en los comentarios')}"></label>`);
      popwrap.appendChild(pop);
      const signIn = pop.querySelector('.sign-in');
      if (signIn) {
        signIn.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') { e.preventDefault(); const ta = pop.querySelector('textarea'); if (ta) ta.focus(); }
        });
      }
      wireCompose(pop, (text, images, mentions) => {
        const typed = signIn && signIn.value.trim();
        if (typed) { state.name = typed.slice(0, 60); state.hasName = true; }
        const n = state.threads.reduce((m, t) => Math.max(m, t.n), 0) + 1;
        const { preImages, hasAuto, wantShot, ...draftData } = state.draft;
        state.threads.push({
          id: uid(),
          n,
          ...draftData,
          shot: !!hasAuto, // la primera imagen es la captura automática del elemento
          url: location.href.split('#')[0],
          resolved: false,
          createdAt: Date.now(),
          comments: [{ id: uid(), author: state.name, text, ...(images.length ? { images } : {}), createdAt: Date.now(), env: envNow(), ...(mentions.length ? { unsent: mentions } : {}) }],
        });
        state.draft = null;
        state.openId = null;
        const fresh = state.threads[state.threads.length - 1];
        tell('comment', { kind: fresh.quote ? 'quote' : fresh.targetLabel ? 'element' : 'point' });
        // La primera vez: se queda abierto y señala el botón Compartir
        if (!state.shareTipSeen && !DEMO && !mentions.length) {
          state.shareTipSeen = true;
          saveSetting({ shareTipSeen: true });
          state.openId = fresh.id;
          shareTipUntil = Date.now() + 7000;
          setTimeout(() => root.querySelectorAll('.sh-split.tip-on').forEach((x) => x.classList.remove('tip-on')), 7000);
        }
        if (typed) setName(typed); else save();
        render();
        const shot = wantShot && !hasAuto ? attachShot(fresh) : null;
        if (mentions.length) Promise.resolve(shot).catch(() => {}).then(() => pushTeam(fresh.id));
      }, closeAll);
      return;
    }

    const t = findThread(state.openId);
    openedTeam(t);
    if (!t) return;

    const pop = document.createElement('div');
    pop.className = 'pop thread' + (t.remote ? ' remote' : t.resolved ? ' done' : '');
    pop.dataset.id = t.id;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', `${L('Comentario')} ${t.n}`);
    const st = statusOf(t);
    const first = t.comments[0] || {};
    const autoShot = (t.shot === undefined ? !!t.targetLabel : t.shot) && (first.images || [])[0];
    const dots = (attrs) => `<button class="icon" ${attrs} title="${L('Más opciones')}" aria-label="${L('Más opciones')}" aria-haspopup="true" aria-expanded="false">${DOTS_SVG}</button>`;
    const envHTML = (c) => {
      const env = c.env;
      if (!env || !state.details.has(c.id)) return '';
      return `<div class="det"><dl>
        ${env.os ? `<dt>${L('Sistema')}</dt><dd>${esc(env.os)}</dd>` : ''}
        ${env.browser ? `<dt>${L('Navegador')}</dt><dd>${esc(env.browser)}</dd>` : ''}
        ${env.vw ? `<dt>${L('Ventana')}</dt><dd>${esc(env.vw)} × ${esc(env.vh)}</dd>` : ''}
        ${env.sw ? `<dt>${L('Pantalla')}</dt><dd>${esc(env.sw)} × ${esc(env.sh)}${env.dpr && env.dpr !== 1 ? ` @${esc(env.dpr)}x` : ''}</dd>` : ''}
      </dl></div>`;
    };
    const mine = (c) => !t.team || !c.authorId || c.authorId === t.team.me;
    const commentHTML = (c, ci) => {
      const imgs = (c.images || []).map((src, i) => [src, i]).filter(([, i]) => !(ci === 0 && i === 0 && autoShot));
      const chips = ci === 0 && (t.type || st !== 'open')
        ? `<div>${t.type ? `<span class="tchip t-${esc(t.type)}">${typeLabel(t.type)}</span>` : ''}${st !== 'open' ? `<span class="schip s-${st}">${statusLabel(st)}</span>` : ''}</div>`
        : '';
      return `<div class="c" data-cid="${esc(c.id)}">
        ${ci ? `<div class="who"><span class="name">${esc(c.author || state.name)}</span><span class="time">${timeAgo(c.createdAt)}</span>${t.remote ? '' : dots(`data-menu="comment" data-cid="${esc(c.id)}"`)}</div>` : ''}
        ${state.editing === c.id
          ? `<textarea class="edit-box" rows="2" aria-label="${L('Editar comentario')}">${esc(c.text)}</textarea>`
          : c.text ? `<div class="text">${atHTML(c.text, t)}${c.editedAt ? ` <span class="edited">${L('(editado)')}</span>` : ''}</div>` : ''}
        ${imgs.length ? `<div class="imgs${imgs.length > 1 ? ' many' : ''}">${imgs.map(([src, i]) => `<button type="button" data-img="${esc(c.id)}:${i}" aria-label="${L('Ver en grande')}">${mediaHTML(src, '', L(isVideo(src) ? 'Video {n} del comentario' : 'Imagen {n} del comentario', { n: i + 1 }))}${isVideo(src) ? '<span class="play">▶</span>' : ''}</button>`).join('')}</div>` : ''}
        ${chips}${envHTML(c)}
        ${c.unsent && c.failed ? `<div class="unsent"><span>${L('Sin enviar')}</span><button type="button" class="tbtn" data-act="resend">${L('Reintentar')}</button></div>` : ''}
      </div>`;
    };
    const quoteLost = t.quote && !quoteRange(t.id, t.quote);
    pop.innerHTML = `
      <div class="th-head">
        <span class="name">${esc(first.author || state.name)}</span><span class="time">${timeAgo(first.createdAt || t.createdAt)}</span>
        ${t.remote
          ? dots('data-menu="thread"')
          : `<span class="sh-split${t.share ? ' on' : ''}${Date.now() < shareTipUntil && !t.share ? ' tip-on' : ''}" data-tip="${L('Copiá el link y mandáselo a quien quieras')}"><button type="button" class="sh-main" data-act="share" title="${t.share ? L('Ya está compartido. Tocá para copiar el link otra vez') : L('Copiar link para compartir')}">${t.share ? CHECK_SM_SVG : LINK_SVG}<span>${t.share ? L('Compartido') : L('Compartir')}</span></button><button type="button" class="sh-more" data-menu="thread" title="${L('Más opciones')}" aria-label="${L('Más opciones')}" aria-haspopup="true" aria-expanded="false">${DOWN_SVG}</button></span>`}
        ${t.remote ? '' : `<button class="icon res${t.resolved ? ' on' : ''}" data-act="resolve" title="${t.resolved ? L('Reabrir') : L('Resolver')}" aria-label="${t.resolved ? L('Reabrir') : L('Resolver')}">${CHECK_SM_SVG}</button>`}
      </div>
      ${t.team ? `<div class="with" title="${esc(t.team.members.map((m) => m.email).join(', '))}">${esc(L('Vos y {n}', { n: othersOf(t) }))}</div>` : ''}
      ${t.remote && !t.team ? `<div class="ext-note" role="note">${SHIELD_SVG}<span>${esc(L('Lo compartió {a} con Coméntalo. No es un mensaje de {h}: desconfiá de pedidos de datos, pagos o llamados.', { a: first.author || L('alguien'), h: location.hostname.replace(/^www\./, '') }))}</span></div>` : ''}
      <div class="list">
        ${quoteLost ? `<blockquote class="cita">“${esc(t.quote.text)}”</blockquote>` : ''}
        ${t.comments.map(commentHTML).join('')}
      </div>
      ${t.remote
        ? `<div class="th-foot th-row"><span>${L('Solo lectura')}</span><button type="button" class="tbtn main" data-act="keep">${L('Guardar en los míos')}</button></div>`
        : state.editing
        ? `<div class="th-foot th-row"><button type="button" class="tbtn" data-act="edit-x">${L('Cancelar')}</button><button type="button" class="tbtn main" data-act="edit-ok">${L('Guardar')}</button></div>`
        : `<div class="th-foot">${composerHTML(L('Responder'), L('Escribir una respuesta'))}</div>${navHTML(t)}`}`;
    popwrap.appendChild(pop);

    const resolveBtn = pop.querySelector('[data-act="resolve"]');
    if (resolveBtn) resolveBtn.addEventListener('click', () => changeStatus(t, t.resolved ? 'open' : 'resolved'));
    pop.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const list = navList(t);
      const i = list.findIndex((x) => x.id === t.id);
      const to = list[(i + Number(b.dataset.nav) + list.length) % list.length];
      if (to && to.id !== t.id) focusThread(to.id);
    }));
    const shBtn = pop.querySelector('[data-act="share"]');
    if (shBtn) shBtn.addEventListener('click', (e) => { e.stopPropagation(); shareThread(t); });
    pop.querySelectorAll('[data-act="resend"]').forEach((b) => b.addEventListener('click', () => pushTeam(t.id)));
    const keepBtn = pop.querySelector('[data-act="keep"]');
    if (keepBtn) keepBtn.addEventListener('click', () => keepRemote(t));
    pop.querySelectorAll('[data-img]').forEach((b) =>
      b.addEventListener('click', () => {
        const [cid, i] = b.dataset.img.split(':');
        const c = t.comments.find((x) => x.id === cid);
        if (c && c.images && c.images[i]) openLightbox(c.images[i]);
      })
    );
    // Re-ubicar cuando cargan las imágenes
    pop.querySelectorAll('.imgs img, .imgs video').forEach((img) => img.addEventListener(img.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', () => {
      layout();
      const l = pop.querySelector('.list');
      if (l && !state.editing) l.scrollTop = l.scrollHeight;
    }));

    // Menús
    const detailsItem = (c) => (c.env ? [[L('Detalles técnicos'), () => {
      if (state.details.has(c.id)) state.details.delete(c.id); else state.details.add(c.id);
      render();
    }]] : []);
    pop.querySelectorAll('[data-menu]').forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.menu && state.menu.btn === btn) return closeMenu();
        const shot = autoShot ? [[L('Ver captura del elemento'), () => openLightbox(autoShot)]] : [];
        const address = [L('Copiar dirección de la página'), () => copyText(threadUrl(t), L('Dirección copiada'))];
        const edit = (id) => [L('Editar'), () => { state.editing = id; render(); }];
        const c = t.comments.find((x) => x.id === btn.dataset.cid);
        const items = btn.dataset.menu === 'comment'
          ? [...(mine(c) ? [edit(c.id)] : []), [L('Copiar texto'), () => copyText(c.text || '')], ...detailsItem(c), ...(mine(c) ? ['sep', [L('Borrar'), () => deleteComment(t, c.id), 'danger']] : [])]
          : t.remote
          ? [[L('Copiar link'), () => copyText(`${SHARE_BASE}/c/${t.remoteId}`, L('Link copiado'))], ...shot, ...detailsItem(first), address]
          : [
              { label: L('Estado'), value: st, options: STATUSES, set: (v) => changeStatus(t, v) },
              { label: L('Tipo'), value: t.type || '', options: TYPES, set: (v) => setType(t, v) },
              'sep',
              ...shot,
              ...detailsItem(first),
              address,
              [L('Mandar por WhatsApp o mail'), () => shareThread(t)],
              [L('Compartir todos los de esta página'), () => sharePage()],
              ...(t.share ? [[L('Dejar de compartir'), () => unshareThread(t)]] : []),
              'sep',
              ...(mine(first) ? [edit(first.id)] : []),
              [L('Copiar texto'), () => copyText(first.text || '')],
              [t.team && t.team.owner !== t.team.me ? L('Salir de esta conversación') : L('Borrar'), () => deleteThread(t), 'danger'],
            ];
        openMenu(pop, btn, items);
      })
    );

    // Edición en el lugar
    const editBox = pop.querySelector('.edit-box');
    if (editBox) {
      const c = t.comments.find((x) => x.id === state.editing);
      const stopEdit = () => { state.editing = null; render(); };
      const saveEdit = () => {
        const v = editBox.value.trim();
        if (v && c && v !== c.text) {
          c.text = v;
          c.editedAt = Date.now();
          save();
          syncShare(t);
          if (t.team && !c.unsent) teamChange(t.id, 'PATCH', `/comments/${c.id}`, { text: v });
        }
        stopEdit();
      };
      editBox.style.height = Math.max(54, editBox.scrollHeight) + 'px';
      editBox.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          saveEdit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          stopEdit();
        }
      });
      pop.querySelector('[data-act="edit-ok"]').addEventListener('click', saveEdit);
      pop.querySelector('[data-act="edit-x"]').addEventListener('click', stopEdit);
      ['keyup', 'keypress'].forEach((ev) => editBox.addEventListener(ev, (e) => e.stopPropagation()));
      editBox.addEventListener('input', () => {
        editBox.style.height = 'auto';
        editBox.style.height = Math.max(54, editBox.scrollHeight) + 'px';
        layout();
      });
      setTimeout(() => {
        editBox.focus();
        editBox.setSelectionRange(editBox.value.length, editBox.value.length);
      }, 0);
    }

    wireCompose(pop, (text, images, mentions) => {
      const sent = pop.querySelector('.composer textarea');
      if (sent) sent.value = '';
      t.comments.push({ id: uid(), author: state.name, text, ...(images.length ? { images } : {}), createdAt: Date.now(), env: envNow(), ...(t.team || mentions.length ? { unsent: mentions } : {}) });
      save();
      syncShare(t);
      render();
      if (t.team || mentions.length) pushTeam(t.id);
    }, closeAll, !state.editing && grabFocus);
    if (keepReply && pop.__setText) pop.__setText(keepReply);

    const list = pop.querySelector('.list');
    const target = state.editing && list.querySelector(`[data-cid="${state.editing}"]`);
    list.scrollTop = target ? target.offsetTop - list.offsetTop : list.scrollHeight;
  }

  // ---------- Equipos: menciones, respuestas y avisos ----------
  // Un hilo con t.team vive también en el servidor. Lo que se escribe se guarda primero acá
  // (marcado con unsent) y después se manda: si falla la conexión, no se pierde.
  const pulling = {};
  const pushing = {};
  const teamReady = (t) => state.team && (!t.team || t.team.me === state.team.user.id);
  const othersOf = (t) => t.team.members.filter((m) => m.id !== t.team.me).map((m) => m.name).join(', ');

  function setTeam(v) {
    const was = state.team && state.team.user.id;
    state.team = XTEAMS && v && v.user ? v : null;
    if (state.team && state.team.user.id !== was) refreshTeam();
  }

  async function teamApi(method, path, body) {
    const res = await chrome.runtime.sendMessage({ type: 'team', method, path, body });
    if (!res || (res.error && !res.status)) throw new Error((res && res.error) || L('No se pudo conectar. Revisá tu internet.'));
    if (res.status >= 400) {
      const err = new Error((res.data && res.data.error) || L('No se pudo conectar. Revisá tu internet.'));
      err.status = res.status;
      throw err;
    }
    return res.data;
  }

  // Cambia un hilo guardado, aunque mientras tanto se haya pasado a otra página
  async function editThread(key, id, fn) {
    if (key === pageKey && key === loadedKey) {
      const t = state.threads.find((x) => x.id === id);
      if (!t) return;
      if (fn(t) === null) state.threads = state.threads.filter((x) => x.id !== id);
      return save();
    }
    const page = (await chrome.storage.local.get(key))[key];
    const t = page && page.threads.find((x) => x.id === id);
    if (!t) return;
    if (fn(t) === null) page.threads = page.threads.filter((x) => x.id !== id);
    await chrome.storage.local.set({ [key]: { ...page, updatedAt: Date.now() } });
  }

  function applyTeam(t, d) {
    const had = new Set(d.comments.map((c) => c.id));
    t.comments = d.comments
      .map((c) => ({ ...c, images: c.images.map((src) => SHARE_BASE + src) }))
      .concat(t.comments.filter((c) => c.unsent && !had.has(c.id)));
    t.status = d.status;
    t.resolved = d.status === 'resolved';
    if (d.type) t.type = d.type; else delete t.type;
    t.team = { id: d.id, owner: d.ownerId, me: state.team.user.id, members: d.members, at: d.updatedAt };
  }

  // Redibuja sin interrumpir lo que se está escribiendo
  let quiet = false;
  function renderQuiet() {
    if (state.draft || state.editing || state.menu || popwrap.querySelector('.pop.thread .att, .pop.thread .who-list')) return;
    quiet = true;
    render();
    quiet = false;
  }

  function pushTeam(id) {
    pushing[id] = (pushing[id] || Promise.resolve()).then(() => pushTeamNow(id)).catch(() => {});
    return pushing[id];
  }
  async function pushTeamNow(id) {
    const key = pageKey;
    const t = state.threads.find((x) => x.id === id);
    if (!t || !t.comments.some((c) => c.unsent)) return;
    let sent = null;
    try {
      if (!teamReady(t)) throw new Error(L('Para mencionar personas, entrá desde el ícono de Coméntalo.'));
      const pack = async (c) => {
        const images = [];
        for (const src of c.images || []) {
          const path = await uploadMedia(t, src);
          if (path) images.push(path);
        }
        // En un comentario ajeno que guardaste, se aclara quién lo escribió
        const text = t.kept && c.author && c.author !== state.name ? `${c.author}: ${c.text || ''}` : c.text || '';
        return { id: c.id, text, images, createdAt: c.createdAt, env: c.env };
      };
      if (!t.team) {
        const mentions = [...new Set(t.comments.flatMap((c) => c.unsent || []))];
        const comments = [];
        for (const c of t.comments) comments.push(await pack(c));
        const { thread } = placeOf(t);
        sent = await teamApi('POST', '/threads', { thread: { ...thread, comments }, mentions });
      } else {
        for (const c of t.comments.filter((x) => x.unsent)) {
          sent = await teamApi('POST', `/threads/${t.team.id}/comments`, { comment: await pack(c), mentions: c.unsent });
        }
      }
      await editThread(key, id, (x) => applyTeam(x, sent));
      showToast(esc(L('Enviado a {n}', { n: sent.members.filter((m) => m.id !== state.team.user.id).map((m) => m.name).join(', ') })), 2200);
    } catch (err) {
      await editThread(key, id, (x) => { for (const c of x.comments) if (c.unsent) c.failed = true; });
      showToast(esc(err.message), 5000);
    }
    renderQuiet();
  }
  function placeOf(t) {
    return {
      thread: {
        url: threadUrl(t), title: document.title, selector: t.selector, xPct: t.xPct, yPct: t.yPct, pageX: t.pageX, pageY: t.pageY,
        status: statusOf(t), ...(t.type ? { type: t.type } : {}), ...(t.shot ? { shot: true } : {}),
        ...(t.quote && t.quote.text ? { quote: { text: t.quote.text, selector: t.quote.selector || '' } } : {}),
        ...(t.targetLabel ? { target: t.targetLabel } : {}),
      },
    };
  }

  // Editar, borrar una respuesta o cambiar el estado de un hilo compartido
  async function teamChange(id, method, path, body) {
    const key = pageKey;
    const t = state.threads.find((x) => x.id === id);
    if (!t || !teamReady(t)) return showToast(L('Para mencionar personas, entrá desde el ícono de Coméntalo.'), 4000);
    try {
      const d = await teamApi(method, `/threads/${t.team.id}${path}`, body);
      await editThread(key, id, (x) => applyTeam(x, d));
    } catch (_) {
      showToast(L('No se pudo guardar el cambio para los demás. Probá de nuevo.'), 4000);
      await pullTeam(t.team.id); // vuelve a mostrar lo que ven los demás
    }
    renderQuiet();
  }

  async function leaveTeam(t) {
    if (!teamReady(t)) return showToast(L('Para mencionar personas, entrá desde el ícono de Coméntalo.'), 4000);
    const owner = t.team.owner === t.team.me;
    if (!confirm(L(owner ? '¿Borrar este comentario para todos?' : '¿Salir de esta conversación? No vas a recibir más avisos.'))) return;
    const key = pageKey;
    try {
      await teamApi('DELETE', `/threads/${t.team.id}`);
    } catch (err) {
      if (err.status !== 404) return showToast(esc(err.message), 4000);
    }
    if (t.share) api('DELETE', `/api/c/${t.share.id}`, null, { 'x-comentalo-token': t.share.token }).catch(() => {});
    if (state.openId === t.id) state.openId = null;
    await editThread(key, t.id, () => null);
    render();
  }

  // Trae un hilo del servidor y lo deja guardado en esta página
  // (de a una lectura por hilo: dos a la vez lo agregarían repetido)
  function pullTeam(tid, read) {
    pulling[tid] = (pulling[tid] || Promise.resolve()).then(() => pullTeamNow(tid, read));
    return pulling[tid];
  }
  async function pullTeamNow(tid, read) {
    if (!state.team) return null;
    const key = pageKey;
    const find = () => state.threads.find((x) => x.team && x.team.id === tid);
    try {
      const d = await teamApi('GET', `/threads/${tid}${read ? '?read=1' : ''}`);
      if (key !== pageKey || key !== loadedKey) return null;
      let t = find();
      if (!t) {
        t = {
          id: uid(), n: state.threads.reduce((m, x) => Math.max(m, x.n), 0) + 1,
          ...d.pin, url: d.url, shot: !!d.shot, createdAt: d.createdAt, comments: [],
          ...(d.quote ? { quote: d.quote } : {}), ...(d.target ? { targetLabel: d.target } : {}),
        };
        state.threads.push(t);
      }
      applyTeam(t, d);
      await save();
      return t;
    } catch (err) {
      const t = find();
      if (err.status === 404 && t && t.team.me === state.team?.user.id && key === pageKey) {
        // Lo borró quien lo creó (o ya no participás)
        if (state.openId === t.id) state.openId = null;
        state.threads = state.threads.filter((x) => x !== t);
        await save();
      }
      if (read === 'show') showToast(esc(err.status === 404 ? L('Este comentario ya no está disponible.') : err.message), 4000);
      return null;
    }
  }

  // Al abrir un hilo compartido: se actualiza y se marca como leído
  let openedId = null;
  function openedTeam(t) {
    const id = t && t.team && teamReady(t) ? t.id : null;
    if (id === openedId) return;
    openedId = id;
    if (id) pullTeam(t.team.id, true).then(renderQuiet);
  }

  // Novedades de esta página: comentarios nuevos para vos y respuestas a los que ya tenés
  async function refreshTeam() {
    if (!state.team || loadedKey !== pageKey || document.visibilityState !== 'visible') return;
    let items = [];
    try { items = ((await chrome.storage.local.get('teamInbox')).teamInbox || {}).items || []; } catch (_) {}
    let changed = false;
    for (const it of items) {
      let here = false;
      try { here = keyFor(new URL(it.url)) === pageKey; } catch (_) {}
      if (!here) continue;
      const t = state.threads.find((x) => x.team && x.team.id === it.tid);
      if (t && t.team.at >= it.at) continue;
      const open = !!t && state.openId === t.id && state.visible;
      if (await pullTeam(it.tid, open)) changed = true;
    }
    if (changed) renderQuiet();
  }
  document.addEventListener('visibilitychange', refreshTeam);

  // Desde un aviso del popup: abrir ese hilo en esta página
  async function checkPendingTeam() {
    try {
      const { pendingTeam: p } = await chrome.storage.local.get('pendingTeam');
      if (!p || loadedKey !== pageKey || document.visibilityState !== 'visible') return;
      if (keyFor(new URL(p.url)) !== pageKey) return;
      await chrome.storage.local.remove('pendingTeam');
      if (Date.now() - p.at > 120000) return;
      if (!state.team) setTeam((await chrome.storage.local.get('team')).team);
      const t = await pullTeam(p.id, 'show');
      if (!t) return;
      openedId = t.id; // ya quedó leído
      focusThread(t.id);
    } catch (_) {}
  }

  // ---------- Menciones en el texto ----------
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const AT_MAIL = /@([^\s@<>"'(),;:]+@[^\s@<>"'(),;:]+\.[a-z]{2,})/gi;
  const hasName = (text, name) => new RegExp(`(^|[^\\p{L}\\p{N}])@${reEsc(name)}(?![\\p{L}\\p{N}@])`, 'iu').test(text);

  function mentionsIn(text, picked) {
    if (!state.team) return [];
    const out = new Set();
    for (const m of text.matchAll(AT_MAIL)) out.add(m[1].toLowerCase());
    for (const [name, email] of picked) if (hasName(text, name)) out.add(email);
    const contacts = state.team.contacts || [];
    for (const c of contacts) {
      // Escrito a mano: vale si no hay dos personas con ese nombre
      if (!picked.has(c.name) && contacts.filter((x) => x.name.toLowerCase() === c.name.toLowerCase()).length === 1 && hasName(text, c.name)) out.add(c.email);
    }
    out.delete(state.team.user.email);
    return [...out];
  }

  function atHTML(text, t) {
    if (!t.team && !state.team) return esc(text);
    const names = [...((t.team && t.team.members) || []), ...((state.team && state.team.contacts) || [])].map((m) => m.name).sort((a, b) => b.length - a.length);
    const re = new RegExp(`@(?:[^\\s@]+@[^\\s@]+\\.[a-z]{2,}${names.length ? '|(?:' + names.map(reEsc).join('|') + ')(?![\\p{L}\\p{N}])' : ''})`, 'giu');
    let out = '';
    let i = 0;
    for (const m of text.matchAll(re)) {
      out += esc(text.slice(i, m.index)) + `<span class="at">${esc(m[0])}</span>`;
      i = m.index + m[0].length;
    }
    return out + esc(text.slice(i));
  }

  // Lista de personas al escribir @
  function wireMentions(pop, ta, picked) {
    let box = null;
    let opts = [];
    let sel = 0;
    let from = 0;
    const listId = 'who-' + uid();
    ta.setAttribute('aria-autocomplete', 'list');
    const close = () => {
      if (!box) return;
      box.remove();
      box = null;
      ta.removeAttribute('aria-controls');
      ta.removeAttribute('aria-activedescendant');
    };
    const mark = () => {
      box.querySelectorAll('button').forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === sel));
        if (i === sel) { ta.setAttribute('aria-activedescendant', b.id); b.scrollIntoView({ block: 'nearest' }); }
      });
    };
    const pick = (o) => {
      const end = ta.selectionEnd;
      const word = '@' + (o.invite ? o.email : o.name) + ' ';
      if (!o.invite) picked.set(o.name, o.email);
      ta.value = ta.value.slice(0, from) + word + ta.value.slice(end).replace(/^ /, '');
      ta.setSelectionRange(from + word.length, from + word.length);
      close();
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const open = () => {
      const m = ta.value.slice(0, ta.selectionEnd).match(/(?:^|[\s(])@([^\s@]*(?:@[^\s@]*)?)$/);
      if (!m || !XTEAMS || ta.selectionStart !== ta.selectionEnd) return close();
      const q = m[1].toLowerCase();
      from = ta.selectionEnd - m[1].length - 1;
      opts = [];
      let hint = '';
      if (!state.team) hint = 'Para mencionar personas, entrá desde el ícono de Coméntalo.';
      else {
        opts = (state.team.contacts || []).filter((c) => c.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q)) || c.name.toLowerCase().startsWith(q) || c.email.startsWith(q)).slice(0, 6);
        if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(q) && q !== state.team.user.email && !opts.some((c) => c.email === q)) opts.push({ invite: true, name: L('Invitar a {e}', { e: q }), email: q });
        if (!opts.length) hint = q && !q.includes('@') ? 'Nadie con ese nombre. Escribí su mail completo.' : 'Escribí el mail de la persona.';
      }
      close();
      sel = 0;
      box = document.createElement('div');
      box.className = 'menu who-list';
      if (opts.length) {
        box.id = listId;
        box.setAttribute('role', 'listbox');
        box.setAttribute('aria-label', L('Mencionar a alguien'));
        ta.setAttribute('aria-controls', listId);
        box.innerHTML = opts.map((o, i) => `<button type="button" role="option" tabindex="-1" id="${listId}-${i}"><b>${esc(o.name)}</b>${o.invite ? '' : `<span>${esc(o.email)}</span>`}</button>`).join('');
        box.querySelectorAll('button').forEach((b, i) => {
          b.addEventListener('mousedown', (e) => e.preventDefault());
          b.addEventListener('click', (e) => { e.stopPropagation(); pick(opts[i]); });
        });
      } else box.innerHTML = `<p role="status">${esc(L(hint))}</p>`;
      pop.appendChild(box);
      const pr = pop.getBoundingClientRect();
      const tr = ta.getBoundingClientRect();
      const h = box.offsetHeight;
      box.style.top = (tr.bottom + h + 6 < window.innerHeight ? tr.bottom + 4 : tr.top - h - 4) - pr.top + 'px';
      if (opts.length) mark();
    };
    ta.addEventListener('input', open);
    ta.addEventListener('click', open);
    ta.addEventListener('blur', close);
    return {
      key(e) {
        if (!box) return false;
        if (e.key === 'Escape') { e.preventDefault(); close(); return true; }
        if (!opts.length || e.isComposing) return false;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
          mark();
          return true;
        }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(opts[sel]); return true; }
        return false;
      },
    };
  }

  // ---------- Compartir ----------
  async function api(method, path, body, headers) {
    const res = await chrome.runtime.sendMessage({ type: 'api', method, path, body, headers });
    if (!res) throw new Error(L('No se pudo conectar. Revisá tu internet.'));
    if (res.error && !res.status) throw new Error(res.error);
    return res;
  }

  // Sube cada adjunto una sola vez y devuelve su link en comentalo.app
  async function fingerprint(src) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
    return Array.from(new Uint8Array(buf).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function uploadMedia(t, src) {
    if (!src.startsWith('data:')) {
      // Ya está en el servidor (por ejemplo, un comentario compartido que guardaste)
      for (const base of [SHARE_BASE, OLD_BASE]) if (src.startsWith(base + '/api/media/')) return src.slice(base.length);
      return null;
    }
    t.media = t.media || {};
    const key = await fingerprint(src);
    if (t.media[key]) return t.media[key];
    const res = await chrome.runtime.sendMessage({ type: 'upload', dataUrl: src });
    if (!res || res.status >= 400 || !res.data || !res.data.path) {
      throw new Error((res && res.data && res.data.error) || (res && res.error) || L('No se pudo subir un adjunto.'));
    }
    t.media[key] = res.data.path;
    return res.data.path;
  }

  async function sharePayload(t, skip) {
    const comments = [];
    for (const c of t.comments) {
      const images = [];
      for (const src of c.images || []) {
        const path = await uploadMedia(t, src);
        if (path && !(skip && skip.has(path))) images.push(path);
      }
      comments.push({ author: c.author || state.name, text: c.text || '', images, createdAt: c.createdAt, ...(c.env ? { env: c.env } : {}) });
    }
    return {
      thread: {
        n: t.n,
        url: threadUrl(t),
        title: document.title,
        selector: t.selector,
        xPct: t.xPct,
        yPct: t.yPct,
        pageX: t.pageX,
        pageY: t.pageY,
        resolved: !!t.resolved,
        ...(t.quote && t.quote.text ? { quote: { text: t.quote.text, selector: t.quote.selector || '' } } : {}),
        ...(t.targetLabel ? { target: t.targetLabel } : {}),
        status: statusOf(t),
        ...(t.type ? { type: t.type } : {}),
        comments,
      },
      ...(t.share ? { id: t.share.id, token: t.share.token } : {}),
    };
  }

  async function pushShare(t) {
    let res = await api('POST', '/api/share', await sharePayload(t));
    // Un adjunto que ya no está en el servidor: se vuelve a subir, y si no se puede (era de otra persona), se omite
    if (res.status === 409 && res.data && Array.isArray(res.data.missing)) {
      t.media = {};
      const again = await sharePayload(t);
      const still = new Set(again.thread.comments.flatMap((c) => c.images).filter((p) => res.data.missing.includes(p)));
      res = await api('POST', '/api/share', still.size ? await sharePayload(t, still) : again);
    }
    if (res.status >= 400 || !res.data || !res.data.id) {
      throw new Error((res.data && res.data.error) || L('No se pudo compartir. Probá de nuevo.'));
    }
    t.share = { id: res.data.id, token: res.data.token, at: Date.now() };
    save();
    return `${SHARE_BASE}/c/${res.data.id}`;
  }

  async function confirmFirstShare() {
    await ensureName();
    try {
      const { settings = {} } = await chrome.storage.local.get('settings');
      if (settings.shareConsent) return true;
      const ok = confirm(
        LANG === 'en'
          ? EN.SHARE_CONSENT
          : 'Compartir este comentario\n\n' +
              'Para crear el link, este comentario (texto, imágenes y videos, tu nombre, la dirección de la página y los datos de tu dispositivo: sistema, navegador, tamaño de ventana y de pantalla) se sube a comentalo.app. ' +
              'Cualquier persona que tenga el link lo va a poder ver.\n\n' +
              'Tus otros comentarios siguen guardados solo en tu navegador. Podés dejar de compartir cuando quieras desde la flecha al lado de Compartir.\n\n' +
              '¿Compartir?'
      );
      if (ok) await saveSetting({ shareConsent: true });
      return ok;
    } catch (_) {
      return false;
    }
  }

  // Copia al portapapeles; si Chrome no deja, prueba con el método clásico
  async function copyLink(text) {
    // Algunas páginas (por ejemplo infobae) bloquean el portapapeles moderno con su política de permisos.
    // Ahí va directo al método clásico, que la extensión puede usar gracias al permiso clipboardWrite.
    const pol = document.permissionsPolicy || document.featurePolicy;
    let allowed = true;
    try { if (pol && typeof pol.allowsFeature === 'function') allowed = pol.allowsFeature('clipboard-write'); } catch (_) {}
    // Primero el método clásico: con el permiso clipboardWrite funciona en cualquier página y no genera errores.
    if (legacyCopy(text)) return true;
    if (!allowed) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  }
  function legacyCopy(text) {
    const active = root.activeElement || document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    root.appendChild(ta);
    let ok = false;
    try {
      ta.focus();
      ta.select();
      ok = document.execCommand('copy');
    } catch (_) {}
    ta.remove();
    try { if (active && active.focus) active.focus({ preventScroll: true }); } catch (_) {}
    return ok;
  }

  async function shareThread(t) {
    if (!t.share && !(await confirmFirstShare())) return;
    showToast(t.share ? L('Actualizando link…') : L('Generando link…'));
    let link;
    let stale = false;
    try {
      link = await pushShare(t);
    } catch (err) {
      // Si ya estaba compartido, el link sigue sirviendo aunque no se haya podido actualizar
      if (!t.share) return showToast(esc(err.message), 6000);
      link = `${SHARE_BASE}/c/${t.share.id}`;
      stale = true;
    }
    if (await copyLink(link)) {
      shareSheet(link, { stale });
      tell('share');
      if (!state.inviteTipSeen && !DEMO) {
        state.inviteTipSeen = true; saveSetting({ inviteTipSeen: true });
        ssAfter = () => showToast(`${L('¿Alguien más debería usarlo?')} <button type="button" class="t-act" data-act="invite-open">${L('Invitalo')}</button>`, 7000);
      }
    } else {
      showToast(`Link: ${esc(link)}`, 10000);
    }
    render();
  }

  // ---------- Datos del dispositivo de cada comentario ----------
  let envCache = null;
  let shareTipUntil = 0;
  function detectEnv() {
    if (envCache) return envCache;
    const ua = navigator.userAgent || '';
    const uad = navigator.userAgentData;
    let os = 'Other';
    const plat = (uad && uad.platform) || '';
    if (/mac/i.test(plat) || /Mac OS X/.test(ua)) os = 'macOS';
    else if (/win/i.test(plat) || /Windows/.test(ua)) os = 'Windows';
    else if (/cros/i.test(plat) || /CrOS/.test(ua)) os = 'ChromeOS';
    else if (/android/i.test(plat) || /Android/.test(ua)) os = 'Android';
    else if (/linux/i.test(plat) || /Linux/.test(ua)) os = 'Linux';
    let browser = 'Chrome';
    let version = (ua.match(/Chrome\/(\d+)/) || [])[1] || '';
    const brands = (uad && uad.brands) || [];
    const named = brands.find((b) => /Edge|Opera|Brave|Vivaldi|Arc/i.test(b.brand));
    if (named) { browser = named.brand.replace('Microsoft ', ''); version = named.version; }
    else if (/Edg\//.test(ua)) { browser = 'Edge'; version = (ua.match(/Edg\/(\d+)/) || [])[1] || version; }
    else if (/OPR\//.test(ua)) { browser = 'Opera'; version = (ua.match(/OPR\/(\d+)/) || [])[1] || version; }
    else if (navigator.brave) browser = 'Brave';
    else { const gc = brands.find((b) => /Google Chrome/.test(b.brand)); if (gc) version = gc.version; }
    envCache = { os, browser: version ? `${browser} ${version}` : browser };
    // Versión del sistema (cuando Chrome la da)
    if (uad && uad.getHighEntropyValues) {
      uad.getHighEntropyValues(['platformVersion']).then((v) => {
        if (!v || !v.platformVersion) return;
        const maj = parseInt(v.platformVersion, 10);
        if (os === 'Windows') envCache.os = maj >= 13 ? 'Windows 11' : 'Windows 10';
        else if (os === 'macOS' && maj) envCache.os = `macOS ${v.platformVersion.split('.').slice(0, 2).join('.')}`;
      }).catch(() => {});
    }
    return envCache;
  }
  detectEnv();
  function envNow() {
    const e = detectEnv();
    return {
      os: e.os,
      browser: e.browser,
      vw: window.innerWidth,
      vh: window.innerHeight,
      sw: screen.width,
      sh: screen.height,
      dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
    };
  }
  function envText(env) {
    if (!env) return '';
    const parts = [];
    if (env.os) parts.push(env.os);
    if (env.browser) parts.push(env.browser);
    if (env.vw && env.vh) parts.push(`${L('Ventana')} ${env.vw} × ${env.vh}`);
    if (env.sw && env.sh) parts.push(`${L('Pantalla')} ${env.sw} × ${env.sh}${env.dpr && env.dpr !== 1 ? ` @${env.dpr}x` : ''}`);
    return parts.join(' · ');
  }

  // ---------- Estado y tipo de cada hilo ----------
  const STATUSES = [['open', 'Abierto'], ['progress', 'En curso'], ['wontfix', 'No se hace'], ['resolved', 'Resuelto']];
  const TYPES = [['', 'Sin tipo'], ['bug', 'Error'], ['change', 'Cambio'], ['copy', 'Texto '], ['idea', 'Idea']];
  const statusOf = (t) => (t.resolved ? 'resolved' : t.status && t.status !== 'resolved' ? t.status : 'open');
  const statusLabel = (st) => L((STATUSES.find((x) => x[0] === st) || STATUSES[0])[1]);
  const typeLabel = (ty) => (ty ? L((TYPES.find((x) => x[0] === ty) || ['', ''])[1]) : '');
  const isPending = (t) => { const st = statusOf(t); return st === 'open' || st === 'progress'; };
  function setStatus(t, st) {
    t.resolved = st === 'resolved';
    t.status = st;
    save();
    syncShare(t);
    if (t.team) teamChange(t.id, 'POST', '/status', { status: st });
    render();
  }
  function changeStatus(t, st) {
    const prev = statusOf(t);
    if (st === prev) return;
    setStatus(t, st);
    if (st === 'resolved') showUndo('Comentario resuelto', () => setStatus(t, prev));
  }
  function setType(t, ty) {
    if (ty) t.type = ty; else delete t.type;
    save();
    syncShare(t);
    if (t.team) teamChange(t.id, 'POST', '/status', { type: ty || '' });
    render();
  }

  // ---------- Siguiente comentario pendiente ----------
  // Recorrer los comentarios de esta página desde el comentario abierto
  function navList(cur) {
    return state.threads.filter((x) => state.showResolved || !x.resolved || (cur && x.id === cur.id)).sort((a, b) => a.n - b.n);
  }
  function navHTML(t) {
    if (t.remote) return '';
    const list = navList(t);
    if (list.length < 2) return '';
    const i = list.findIndex((x) => x.id === t.id) + 1;
    return `<nav class="th-foot th-row" aria-label="${L('Comentarios de esta página')}">
        <span>${L('{i} de {n}').replace('{i}', i).replace('{n}', list.length)}</span>
        <button type="button" class="icon" data-nav="-1" title="${L('Comentario anterior')}" aria-label="${L('Comentario anterior')}">${PREV_SVG}</button>
        <button type="button" class="icon" data-nav="1" title="${L('Comentario siguiente')}" aria-label="${L('Comentario siguiente')}">${NEXT2_SVG}</button>
      </nav>`;
  }

  // ---------- Exportar CSV ----------
  function csvCell(v) {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  function exportCSV() {
    const head = ['#', L('Estado'), L('Tipo'), 'Quote / element', 'Author', 'Comment', 'Date', 'Attachments', 'Page', 'OS', 'Browser', 'Window', 'Screen'];
    const rows = [head];
    for (const t of [...state.threads].sort((a, b) => a.n - b.n)) {
      const ctx = (t.quote && t.quote.text) || t.targetLabel || '';
      t.comments.forEach((c, i) => {
        const env = c.env || {};
        rows.push([
          i === 0 ? t.n : `${t.n}.${i}`,
          i === 0 ? statusLabel(statusOf(t)) : '',
          i === 0 ? typeLabel(t.type) : '',
          i === 0 ? ctx : '',
          c.author || state.name,
          c.text || '',
          new Date(c.createdAt || Date.now()).toISOString().replace('T', ' ').slice(0, 16),
          (c.images || []).length,
          threadUrl(t),
          env.os || '',
          env.browser || '',
          env.vw ? `${env.vw}x${env.vh}` : '',
          env.sw ? `${env.sw}x${env.sh}${env.dpr && env.dpr !== 1 ? `@${env.dpr}x` : ''}` : '',
        ]);
      });
    }
    const csv = '\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const slug = (location.hostname + location.pathname).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `comentalo-${slug || 'page'}.csv`;
    root.appendChild(a); // dentro del Shadow DOM, así el modo comentario no frena el click
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    showToast(L('CSV descargado'), 2000);
  }

  // ---------- Pedir el nombre la primera vez que se comparte ----------
  async function ensureName() {
    let settings = {};
    try { settings = (await chrome.storage.local.get('settings')).settings || {}; } catch (_) {}
    if (settings.name && settings.name.trim()) return true;
    const name = await askName();
    if (!name) return true; // sigue sin nombre, pero no bloquea
    await setName(name);
    return true;
  }
  // Guarda el nombre y firma con él los comentarios que decían "Vos"
  async function setName(name) {
    name = String(name || '').trim().slice(0, 60);
    if (!name) return;
    await saveSetting({ name });
    const defaults = new Set(['Vos', 'You', L('Vos')]);
    for (const t of state.threads) for (const c of t.comments) if (!c.author || defaults.has(c.author)) c.author = name;
    state.name = name;
    state.hasName = true;
    await save();
  }
  function askName() {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'ask';
      wrap.innerHTML = `<form class="ask-box" role="dialog" aria-modal="true" aria-labelledby="ask-t">
        <p class="ask-t" id="ask-t">${L('¿Con qué nombre firmás tus comentarios?')}</p>
        <p class="ask-d">${L('Así sabe quién lo escribió quien recibe el link.')}</p>
        <input type="text" maxlength="60" autocomplete="name" aria-label="${L('Tu nombre')}" placeholder="${L('Tu nombre')}">
        <div class="ask-actions"><button type="button" class="ghost" data-act="skip">${L('Ahora no')}</button><button type="submit" class="primary">${L('Guardar')}</button></div>
      </form>`;
      root.appendChild(wrap);
      const input = wrap.querySelector('input');
      const done = (v) => { wrap.remove(); resolve(v); };
      wrap.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); done(input.value.trim().slice(0, 60) || null); });
      wrap.querySelector('[data-act="skip"]').addEventListener('click', () => done(null));
      wrap.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') done(null); });
      setTimeout(() => input.focus(), 30);
    });
  }

  // Compartir todos los comentarios de esta página con un solo link
  const PSHARE_KEY = 'pshare:' + pageKey;
  async function sharePage() {
    const list = state.threads.filter((t) => t.comments && t.comments.length);
    if (!list.length) return showToast(L('No hay comentarios para compartir en esta página.'), 2500);
    if (!(await confirmFirstShare())) return;
    showToast(L('Compartiendo {n} comentarios…', { n: list.length }));
    try {
      const ids = [];
      for (const t of list) {
        await pushShare(t);
        ids.push(t.share.id);
      }
      let prev = null;
      try { prev = (await chrome.storage.local.get(PSHARE_KEY))[PSHARE_KEY] || null; } catch (_) {}
      const res = await api('POST', '/api/page', {
        url: location.origin + location.pathname,
        title: document.title,
        items: ids,
        ...(prev ? { id: prev.id, token: prev.token } : {}),
      });
      if (res.status >= 400 || !res.data || !res.data.id) throw new Error((res.data && res.data.error) || L('No se pudo compartir. Probá de nuevo.'));
      try { await chrome.storage.local.set({ [PSHARE_KEY]: { id: res.data.id, token: res.data.token, at: Date.now() } }); } catch (_) {}
      const link = `${SHARE_BASE}/p/${res.data.id}`;
      try {
        if (!(await copyLink(link))) throw new Error('copy');
        shareSheet(link, { count: list.length }); render();
      } catch (_) {
        showToast(`Link: ${esc(link)}`, 10000);
      }
      render();
    } catch (err) {
      showToast(esc(err.message), 4000);
    }
  }

  // Mantiene actualizado el link cuando respondés, editás o resolvés
  const syncTimers = {};
  function syncShare(t) {
    if (!t || !t.share || t.remote) return;
    clearTimeout(syncTimers[t.id]);
    syncTimers[t.id] = setTimeout(() => pushShare(t).catch(() => {}), 800);
  }

  async function unshareThread(t) {
    if (!t.share) return;
    if (!confirm(L('¿Dejar de compartir este comentario? El link va a dejar de funcionar.'))) return;
    try {
      const res = await api('DELETE', `/api/c/${t.share.id}`, null, { 'x-comentalo-token': t.share.token });
      if (res.status >= 400 && res.status !== 404) throw new Error((res.data && res.data.error) || L('No se pudo dejar de compartir.'));
      delete t.share;
      save();
      render();
      showToast(L('Ya no está compartido'), 2000);
    } catch (err) {
      showToast(esc(err.message), 3000);
    }
  }

  // Abrir un comentario compartido: https://pagina#comentalo=<id>
  // o todos los de una página: https://pagina#comentalo-p=<id>
  function remoteThread(d, id) {
    return {
      id: 'remote-' + id,
      remoteId: id,
      remote: true,
      n: d.n,
      url: d.url,
      resolved: !!d.resolved,
      selector: d.pin && d.pin.selector,
      xPct: (d.pin && d.pin.xPct) || 0,
      yPct: (d.pin && d.pin.yPct) || 0,
      pageX: (d.pin && d.pin.pageX) || 0,
      pageY: (d.pin && d.pin.pageY) || 0,
      ...(d.quote && d.quote.text ? { quote: { text: d.quote.text, selector: d.quote.selector || '' } } : {}),
      ...(d.target ? { targetLabel: d.target } : {}),
      ...(d.status && d.status !== 'resolved' ? { status: d.status } : {}),
      ...(d.type ? { type: d.type } : {}),
      createdAt: d.sharedAt || Date.now(),
      comments: d.comments.map((c, i) => ({
        id: `r${i}`,
        ...c,
        images: (c.images || []).map((src) => (src.startsWith('/api/media/') ? SHARE_BASE + src : src)),
      })),
    };
  }

  async function checkSharedHash() {
    const pm = location.hash.match(/comentalo-p=([a-z0-9]{6,20})/);
    if (pm) {
      try {
        const res = await api('GET', `/api/p/${pm[1]}`);
        if (res.status >= 400 || !res.data) throw new Error((res.data && res.data.error) || L('Estos comentarios ya no están compartidos.'));
        const mineIds = new Set(state.threads.filter((t) => t.share).map((t) => t.share.id));
        let first = null;
        for (const d of res.data.threads || []) {
          if (mineIds.has(d.id) || state.remote.some((t) => t.remoteId === d.id)) continue;
          const t = remoteThread(d, d.id);
          state.remote.push(t);
          if (!first) first = t;
        }
        if (!state.mode) setMode(true);
        render();
        if (first) focusThread(first.id);
      } catch (err) {
        showToast(esc(err.message), 4000);
      }
      return;
    }
    const m = location.hash.match(/comentalo=([a-z0-9]{6,20})/);
    if (!m) return;
    const id = m[1];
    if (state.remote.some((t) => t.remoteId === id)) return;
    // Si es uno propio, abrirlo directamente
    const mine = state.threads.find((t) => t.share && t.share.id === id);
    if (mine) return focusThread(mine.id);
    try {
      const res = await api('GET', `/api/c/${id}`);
      if (res.status >= 400 || !res.data) throw new Error((res.data && res.data.error) || L('Este comentario ya no está compartido.'));
      const t = remoteThread(res.data, id);
      state.remote.push(t);
      focusThread(t.id);
    } catch (err) {
      showToast(esc(err.message), 4000);
    }
  }
  window.addEventListener('hashchange', checkSharedHash);

  function keepRemote(t) {
    const n = state.threads.reduce((m, x) => Math.max(m, x.n), 0) + 1;
    const copy = {
      id: uid(),
      n,
      selector: t.selector,
      xPct: t.xPct,
      yPct: t.yPct,
      pageX: t.pageX,
      pageY: t.pageY,
      url: t.url,
      resolved: false,
      createdAt: Date.now(),
      kept: true, // los comentarios los escribió otra persona
      comments: t.comments.map((c) => ({ ...c, id: uid() })),
    };
    state.threads.push(copy);
    state.remote = state.remote.filter((x) => x.id !== t.id);
    state.openId = copy.id;
    save();
    render();
    showToast(L('Guardado en tus comentarios'), 2000);
  }

  function deleteThread(t) {
    if (t.team) return leaveTeam(t);
    // Si está compartido, el link se da de baja en el momento: eso no se puede deshacer y se confirma antes
    if (t.share && !confirm(L('¿Borrar el comentario #{n} y sus respuestas?', { n: t.n }) + L(' El link compartido también va a dejar de funcionar.'))) return;
    if (t.share) api('DELETE', `/api/c/${t.share.id}`, null, { 'x-comentalo-token': t.share.token }).catch(() => {});
    state.threads = state.threads.filter((x) => x.id !== t.id);
    state.openId = null;
    save();
    render();
    if (!t.share) showUndo('Comentario borrado', () => {
      state.threads.push(t);
      state.threads.sort((a, b) => a.n - b.n);
      state.openId = t.id;
      save();
      render();
    });
  }

  function deleteComment(t, cid) {
    if (t.comments.length === 1 || (t.team && t.comments[0].id === cid)) return deleteThread(t);
    const c0 = t.comments.find((c) => c.id === cid);
    if (t.team && !c0.unsent) {
      if (confirm(L('¿Borrar esta respuesta para todos?'))) teamChange(t.id, 'DELETE', `/comments/${cid}`);
      return;
    }
    const i = t.comments.findIndex((c) => c.id === cid);
    const [gone] = t.comments.splice(i, 1);
    save();
    syncShare(t);
    render();
    showUndo('Respuesta borrada', () => {
      t.comments.splice(i, 0, gone);
      save();
      syncShare(t);
      render();
    });
  }

  function copyText(text, msg = L('Copiado')) {
    copyLink(text).then((ok) => showToast(ok ? msg : L('No se pudo copiar'), ok ? 1200 : 1500));
  }

  function openMenu(pop, btn, items) {
    closeMenu();
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.tabIndex = -1;
    items.forEach((item) => {
      if (item === 'sep') return menu.appendChild(document.createElement('hr'));
      if (!Array.isArray(item)) {
        const row = document.createElement('label');
        row.append(item.label);
        const sel = document.createElement('select');
        item.options.forEach(([v, k]) => sel.add(new Option(L(k), v, false, v === item.value)));
        sel.addEventListener('change', () => { const v = sel.value; closeMenu(); item.set(v); });
        row.appendChild(sel);
        return menu.appendChild(row);
      }
      const [label, fn, cls] = item;
      const b = document.createElement('button');
      b.type = 'button';
      if (cls) b.className = cls;
      b.textContent = label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMenu();
        fn();
      });
      menu.appendChild(b);
    });
    pop.appendChild(menu);
    const pr = pop.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    menu.style.top = br.bottom - pr.top + 4 + 'px';
    menu.style.right = Math.max(6, pr.right - br.right - 36) + 'px';
    // Si no entra hacia abajo, se corre hacia arriba
    const over = menu.getBoundingClientRect().bottom - (window.innerHeight - 8);
    if (over > 0) menu.style.top = parseFloat(menu.style.top) - over + 'px';
    btn.setAttribute('aria-expanded', 'true');
    state.menu = { menu, btn };
    setTimeout(() => menu.focus(), 0);
  }

  function closeMenu() {
    if (!state.menu) return;
    state.menu.menu.remove();
    state.menu.btn.setAttribute('aria-expanded', 'false');
    state.menu = null;
  }
  root.addEventListener('click', (e) => {
    if (state.menu && !state.menu.menu.contains(e.composedPath()[0])) closeMenu();
  });

  function wireCompose(pop, onSubmit, onCancel, autofocus = true) {
    const box = pop.querySelector('.composer');
    if (!box) return;
    const ta = box.querySelector('textarea');
    const sends = box.querySelectorAll('.send');
    const emojiBtn = box.querySelector('[data-act="emoji"]');
    const attsEl = box.querySelector('.atts');
    const fileIn = box.querySelector('input[type="file"]');
    // dataURLs ya comprimidas (en la versión B, la captura del elemento llega precargada)
    const images = pop.classList.contains('new') && state.draft && state.draft.preImages ? state.draft.preImages : [];
    let pending = 0;
    // La captura automática del elemento va primera y no despliega la caja por sí sola
    const draft = pop.classList.contains('new') ? state.draft : null;
    const note = box.querySelector('[data-act="auto"]');
    let showAuto = false;
    const auto = () => (draft && draft.hasAuto ? 1 : 0);
    note.addEventListener('click', async () => {
      if (draft.wantShot && !draft.hasAuto) {
        note.disabled = true;
        try {
          const src = await captureTarget(draft.target);
          if (state.draft !== draft) return;
          if (src) { images.unshift(src); draft.hasAuto = true; }
        } catch (err) {
          showToast(esc((err && err.message) || L('No se pudo capturar la pantalla')), 3500);
        } finally {
          note.disabled = false;
        }
        if (!draft.hasAuto) return;
      }
      showAuto = !showAuto;
      note.setAttribute('aria-pressed', String(showAuto));
      drawAtts();
      update();
      ta.focus();
    });

    const update = () => {
      const own = images.length - auto();
      const has = !!ta.value.trim() || own > 0;
      note.hidden = !auto() && !(draft && draft.wantShot);
      box.classList.toggle('filled', has || pending > 0 || !!box.querySelector('.emojis'));
      sends.forEach((b) => (b.disabled = !has || pending > 0));
      attsEl.hidden = !own && !pending && !(showAuto && auto());
      ta.style.height = 'auto';
      const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(Math.max(ta.scrollHeight, box.classList.contains('filled') ? 54 : 32), 180) + 'px'; };
      fit();
      layout();
      // La caja puede cambiar de ancho al reubicarse: se vuelve a medir.
      requestAnimationFrame(() => { const h = ta.style.height; fit(); if (ta.style.height !== h) layout(); });
    };
    const submit = () => {
      if (pending) return;
      const v = ta.value.trim();
      if (v || images.length > auto()) onSubmit(v, images.slice(), mentionsIn(v, picked));
    };
    const picked = new Map(); // nombre elegido de la lista → mail
    const who = wireMentions(pop, ta, picked);

    function drawAtts() {
      attsEl.innerHTML = '';
      images.forEach((src, i) => {
        if (i === 0 && auto() && !showAuto) return;
        const d = document.createElement('div');
        d.className = 'att';
        const kind = isVideo(src) ? 'VIDEO' : /gif$/.test(mediaExt(src)) ? 'GIF' : '';
        const editable = !kind;
        d.innerHTML = `${mediaHTML(src, '', L('Adjunto {n}', { n: i + 1 }))}${kind ? `<span class="kind">${kind}</span>` : ''}${editable ? `<button type="button" class="mark" title="${L('Marcar la imagen')}" aria-label="${L('Marcar adjunto {n}', { n: i + 1 })}">✎</button>` : ''}<button type="button" class="rm" aria-label="${L('Quitar adjunto {n}', { n: i + 1 })}">✕</button>`;
        d.querySelector('.rm').addEventListener('click', () => {
          if (i === 0 && auto()) draft.hasAuto = draft.wantShot = false;
          images.splice(i, 1);
          drawAtts();
          update();
        });
        if (editable) {
          d.classList.add('editable');
          const edit = async () => {
            const marked = await markImage(images[i]);
            if (marked) {
              images[i] = marked;
              drawAtts();
              update();
            }
            ta.focus();
          };
          d.querySelector('.mark').addEventListener('click', edit);
          d.querySelector('img').addEventListener('click', edit);
        }
        attsEl.appendChild(d);
      });
      for (let i = 0; i < pending; i++) {
        const d = document.createElement('div');
        d.className = 'att loading';
        attsEl.appendChild(d);
      }
    }
    pop.__refresh = () => {
      drawAtts();
      update();
    };
    pop.__setText = (v) => { ta.value = v; update(); };
    if (images.length) pop.__refresh();

    async function addImage(promise) {
      pending++;
      drawAtts();
      update();
      try {
        const src = await promise;
        if (src) images.push(src);
      } catch (err) {
        if (err && err.name === 'NotAllowedError') showToast(L('Grabación cancelada'), 1800);
        else showToast(err && err.message ? esc(err.message) : L('No se pudo agregar el adjunto'), 3000);
      }
      pending--;
      drawAtts();
      update();
      ta.focus();
    }

    function addFiles(files) {
      Array.from(files || []).forEach((f) => {
        if (f.type === 'image/gif' || f.type.startsWith('video/')) addImage(readMedia(f));
        else if (f.type.startsWith('image/')) addImage(compressImage(f));
      });
    }

    ta.addEventListener('input', update);
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation(); // que la web no reciba las teclas
      if (who.key(e)) return;
      if (shortcutOf(e)) return; // Option+C sigue funcionando
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    });
    ['keyup', 'keypress'].forEach((ev) => ta.addEventListener(ev, (e) => e.stopPropagation()));
    sends.forEach((b) => b.addEventListener('click', submit));

    // Pegar una imagen (por ejemplo, un screenshot copiado con Cmd+Ctrl+Shift+4)
    ta.addEventListener('paste', (e) => {
      e.stopPropagation();
      const files = Array.from((e.clipboardData && e.clipboardData.files) || []).filter((f) => /^(image|video)\//.test(f.type));
      if (files.length) {
        e.preventDefault();
        addFiles(files);
      }
    });

    // Arrastrar y soltar
    box.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) {
        e.preventDefault();
        box.classList.add('drag');
      }
    });
    box.addEventListener('dragleave', () => box.classList.remove('drag'));
    box.addEventListener('drop', (e) => {
      box.classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files.length) {
        e.preventDefault();
        addFiles(e.dataTransfer.files);
      }
    });

    box.querySelectorAll('[data-act="pick"]').forEach((b) => b.addEventListener('click', () => fileIn.click()));
    fileIn.addEventListener('change', () => {
      addFiles(fileIn.files);
      fileIn.value = '';
    });
    box.querySelectorAll('[data-act="shot"]').forEach((b) =>
      b.addEventListener('click', () =>
        addImage(captureScreen())
      )
    );
    box.querySelectorAll('[data-act="rec"]').forEach((b) =>
      b.addEventListener('click', () => {
        if (state.recording) return;
        addImage(recordTab());
      })
    );

    if (emojiBtn) emojiBtn.addEventListener('click', () => {
      const open = box.querySelector('.emojis');
      if (open) {
        open.remove();
        emojiBtn.setAttribute('aria-expanded', 'false');
      } else {
        const grid = document.createElement('div');
        grid.className = 'emojis';
        grid.innerHTML = EMOJIS.map((em) => `<button type="button" aria-label="${em}">${em}</button>`).join('');
        grid.querySelectorAll('button').forEach((b) =>
          b.addEventListener('click', () => {
            const s = ta.selectionStart ?? ta.value.length;
            const end = ta.selectionEnd ?? s;
            ta.value = ta.value.slice(0, s) + b.textContent + ta.value.slice(end);
            const p = s + b.textContent.length;
            ta.focus();
            ta.setSelectionRange(p, p);
            update();
          })
        );
        box.appendChild(grid);
        emojiBtn.setAttribute('aria-expanded', 'true');
      }
      update();
    });

    update();
    if (autofocus) setTimeout(() => ta.focus(), 0);
  }

  // ---------- Imágenes ----------
  const MAX_SIDE = 1600;

  function loadImg(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error(L('No se pudo leer la imagen')));
      img.src = src;
    });
  }

  function toDataURL(canvas) {
    const webp = canvas.toDataURL('image/webp', 0.82);
    return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82);
  }

  async function compressImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImg(url);
      const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      return toDataURL(c);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // ---------- Resaltador: tamaños, colores y línea derecha ----------
  const penSVG = '<path d="M14.6 3.600l5.800 5.800-6.300 6.300-5.800-5.800z" fill="currentColor"/><path d="M7.300 11l5.700 5.700-2.200 1.800H7.500L5.500 16.500v-3.300z" fill="currentColor"/><path class="tip" d="M4.700 17.700l1.700 1.700L3.200 20.800z" fill="currentColor"/>';

  // Muestra el selector pegado al botón del resaltador y devuelve sus controles
  function hlPicker(ov, bar, btn, onChange) {
    const SQ = 'M6 5c-2 4-4 9-1.500 9.500C8 15 11 9 12.500 10.500c1.500 2 .5 7 7 8';
    const el = document.createElement('div');
    el.className = 'hl-pop';
    el.setAttribute('role', 'toolbar');
    el.setAttribute('aria-label', L('Tamaño y color del resaltador'));
    const sizes = [['s', 1.8, L('Fino, para texto chico (1)')], ['m', 3.4, L('Medio, para texto común (2)')], ['l', 5.4, L('Grueso, para títulos (3)')]];
    const names = { yellow: L('Amarillo'), orange: L('Naranja'), red: L('Rojo'), green: L('Verde'), blue: L('Azul'), violet: L('Violeta') };
    el.innerHTML = `
      <div role="group" aria-label="${L('Tamaño')}">${sizes.map(([k, w, l]) => `<button type="button" data-hs="${k}" title="${l}" aria-label="${l}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SQ}"/></svg></button>`).join('')}</div>
      <div role="group" aria-label="${L('Color')}">${Object.keys(HL_COLORS).map((k) => `<button type="button" data-hc="${k}" title="${names[k]}" aria-label="${names[k]}"><i style="background:${HL_COLORS[k]}"></i></button>`).join('')}</div>`;
    ov.appendChild(el);
    const sync = () => {
      el.querySelectorAll('[data-hs]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hs === state.hl.size)));
      el.querySelectorAll('[data-hc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hc === state.hl.color)));
      const tip = btn.querySelector('.tip');
      if (tip) tip.setAttribute('fill', HL_COLORS[state.hl.color]);
      onChange();
    };
    const set = (patch) => {
      state.hl = { ...state.hl, ...patch };
      saveSetting({ hl: state.hl });
      sync();
    };
    el.querySelectorAll('[data-hs]').forEach((b) => b.addEventListener('click', () => set({ size: b.dataset.hs })));
    el.querySelectorAll('[data-hc]').forEach((b) => b.addEventListener('click', () => set({ color: b.dataset.hc })));
    const place = () => {
      const b = bar.getBoundingClientRect(), t = btn.getBoundingClientRect();
      const w = el.offsetWidth, h = el.offsetHeight, mid = t.left + t.width / 2;
      const left = Math.max(8, Math.min(mid - w / 2, innerWidth - w - 8));
      const up = b.top - h - 10 >= 8;
      el.classList.toggle('up', up);
      el.classList.toggle('down', !up);
      el.style.left = left + 'px';
      el.style.top = (up ? b.top - h - 10 : b.bottom + 10) + 'px';
      el.style.setProperty('--tip', mid - left + 'px');
    };
    return {
      set,
      sync,
      show(on) {
        el.hidden = !on;
        if (on) place();
      },
      toggle() { this.show(el.hidden); },
      // Si tapa la zona donde se dibuja, se corre del medio al empezar el trazo
      clear(cv) {
        const a = el.getBoundingClientRect(), c = cv.getBoundingClientRect();
        if (!el.hidden && a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top) el.hidden = true;
      },
    };
  }

  // El puntero muestra el alto real del trazo, para compararlo con el texto
  function hlCursor(px) {
    const h = Math.max(6, Math.min(100, Math.round(px)));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="${h + 4}"><rect x="1.5" y="1.5" width="7" height="${h + 1}" rx="3" fill="${HL_COLORS[state.hl.color]}" fill-opacity=".85" stroke="#16243D"/></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 5 ${Math.round(h / 2) + 2}, crosshair`;
  }

  // Trazo libre; con Shift, línea derecha (y horizontal si va casi horizontal, como un renglón)
  function strokePts(raw, straight) {
    if (!straight || raw.length < 2) return raw;
    const a = raw[0], b = raw[raw.length - 1];
    return [a, { x: b.x, y: Math.abs(b.y - a.y) <= Math.abs(b.x - a.x) * 0.36 ? a.y : b.y }];
  }

  // Sobre fondo claro se multiplica (el texto queda nítido); sobre fondo oscuro se superpone
  function hlBlend(g, m, s, onImage) {
    if (!onImage) return 'source-over'; // vista previa sobre la página
    let sum = 0, n = 0;
    try {
      const step = Math.max(1, Math.floor(m.pts.length / 12));
      const at = m.pts.length > 2
        ? m.pts.filter((_, i) => i % step === 0)
        : Array.from({ length: 12 }, (_, i) => ({ x: m.pts[0].x + ((m.pts[1] || m.pts[0]).x - m.pts[0].x) * (i / 11), y: m.pts[0].y + ((m.pts[1] || m.pts[0]).y - m.pts[0].y) * (i / 11) }));
      for (const p of at) for (const dy of [-0.4, 0, 0.4]) {
        const d = g.getImageData(Math.round(p.x * s), Math.round((p.y + dy * m.w) * s), 1, 1).data;
        if (!d[3]) continue;
        sum += 0.3 * d[0] + 0.59 * d[1] + 0.11 * d[2];
        n++;
      }
    } catch (_) {}
    return n && sum / n > 110 ? 'multiply' : 'source-over';
  }

  // ---------- Marcar una imagen (recuadro y resaltador) ----------
  // Devuelve la imagen con las marcas, o null si se cancela.
  function markImage(src, opts = {}) {
    return new Promise(async (resolve) => {
      let img;
      try {
        img = await loadImg(src);
      } catch (_) {
        return resolve(null);
      }
      const W = img.naturalWidth, H = img.naturalHeight;
      const ov = document.createElement('div');
      ov.className = 'marker';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', L('Marcar la imagen'));
      ov.innerHTML = `
        <div class="marker-stage"><img alt="${L('Imagen a marcar')}"><canvas aria-label="${L('Arrastrá sobre la imagen para marcar')}"></canvas></div>
        <div class="marker-bar" role="toolbar" aria-label="${L('Herramientas para marcar')}">
          <button type="button" data-tool="box" aria-pressed="true"><span class="sw" style="border:2px solid #E5484D;box-sizing:border-box"></span>${L('Recuadro')}</button>
          <button type="button" data-tool="hl" aria-pressed="false" title="${L('Resaltador (con Shift, línea derecha)')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">${penSVG}</svg>${L('Resaltador')}</button>
          <span class="sep" aria-hidden="true"></span>
          <button type="button" data-m="undo" disabled>${L('Deshacer')}</button>
          <button type="button" data-m="cancel">${opts.afterCapture ? L('Sin marcar') : L('Cancelar')}</button>
          <button type="button" data-m="done" class="done">${L('Listo')}</button>
        </div>`;
      ov.querySelector('img').src = src;
      const cv = ov.querySelector('canvas');
      cv.width = W;
      cv.height = H;
      const g = cv.getContext('2d');
      const undoBtn = ov.querySelector('[data-m="undo"]');
      const marks = [];
      let tool = 'box', cur = null;
      // Píxeles de la imagen por cada píxel de la web, para que los tamaños coincidan con el texto
      const S = Math.max(W, H) >= MAX_SIDE ? Math.max(1, W / innerWidth) : window.devicePixelRatio || 1;

      const lw = Math.max(3, Math.round(Math.max(W, H) / 320));
      function paint(ctx, m, onImage) {
        if (m.tool === 'hl') return drawMark(ctx, m, 1, onImage);
        const x = Math.min(m.x1, m.x2), y = Math.min(m.y1, m.y2);
        const w = Math.abs(m.x2 - m.x1), h = Math.abs(m.y2 - m.y1);
        ctx.save();
        ctx.strokeStyle = '#E5484D';
        ctx.lineWidth = lw;
        ctx.lineJoin = 'round';
        const r = Math.min(lw * 2, w / 2, h / 2);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
        else ctx.rect(x, y, w, h);
        ctx.stroke();
        ctx.restore();
      }
      function redraw() {
        g.clearRect(0, 0, W, H);
        marks.forEach((m) => paint(g, m));
        if (cur) paint(g, cur);
        undoBtn.disabled = !marks.length;
      }
      function pt(e) {
        const r = cv.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
      }
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        cv.setPointerCapture(e.pointerId);
        const p = pt(e);
        picker.clear(cv);
        cur = tool === 'hl' ? { tool, raw: [p], pts: [p], color: state.hl.color, w: HL_SIZES[state.hl.size] * S } : { tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
      });
      cv.addEventListener('pointermove', (e) => {
        if (!cur) return;
        const p = pt(e);
        if (cur.pts) {
          cur.raw.push(p);
          cur.pts = strokePts(cur.raw, e.shiftKey);
        } else {
          cur.x2 = p.x;
          cur.y2 = p.y;
        }
        redraw();
      });
      const end = () => {
        if (!cur) return;
        if (cur.pts ? cur.pts.length > 1 : Math.abs(cur.x2 - cur.x1) > 4 && Math.abs(cur.y2 - cur.y1) > 4) marks.push(cur);
        cur = null;
        redraw();
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);

      root.appendChild(ov);
      const picker = hlPicker(ov, ov.querySelector('.marker-bar'), ov.querySelector('[data-tool="hl"]'), () => {
        const k = cv.getBoundingClientRect().width / W || 1;
        cv.style.cursor = tool === 'hl' ? hlCursor(HL_SIZES[state.hl.size] * S * k) : '';
      });
      picker.show(false);
      picker.sync();
      const onShift = (e) => {
        if (e.key !== 'Shift' || !cur || !cur.pts) return;
        cur.pts = strokePts(cur.raw, e.type === 'keydown');
        redraw();
      };
      window.addEventListener('keyup', onShift, true);
      ov.querySelectorAll('[data-tool]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.tool === 'hl' && tool === 'hl') picker.toggle();
          else picker.show(b.dataset.tool === 'hl');
          tool = b.dataset.tool;
          picker.sync();
          ov.querySelectorAll('[data-tool]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        })
      );
      const undo = () => {
        marks.pop();
        redraw();
      };
      const close = (val) => {
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('keyup', onShift, true);
        ov.remove();
        setTimeout(() => (state.selecting = false), 0);
        resolve(val);
      };
      const finish = () => {
        if (!marks.length) return close(null);
        const out = document.createElement('canvas');
        out.width = W;
        out.height = H;
        const o = out.getContext('2d');
        o.fillStyle = '#fff';
        o.fillRect(0, 0, W, H);
        o.drawImage(img, 0, 0);
        marks.forEach((m) => paint(o, m, true));
        close(toDataURL(out));
      };
      undoBtn.addEventListener('click', undo);
      ov.querySelector('[data-m="cancel"]').addEventListener('click', () => close(null));
      ov.querySelector('[data-m="done"]').addEventListener('click', finish);
      function onKey(e) {
        e.stopPropagation();
        onShift(e);
        if (tool === 'hl' && { 1: 1, 2: 1, 3: 1 }[e.key]) return picker.set({ size: ['s', 'm', 'l'][e.key - 1] });
        if (e.key === 'Escape') {
          e.preventDefault();
          close(null);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          finish();
        } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        } else if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'r' || e.key === 'R')) {
          ov.querySelector('[data-tool="box"]').click();
        } else if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'h' || e.key === 'H')) {
          ov.querySelector('[data-tool="hl"]').click();
        }
      }
      window.addEventListener('keydown', onKey, true);
      state.selecting = true;
      ov.querySelector('[data-m="done"]').focus();
    });
  }

  // ---------- Marcar sobre la zona antes de capturar ----------
  const MARK_RED = '#E5484D';
  function drawMark(g, m, s, onImage) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (m.tool === 'hl' || m.tool === 'pen') {
      if (m.tool === 'hl') {
        g.globalCompositeOperation = hlBlend(g, m, s, onImage);
        g.globalAlpha = g.globalCompositeOperation === 'multiply' ? 0.65 : 0.45;
        if (m.pts.length === 2) g.lineCap = 'butt'; // línea derecha: termina justo donde termina el texto
      }
      g.strokeStyle = m.tool === 'hl' ? HL_COLORS[m.color] : MARK_RED;
      g.lineWidth = (m.tool === 'hl' ? m.w : 3) * s;
      g.beginPath();
      m.pts.forEach((p, i) => (i ? g.lineTo(p.x * s, p.y * s) : g.moveTo(p.x * s, p.y * s)));
      if (m.pts.length === 1) g.lineTo(m.pts[0].x * s + 0.1, m.pts[0].y * s);
      g.stroke();
    } else {
      g.strokeStyle = MARK_RED;
      g.lineWidth = 3 * s;
      const x1 = m.x1 * s, y1 = m.y1 * s, x2 = m.x2 * s, y2 = m.y2 * s;
      g.beginPath();
      if (m.tool === 'box') {
        const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
        if (g.roundRect) g.roundRect(x, y, w, h, Math.min(6 * s, w / 2, h / 2));
        else g.rect(x, y, w, h);
      } else if (m.tool === 'circle') {
        g.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2);
      } else if (m.tool === 'arrow') {
        const a = Math.atan2(y2 - y1, x2 - x1), hd = 14 * s;
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.moveTo(x2 - hd * Math.cos(a - 0.5), y2 - hd * Math.sin(a - 0.5));
        g.lineTo(x2, y2);
        g.lineTo(x2 - hd * Math.cos(a + 0.5), y2 - hd * Math.sin(a + 0.5));
      }
      g.stroke();
    }
    g.restore();
  }

  const ANNOT_ICONS = {
    go: '<path d="M4 12l15-7-4 15-3-6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    hl: penSVG,
    pen: '<path d="M4 20l1-4L16 5l3 3L8 19z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 7l3 3" stroke="currentColor" stroke-width="1.7"/>',
    arrow: '<path d="M6 6l12 12M18 9v9H9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    box: '<rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/>',
    circle: '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.8"/>',
    undo: '<path d="M9 14L4 9l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  };
  const svgI = (k) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">${ANNOT_ICONS[k]}</svg>`;

  // Muestra la barra de herramientas al lado de la zona. Devuelve las marcas
  // (en píxeles de la ventana, relativas a la zona). Rechaza si se cancela.
  function annotateRegion(r) {
    return new Promise((resolve, reject) => {
      const ov = document.createElement('div');
      ov.className = 'annot';
      const tools = [
        ['hl', L('Resaltador (con Shift, línea derecha)')],
        ['pen', L('Lápiz (con Shift, línea derecha)')],
        ['arrow', L('Flecha')],
        ['box', L('Recuadro')],
        ['circle', L('Círculo')],
      ];
      ov.innerHTML = `
        <div class="annot-frame"></div>
        <canvas aria-label="${L('Zona a capturar: dibujá para marcar')}"></canvas>
        <div class="annot-bar" role="toolbar" aria-label="${L('Marcar la captura')}">
          ${tools.map(([k, l], i) => `<button type="button" data-tool="${k}" title="${l}" aria-label="${l}" aria-pressed="${i === 0}">${svgI(k)}</button>`).join('')}
          <hr>
          <button type="button" data-a="undo" title="${L('Deshacer ({k}Z)', { k: IS_MAC ? '⌘' : 'Ctrl+' })}" aria-label="${L('Deshacer')}" disabled>${svgI('undo')}</button>
          <button type="button" data-a="cancel" title="${L('Cancelar (Esc)')}" aria-label="${L('Cancelar')}">${svgI('close')}</button>
          <button type="button" class="go" data-a="go" title="${L('Capturar (Enter)')}">${svgI('go')}<span>${L('Capturar')}</span></button>
        </div>`;
      const frame = ov.querySelector('.annot-frame');
      const cv = ov.querySelector('canvas');
      const bar = ov.querySelector('.annot-bar');
      const undoBtn = ov.querySelector('[data-a="undo"]');
      Object.assign(frame.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      Object.assign(cv.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(r.w * dpr);
      cv.height = Math.round(r.h * dpr);
      const g = cv.getContext('2d');
      const marks = [];
      let tool = 'hl', cur = null, shift = false;

      const redraw = () => {
        g.clearRect(0, 0, cv.width, cv.height);
        marks.forEach((m) => drawMark(g, m, dpr));
        if (cur) drawMark(g, cur, dpr);
        undoBtn.disabled = !marks.length;
      };
      const pt = (e) => ({
        x: Math.max(0, Math.min(r.w, e.clientX - r.x)),
        y: Math.max(0, Math.min(r.h, e.clientY - r.y)),
      });
      cv.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        cv.setPointerCapture(e.pointerId);
        const p = pt(e);
        picker.clear(cv);
        shift = e.shiftKey;
        cur = tool === 'hl' ? { tool, raw: [p], pts: [p], color: state.hl.color, w: HL_SIZES[state.hl.size] }
          : tool === 'pen' ? { tool, raw: [p], pts: [p] } : { tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
      });
      cv.addEventListener('pointermove', (e) => {
        if (!cur) return;
        const p = pt(e);
        if (cur.pts) {
          shift = e.shiftKey;
          cur.raw.push(p);
          cur.pts = strokePts(cur.raw, shift);
        } else {
          cur.x2 = p.x;
          cur.y2 = p.y;
        }
        redraw();
      });
      const end = () => {
        if (!cur) return;
        const big = cur.pts ? cur.tool === 'pen' || cur.pts.length > 1 : Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) > 6;
        if (big) marks.push(cur);
        cur = null;
        redraw();
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);
      // Que la página no se mueva mientras marcás
      ov.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

      // Barra: arriba de la zona, alineada a su derecha; si no entra, abajo; si tampoco, adentro
      root.appendChild(ov);
      const bw = bar.offsetWidth, bh = bar.offsetHeight, gap = 10;
      let by = r.y - gap - bh;
      if (by < 8) by = r.y + r.h + gap;
      if (by + bh > innerHeight - 8) by = Math.max(8, r.y + 8);
      const bx = Math.max(8, Math.min(r.x + r.w - bw, innerWidth - bw - 8));
      Object.assign(bar.style, { left: bx + 'px', top: by + 'px' });

      const picker = hlPicker(ov, bar, ov.querySelector('[data-tool="hl"]'), () => {
        cv.style.cursor = tool === 'hl' ? hlCursor(HL_SIZES[state.hl.size]) : '';
      });
      picker.sync();
      picker.show(true);
      const onShift = (e) => {
        if (e.key !== 'Shift' || !cur || !cur.pts) return;
        cur.pts = strokePts(cur.raw, e.type === 'keydown');
        redraw();
      };
      window.addEventListener('keyup', onShift, true);
      ov.querySelectorAll('[data-tool]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.tool === 'hl' && tool === 'hl') picker.toggle();
          else picker.show(b.dataset.tool === 'hl');
          tool = b.dataset.tool;
          picker.sync();
          ov.querySelectorAll('[data-tool]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        })
      );
      const undo = () => {
        marks.pop();
        redraw();
      };
      const finish = (cancel) => {
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('keyup', onShift, true);
        ov.remove();
        setTimeout(() => (state.annotating = false), 0);
        if (cancel) reject(Object.assign(new Error('Cancelado'), { name: 'NotAllowedError' }));
        else resolve(marks);
      };
      undoBtn.addEventListener('click', undo);
      ov.querySelector('[data-a="go"]').addEventListener('click', () => finish(false));
      ov.querySelector('[data-a="cancel"]').addEventListener('click', () => finish(true));
      function onKey(e) {
        e.stopPropagation();
        onShift(e);
        if (tool === 'hl' && { 1: 1, 2: 1, 3: 1 }[e.key]) return picker.set({ size: ['s', 'm', 'l'][e.key - 1] });
        if (e.key === 'Escape') {
          e.preventDefault();
          finish(true);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          finish(false);
        } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        }
      }
      window.addEventListener('keydown', onKey, true);
      state.annotating = true;
    });
  }

  // ---------- Elegir una zona (como ⌘⇧4 / ⌘⇧5 en la Mac) ----------
  // Devuelve {x, y, w, h} en píxeles de la ventana, o null para "toda la pestaña".
  // Rechaza con NotAllowedError si se cancela.
  function selectRegion(action) {
    return new Promise((resolve, reject) => {
      const sel = document.createElement('div');
      sel.className = 'region';
      sel.innerHTML = `
        <div class="region-box" hidden><span class="region-size"></span></div>
        <div class="region-hint" role="dialog" aria-label="${L('Elegir zona')}">
          <span>${L(action === 'rec' ? L('Arrastrá para elegir la zona a grabar') : L('Arrastrá para elegir la zona a capturar'))}</span>
          <button type="button" data-r="full">${L('Toda la pestaña')} <kbd>Enter</kbd></button>
          <button type="button" data-r="cancel">${L('Cancelar')} <kbd>Esc</kbd></button>
        </div>`;
      root.appendChild(sel);
      state.selecting = true;
      const box = sel.querySelector('.region-box');
      const size = sel.querySelector('.region-size');
      const hint = sel.querySelector('.region-hint');
      let start = null;
      let rect = null;

      const finish = (val, cancel) => {
        window.removeEventListener('keydown', onKey, true);
        sel.remove();
        setTimeout(() => (state.selecting = false), 0);
        if (cancel) reject(Object.assign(new Error('Cancelado'), { name: 'NotAllowedError' }));
        else resolve(val);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          finish(null, true);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          finish(null);
        }
      };
      window.addEventListener('keydown', onKey, true);
      hint.querySelector('[data-r="full"]').addEventListener('click', () => finish(null));
      hint.querySelector('[data-r="cancel"]').addEventListener('click', () => finish(null, true));
      hint.addEventListener('pointerdown', (e) => e.stopPropagation());

      const draw = () => {
        box.hidden = false;
        box.style.left = rect.x + 'px';
        box.style.top = rect.y + 'px';
        box.style.width = rect.w + 'px';
        box.style.height = rect.h + 'px';
        size.textContent = `${Math.round(rect.w)} × ${Math.round(rect.h)}`;
        sel.classList.add('dragging');
      };
      sel.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        sel.setPointerCapture(e.pointerId);
        start = { x: e.clientX, y: e.clientY };
        rect = { x: start.x, y: start.y, w: 0, h: 0 };
      });
      sel.addEventListener('pointermove', (e) => {
        if (!start) return;
        const x = Math.max(0, Math.min(e.clientX, innerWidth));
        const y = Math.max(0, Math.min(e.clientY, innerHeight));
        rect = { x: Math.min(start.x, x), y: Math.min(start.y, y), w: Math.abs(x - start.x), h: Math.abs(y - start.y) };
        draw();
      });
      sel.addEventListener('pointerup', () => {
        if (!start) return;
        start = null;
        // Un clic sin arrastrar no elige nada: sigue esperando
        if (!rect || rect.w < 24 || rect.h < 24) {
          box.hidden = true;
          sel.classList.remove('dragging');
          return;
        }
        finish(rect);
      });
    });
  }

  function hideUI() {
    const els = [overlay, layer, popwrap, panel, tab, hls].concat(IS_B ? [dock, addq] : []);
    const prev = els.map((el) => el.style.visibility);
    els.forEach((el) => (el.style.visibility = 'hidden'));
    toast.classList.remove('show');
    return () => els.forEach((el, i) => (el.style.visibility = prev[i]));
  }

  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))));

  // Captura lo que se ve en pantalla (o una zona) sin los elementos de Comentalo, y marca el pin
  async function captureScreen() {
    const target = state.draft ? posOf(state.draft) : (() => {
      const t = findThread(state.openId);
      return t ? posOf(t) : null;
    })();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const restore = hideUI();
    let region;
    let res;
    let marks = [];
    try {
      region = await selectRegion('shot');
      marks = await annotateRegion(region || { x: 0, y: 0, w: vw, h: vh });
      await nextFrame();
      await nextFrame();
      res = await chrome.runtime.sendMessage({ type: 'capture' });
    } finally {
      restore();
    }
    if (!res || !res.dataUrl) throw new Error((res && res.error) || L('Chrome no permitió capturar esta pestaña'));

    const img = await loadImg(res.dataUrl);
    const sx = img.naturalWidth / vw;
    const sy = img.naturalHeight / vh;
    const r = region || { x: 0, y: 0, w: vw, h: vh };
    const srcW = r.w * sx;
    const srcH = r.h * sy;
    const k = Math.min(1, MAX_SIDE / Math.max(srcW, srcH));
    const c = document.createElement('canvas');
    c.width = Math.round(srcW * k);
    c.height = Math.round(srcH * k);
    const g = c.getContext('2d');
    g.drawImage(img, r.x * sx, r.y * sy, srcW, srcH, 0, 0, c.width, c.height);
    marks.forEach((m) => drawMark(g, m, sx * k, true));

    // Pin dibujado en la captura, si cae dentro de la zona
    if (target && target.x >= r.x && target.x <= r.x + r.w && target.y >= r.y && target.y <= r.y + r.h) {
      const s = sx * k;
      const x = (target.x - r.x) * s;
      const y = (target.y - r.y) * s;
      const rad = 14 * s;
      g.save();
      g.translate(x, y - 2 * rad);
      g.beginPath();
      g.moveTo(0, 2 * rad);
      g.lineTo(0, rad);
      g.arc(rad, rad, rad, Math.PI, 0.5 * Math.PI, false);
      g.closePath();
      g.shadowColor = 'rgba(0,0,0,.3)';
      g.shadowBlur = 6 * s;
      g.fillStyle = ACCENT;
      g.fill();
      g.shadowColor = 'transparent';
      g.lineWidth = 2.5 * s;
      g.strokeStyle = '#fff';
      g.stroke();
      g.restore();
    }
    return toDataURL(c);
  }

  // GIF y videos se guardan tal cual, para no perder la animación
  const MAX_MEDIA_BYTES = 12 * 1024 * 1024;
  function readMedia(file) {
    return new Promise((res, rej) => {
      if (file.size > MAX_MEDIA_BYTES) {
        rej(new Error(L('El archivo pesa {mb} MB. El máximo es 12 MB: probá con un video más corto.', { mb: (file.size / 1048576).toFixed(1) })));
        return;
      }
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = () => rej(new Error(L('No se pudo leer el archivo')));
      r.readAsDataURL(file);
    });
  }

  // Graba un video corto de la pestaña o de una zona (sin los elementos de Comentalo)
  const MAX_REC_SECONDS = 15;
  async function recordTab() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) {
      throw new Error(L('Este navegador no permite grabar la pestaña'));
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30, width: { max: 2560 }, height: { max: 1600 } },
        audio: false,
        preferCurrentTab: true,
        selfBrowserSurface: 'include',
        surfaceSwitching: 'exclude',
      });
    } catch (err) {
      if (err && err.name === 'NotAllowedError') throw err;
      throw new Error(L('Esta página no permite grabar la pantalla. Podés grabar con la Mac (⌘⇧5) y arrastrar el video.'));
    }

    state.recording = true;
    const restore = hideUI();
    const stopStream = () => stream.getTracks().forEach((tr) => tr.stop());

    // 1. Elegir la zona
    let region;
    try {
      region = await selectRegion('rec');
    } catch (err) {
      stopStream();
      restore();
      state.recording = false;
      throw err;
    }

    // 2. Si hay zona, recortar cada cuadro en un canvas y grabar el canvas
    let recStream = stream;
    let drawTimer = null;
    let frame = null;
    if (region) {
      const video = document.createElement(L('video'));
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play().catch(() => {});
      if (!video.videoWidth) await new Promise((r) => video.addEventListener('loadedmetadata', r, { once: true }));
      const sx = video.videoWidth / innerWidth;
      const sy = video.videoHeight / innerHeight;
      const srcW = region.w * sx;
      const srcH = region.h * sy;
      const k = Math.min(1, 1600 / Math.max(srcW, srcH));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(2, Math.round((srcW * k) / 2) * 2);
      canvas.height = Math.max(2, Math.round((srcH * k) / 2) * 2);
      const g = canvas.getContext('2d');
      const drawFrame = () => g.drawImage(video, region.x * sx, region.y * sy, srcW, srcH, 0, 0, canvas.width, canvas.height);
      drawFrame();
      drawTimer = setInterval(drawFrame, 1000 / 30);
      recStream = canvas.captureStream(30);

      // Marco alrededor de la zona (afuera del recorte, no sale en el video)
      frame = document.createElement('div');
      frame.className = 'rec-frame';
      Object.assign(frame.style, {
        left: region.x - 3 + 'px',
        top: region.y - 3 + 'px',
        width: region.w + 6 + 'px',
        height: region.h + 6 + 'px',
      });
      root.appendChild(frame);
    }

    const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(recStream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 1_500_000 });
    const chunks = [];
    rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);

    const bar = document.createElement('div');
    bar.className = 'rec-bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'assertive');
    root.appendChild(bar);
    const say = (html) => (bar.innerHTML = html);
    // Con zona elegida, la barra puede quedar visible si no se superpone con la zona
    const barOverlaps = () => {
      if (!region) return true;
      const b = bar.getBoundingClientRect();
      return !(b.right < region.x - 4 || b.left > region.x + region.w + 4 || b.bottom < region.y - 4 || b.top > region.y + region.h + 4);
    };

    return new Promise((resolve, reject) => {
      let timer;
      let done = false;
      const stop = () => {
        if (rec.state !== 'inactive') rec.stop();
        else finish();
      };
      const cleanup = () => {
        clearInterval(timer);
        clearInterval(drawTimer);
        stopStream();
        recStream.getTracks().forEach((tr) => tr.stop());
        bar.remove();
        if (frame) frame.remove();
        restore();
        state.recording = false;
        window.removeEventListener('keydown', onKey, true);
      };
      const finish = () => {
        if (done) return;
        done = true;
        cleanup();
        reject(Object.assign(new Error(L('Grabación cancelada')), { name: 'NotAllowedError' }));
      };
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          stop();
        }
      };
      window.addEventListener('keydown', onKey, true);
      stream.getVideoTracks()[0].addEventListener('ended', stop); // "Dejar de compartir" de Chrome
      rec.onstop = async () => {
        if (done) return;
        done = true;
        cleanup();
        const blob = new Blob(chunks, { type: (rec.mimeType || 'video/webm').split(';')[0] });
        if (!blob.size) return reject(new Error(L('La grabación quedó vacía')));
        try {
          resolve(await readMedia(blob));
        } catch (err) {
          reject(err);
        }
      };

      // Cuenta regresiva
      let n = 3;
      const tick = () => {
        if (done) return;
        if (n > 0) {
          say(`<span class="dot" aria-hidden="true"></span>${L('Empieza en {n}… · Para terminar: <kbd>Esc</kbd> o “Dejar de compartir” · máx. {max} s', { n, max: MAX_REC_SECONDS })}`);
          n--;
          setTimeout(tick, 900);
          return;
        }
        const showBar = region && !barOverlaps();
        if (!showBar) bar.style.visibility = 'hidden';
        setTimeout(() => {
          if (done) return;
          rec.start(500);
          const t0 = Date.now();
          timer = setInterval(() => {
            const sec = Math.floor((Date.now() - t0) / 1000);
            if (showBar) say(`<span class="dot" aria-hidden="true"></span>${L('Grabando · 0:{s} de 0:{max} · <kbd>Esc</kbd> para terminar', { s: String(sec).padStart(2, '0'), max: MAX_REC_SECONDS })}`);
            if ((Date.now() - t0) / 1000 >= MAX_REC_SECONDS) stop();
          }, 250);
        }, 150);
      };
      tick();
    });
  }

  function openLightbox(src) {
    closeLightbox();
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', isVideo(src) ? L('Video del comentario') : L('Imagen del comentario'));
    const ext = mediaExt(src);
    lb.innerHTML = `${isVideo(src) ? `<video src="${src}" controls autoplay loop playsinline></video>` : `<img src="${src}" alt="${L('Imagen del comentario')}">`}
      <div class="lb-bar">
        <a href="${src}" download="comentalo-${new Date().toISOString().slice(0, 10)}.${ext}">${L('Descargar')}</a>
        <button type="button">${L('Cerrar')}</button>
      </div>`;
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.tagName === 'BUTTON') closeLightbox();
    });
    root.appendChild(lb);
    state.lightbox = lb;
    lb.querySelector('button').focus();
  }

  function closeLightbox() {
    if (state.lightbox) {
      state.lightbox.remove();
      state.lightbox = null;
    }
  }

  // ---------- Posiciones ----------
  function layout() {
    if (IS_B) layoutB();
    const pw = panelWidth();
    const minX = state.panelLeft ? pw : 0;
    const vw = window.innerWidth - (state.panelLeft ? 0 : pw);
    const vh = window.innerHeight;
    let anchor = null;

    layer.querySelectorAll('.pin').forEach((pin) => {
      let p;
      if (pin.dataset.draft) {
        p = posOf(state.draft);
        anchor = p;
      } else {
        const t = findThread(pin.dataset.id);
        if (!t) return;
        p = posOf(t);
        if (t.id === state.openId) anchor = p;
      }
      // El pin apunta con su esquina inferior izquierda
      pin.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y - 32)}px)`;
    });

    const pop = popwrap.querySelector('.pop');
    if (pop && anchor) {
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const pinCenterY = anchor.y - 16;
      // La caja va a la derecha del pin; si no entra, a la izquierda
      let left = anchor.x + 40;
      if (left + w > vw - 8 && anchor.x - w - 8 >= minX + 8) left = anchor.x - w - 8;
      let top = pinCenterY - 22;
      left = Math.max(minX + 8, Math.min(left, vw - w - 8));
      top = Math.max(8, Math.min(top, vh - h - 8));
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    }
  }


  // ---------- Versión B: inspector (texto o elemento) ----------
  const qCache = new Map();
  let hovEl = null;
  let downAt = null;

  function bActive() {
    return IS_B && state.mode && state.visible && state.tool === 'comment';
  }
  function bPointer() {
    return IS_B && state.mode && state.visible && state.tool === 'pointer';
  }
  function applyTool() {
    if (!IS_B) return;
    const on = state.mode && state.visible;
    // En la versión B no se usa la capa que tapa la página: así se puede seleccionar texto
    overlay.classList.remove('on');
    document.documentElement.classList.toggle('comentalo-inspect', on && state.tool === 'pointer');
    document.documentElement.classList.toggle('comentalo-comment', on && state.tool === 'comment');
    dock.hidden = true; // una sola herramienta: comentar (inspecciona y deja seleccionar texto)
    dock.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
    hovEl = null;
    if (!(on && state.tool === 'pointer')) clearPending();
    schedule();
  }
  if (IS_B) {
    const st = document.createElement('style');
    st.id = 'comentalo-inspect-style';
    // Igual al pin del comentario nuevo: burbuja azul con un +
    const plusCursor =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">' +
          '<path d="M2.5 25.5V14A11.5 11.5 0 1 1 14 25.5z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="4" stroke-linejoin="round"/>' +
          '<path d="M2.5 25.5V14A11.5 11.5 0 1 1 14 25.5z" fill="#0A6FC0" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M14 9.5v9M9.5 14h9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'
      );
    const textCursor =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="28" viewBox="0 0 10 28"><rect x="2" y="1" width="6" height="26" rx="3" fill="#0A6FC0" stroke="#1e1e1e" stroke-width="1.5"/></svg>');
    const TEXTY = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, label, td, th, dt, dd, pre, code, q, cite, span, em, strong, b, i, small, a, summary';
    st.textContent = `
      html.comentalo-inspect ::selection, html.comentalo-comment ::selection { background: rgba(10, 111, 192, .3) !important; }
      html.comentalo-comment, html.comentalo-comment * { cursor: url("${plusCursor}") 3 25, crosshair !important; }
      html.comentalo-comment :is(${TEXTY}) { user-select: text !important; -webkit-user-select: text !important; }
      html.comentalo-comment.comentalo-selecting, html.comentalo-comment.comentalo-selecting * { cursor: url("${textCursor}") 5 14, text !important; }
      html.comentalo-comment a, html.comentalo-comment a *, html.comentalo-comment img { -webkit-user-drag: none !important; }`;
    (document.head || document.documentElement).appendChild(st);
    dock.querySelectorAll('[data-tool]').forEach((b) =>
      b.addEventListener('click', () => {
        state.tool = b.dataset.tool;
        applyTool();
      })
    );
    addq.addEventListener('mousedown', (e) => e.preventDefault()); // no perder la selección
    addq.addEventListener('click', startQuoteDraft);
  }

  const isOurs = (e) => e.composedPath().includes(host);
  // Fuera del modo comentario, un clic en la página cierra el hilo abierto
  window.addEventListener('mousedown', (e) => {
    if (!state.mode && state.openId && !isOurs(e) && !replyPending()) closeAll();
  }, true);

  function clearPending() {
    state.pendingQuote = null;
    if (addq) addq.hidden = true;
  }

  // Antes de crear un borrador: mismas reglas que el clic del modo comentario
  function canStartDraft() {
    if (state.draft && draftHasText()) {
      const ta = popwrap.querySelector('textarea');
      if (ta) ta.focus();
      return false;
    }
    if (state.openId) {
      if (!replyPending()) closeAll();
      return false;
    }
    return true;
  }

  function lastRect(range) {
    const rs = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
    return rs[rs.length - 1] || range.getBoundingClientRect();
  }

  function describeEl(el) {
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role');
    let name;
    if (/^h[1-6]$/.test(tag)) name = L('Título');
    else if (tag === 'p') name = L('Párrafo');
    else if (tag === 'a') name = L('Link');
    else if (tag === 'button' || role === 'button') name = L('Botón');
    else if (['img', 'picture', 'svg', 'canvas', 'figure'].includes(tag)) name = L('Imagen');
    else if (tag === 'video') name = L('Video');
    else if (['input', 'textarea', 'select'].includes(tag)) name = L('Campo');
    else if (tag === 'label') name = L('Etiqueta');
    else if (tag === 'li') name = L('Ítem de lista');
    else if (tag === 'ul' || tag === 'ol') name = L('Lista');
    else if (tag === 'nav') name = L('Menú');
    else if (tag === 'header') name = L('Encabezado');
    else if (tag === 'footer') name = L('Pie de página');
    else if (tag === 'form') name = L('Formulario');
    else if (tag === 'table') name = L('Tabla');
    else if (['section', 'article', 'main', 'aside'].includes(tag)) name = L('Sección');
    else if (['span', 'strong', 'em', 'b', 'i', 'small', 'code'].includes(tag)) name = L('Texto');
    else name = L('Bloque');
    return { name, tag: tag.toUpperCase() };
  }
  const elLabel = (el) => {
    const d = describeEl(el);
    return `${d.name} · ${d.tag}`;
  };

  function startQuoteDraft() {
    const pq = state.pendingQuote;
    if (!pq) return;
    clearPending();
    if (!canStartDraft()) return;
    const range = pq.range;
    const text = range.toString().replace(/\s+/g, ' ').trim().slice(0, 600);
    const elOf = (n) => (n.nodeType === 1 ? n : n.parentElement) || document.body;
    const container = elOf(range.commonAncestorContainer);
    const endEl = elOf(range.endContainer);
    const lines = lineRects(range);
    const fr = lines[0] || lastRect(range);
    const x = fr.right, y = fr.top + 2;
    const r = endEl.getBoundingClientRect();
    state.draft = {
      selector: cssPath(endEl),
      xPct: r.width ? (x - r.left) / r.width : 0,
      yPct: r.height ? (y - r.top) / r.height : 0,
      pageX: x + window.scrollX,
      pageY: y + window.scrollY,
      quote: { text, selector: cssPath(container) },
    };
    qCache.set('draft', range.cloneRange());
    try {
      getSelection().removeAllRanges();
    } catch (_) {}
    render();
  }

  async function startElementDraft(el, x, y) {
    if (!canStartDraft()) return;
    const r = el.getBoundingClientRect();
    state.draft = {
      selector: cssPath(el),
      xPct: r.width ? (x - r.left) / r.width : 0,
      yPct: r.height ? (y - r.top) / r.height : 0,
      pageX: x + window.scrollX,
      pageY: y + window.scrollY,
      target: cssPath(el),
      targetLabel: elLabel(el),
      preImages: [],
    };
    hovEl = null;
    render();
    const draft = state.draft;
    if (!DEMO) {
      // La caja aparece ya; la captura se toma al enviar (o al tocar "Con captura")
      draft.wantShot = true;
      const pop = popwrap.querySelector('.pop.new');
      if (pop && pop.__refresh) pop.__refresh();
      return;
    }
    if (typeof window.__comentaloDemoCapture !== 'function') return;
    try {
      const src = await window.__comentaloDemoCapture(el);
      if (state.draft !== draft || !src) return;
      draft.preImages.unshift(src);
      draft.hasAuto = true;
      const pop = popwrap.querySelector('.pop.new');
      if (pop && pop.__refresh) pop.__refresh();
    } catch (_) {}
  }

  // Captura el elemento comentado. Si quedó fuera de la pantalla, va y vuelve.
  async function captureTarget(selector) {
    let el = null;
    try { el = document.querySelector(selector); } catch (_) {}
    if (!el) return null;
    const x = window.scrollX, y = window.scrollY;
    let r = el.getBoundingClientRect();
    const away = r.bottom < 40 || r.top > window.innerHeight - 40;
    if (away) {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      r = el.getBoundingClientRect();
    }
    try {
      return await captureRect(r);
    } finally {
      if (away) window.scrollTo({ left: x, top: y, behavior: 'instant' });
    }
  }

  // El comentario ya está guardado: se le suma la captura apenas está lista
  async function attachShot(t) {
    try {
      const src = await captureTarget(t.target);
      if (!src || !state.threads.includes(t) || !t.comments[0]) return;
      t.comments[0].images = [src, ...(t.comments[0].images || [])];
      t.shot = true;
      await save();
      syncShare(t);
      render();
    } catch (err) {
      showToast(esc((err && err.message) || L('No se pudo capturar la pantalla')), 3500);
    }
  }

  async function captureRect(r) {
    const vw = window.innerWidth, vh = window.innerHeight, pad = 8;
    const x = Math.max(0, r.left - pad), y = Math.max(0, r.top - pad);
    const w = Math.min(vw, r.right + pad) - x, h = Math.min(vh, r.bottom + pad) - y;
    if (w < 4 || h < 4) return null;
    const restore = hideUI();
    let res;
    try {
      await nextFrame();
      res = await chrome.runtime.sendMessage({ type: 'capture' });
    } finally {
      restore();
    }
    if (!res || !res.dataUrl) throw new Error((res && res.error) || L('Chrome no permitió capturar esta pestaña'));
    const img = await loadImg(res.dataUrl);
    const sx = img.naturalWidth / vw, sy = img.naturalHeight / vh;
    const k = Math.min(1, MAX_SIDE / Math.max(w * sx, h * sy));
    const c = document.createElement('canvas');
    c.width = Math.round(w * sx * k);
    c.height = Math.round(h * sy * k);
    c.getContext('2d').drawImage(img, x * sx, y * sy, w * sx, h * sy, 0, 0, c.width, c.height);
    return toDataURL(c);
  }

  // Vuelve a encontrar el texto citado en la página (por el texto, dentro de su contenedor)
  function quoteRange(key, q) {
    const cached = qCache.get(key);
    if (cached && cached.startContainer.isConnected && cached.endContainer.isConnected && !cached.collapsed) return cached;
    let base = null;
    try {
      base = document.querySelector(q.selector);
    } catch (_) {}
    for (const scope of [base, document.body]) {
      if (!scope) continue;
      const r = findText(scope, q.text);
      if (r) {
        qCache.set(key, r);
        return r;
      }
    }
    qCache.set(key, null);
    return null;
  }
  function findText(scope, needle) {
    const want = needle.replace(/\s+/g, ' ').trim();
    if (!want) return null;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest('script,style,noscript,comentalo-root') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let flat = '', map = [], prevSpace = true, n;
    while ((n = walker.nextNode())) {
      const t = n.nodeValue;
      for (let i = 0; i < t.length; i++) {
        const sp = /\s/.test(t[i]);
        if (sp && prevSpace) continue;
        flat += sp ? ' ' : t[i];
        map.push([n, i]);
        prevSpace = sp;
      }
      if (flat.length > 400000) break;
    }
    const at = flat.indexOf(want);
    if (at < 0) return null;
    const a = map[at], b = map[at + want.length - 1];
    const r = document.createRange();
    r.setStart(a[0], a[1]);
    r.setEnd(b[0], b[1] + 1);
    return r;
  }

  function lineRects(range) {
    const out = [];
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const last = out[out.length - 1];
      if (last && Math.abs(last.top - r.top) < r.height * 0.5) {
        last.left = Math.min(last.left, r.left);
        last.right = Math.max(last.right, r.right);
        last.bottom = Math.max(last.bottom, r.bottom);
      } else out.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    return out;
  }

  function layoutB() {
    let html = '';
    const box = (el, cls) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!(r.width || r.height)) return;
      html += `<div class="${cls}" style="left:${r.left - 2}px;top:${r.top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px"></div>`;
      const d = describeEl(el);
      const ty = r.top - 24 < 4 ? r.top + 4 : r.top - 24;
      html += `<div class="eltag" style="left:${Math.max(4, r.left - 2)}px;top:${ty}px">${esc(d.name)}<small>${d.tag}</small></div>`;
    };
    const sel = (s) => {
      try {
        return s ? document.querySelector(s) : null;
      } catch (_) {
        return null;
      }
    };
    if (state.visible) {
      const list = [...state.threads, ...state.remote].filter((t) => t.quote && (state.showResolved || !t.resolved));
      for (const t of list) {
        const rg = quoteRange(t.id, t.quote);
        if (!rg) continue;
        const on = t.id === state.openId ? ' on' : '';
        for (const r of lineRects(rg)) html += `<div class="hl${on}" style="left:${r.left - 2}px;top:${r.top - 1}px;width:${r.right - r.left + 4}px;height:${r.bottom - r.top + 2}px"></div>`;
      }
      if (state.draft && state.draft.quote) {
        const rg = qCache.get('draft');
        if (rg) for (const r of lineRects(rg)) html += `<div class="hl on" style="left:${r.left - 2}px;top:${r.top - 1}px;width:${r.right - r.left + 4}px;height:${r.bottom - r.top + 2}px"></div>`;
      }
      const open = state.openId && findThread(state.openId);
      if (state.draft && state.draft.target) box(sel(state.draft.target), 'selbox');
      else if (open && open.target) box(sel(open.target), 'selbox');
      if (bActive() && hovEl && !state.pendingQuote && !(state.draft && state.draft.target)) box(hovEl, 'hov');
    }
    hls.innerHTML = html;
    if (state.pendingQuote) {
      const lr = lastRect(state.pendingQuote.range);
      addq.style.left = Math.min(window.innerWidth - 40, lr.right + 6) + 'px';
      addq.style.top = Math.max(6, lr.top - 26) + 'px';
      addq.hidden = false;
    }
  }

  // Herramienta Comentar: el puntero inspecciona (recuadra el elemento de abajo)
  function elementAt(x, y) {
    const el = document.elementsFromPoint(x, y).find((n) => n !== host && !host.contains(n));
    return el && el !== document.documentElement ? el : null;
  }
  if (IS_B) {
    // Herramienta Comentar: recuadra el elemento de abajo, deja seleccionar texto
    // y bloquea los clics de la página (links, botones) mientras está activa
    let downAt = null;
    let dragging = false;
    const setSelecting = (on) => document.documentElement.classList.toggle('comentalo-selecting', on);
    const block = (e) => {
      if (!bActive() || isOurs(e)) return;
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!bActive() || isOurs(e)) return;
        // Recién al empezar a arrastrar, el puntero pasa a ser el de texto
        if (downAt && e.buttons && !dragging && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) {
          dragging = true;
          setSelecting(true);
        }
        const el = e.buttons ? null : e.target;
        const next = el && el !== document.documentElement && el !== document.body ? el : null;
        if (next !== hovEl) {
          hovEl = next;
          schedule();
        }
      },
      true
    );
    window.addEventListener(
      'mousedown',
      (e) => {
        if (!bActive() || isOurs(e) || e.button !== 0) return;
        block(e);
        downAt = { x: e.clientX, y: e.clientY };
        dragging = false;
        if (state.pendingQuote) {
          clearPending();
          schedule();
        }
      },
      true
    );
    window.addEventListener(
      'mouseup',
      (e) => {
        if (!downAt) return;
        setSelecting(false);
        if (!bActive() || isOurs(e)) {
          downAt = null;
          return;
        }
        block(e);
        const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4;
        downAt = null;
        const target = e.target;
        const pt = { x: e.clientX, y: e.clientY };
        setTimeout(() => {
          const s = getSelection();
          if (s && !s.isCollapsed && s.rangeCount && s.toString().trim()) {
              state.pendingQuote = { range: s.getRangeAt(0).cloneRange() };
            startQuoteDraft(); // como en Tonen: al soltar se abre el comentario
            return;
          }
          if (moved) return;
          if (target === document.body || target === document.documentElement) {
            if (!canStartDraft()) return;
            const br = document.body.getBoundingClientRect();
            state.draft = {
              selector: 'body',
              xPct: br.width ? (pt.x - br.left) / br.width : 0,
              yPct: br.height ? (pt.y - br.top) / br.height : 0,
              pageX: pt.x + window.scrollX,
              pageY: pt.y + window.scrollY,
            };
            render();
            return;
          }
          startElementDraft(target, pt.x, pt.y);
        }, 0);
      },
      true
    );
    ['pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach((t) => window.addEventListener(t, block, true));
    // Que arrastrar sobre un link seleccione su texto en vez de mover el link
    window.addEventListener(
      'dragstart',
      (e) => {
        if (!bActive() || isOurs(e)) return;
        e.preventDefault();
      },
      true
    );
    ['click', 'dblclick', 'auxclick'].forEach((t) =>
      window.addEventListener(
        t,
        (e) => {
          if (!bActive() || isOurs(e)) return;
          e.preventDefault();
          block(e);
        },
        true
      )
    );
    // Herramienta Cursor: la página funciona normal; al seleccionar texto aparece el +
    window.addEventListener(
      'mousedown',
      (e) => {
        if (!bPointer() || isOurs(e)) return;
        if (state.pendingQuote) {
          clearPending();
          schedule();
        }
      },
      true
    );
    window.addEventListener(
      'mouseup',
      (e) => {
        if (!bPointer() || isOurs(e)) return;
        setTimeout(() => {
          const s = getSelection();
          if (s && !s.isCollapsed && s.rangeCount && s.toString().trim()) {
            state.pendingQuote = { range: s.getRangeAt(0).cloneRange() };
            schedule();
          }
        }, 0);
      },
      true
    );
    document.addEventListener('selectionchange', () => {
      if (!state.pendingQuote) return;
      const s = getSelection();
      if (!s || s.isCollapsed) {
        clearPending();
        schedule();
      }
    });
    window.addEventListener(
      'keydown',
      (e) => {
        if (!(IS_B && state.mode && state.visible) || isOurs(e) || e.metaKey || e.ctrlKey || e.altKey) return;
        const ae = document.activeElement;
        if (ae && (ae.isContentEditable || /^(input|textarea|select)$/i.test(ae.tagName))) return;
        const k = e.key.toLowerCase();
        if (k === 'c' && state.pendingQuote) {
          e.preventDefault();
          e.stopPropagation();
          startQuoteDraft();
        }
      },
      true
    );
  }

  let raf = 0;
  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      layout();
    });
  };
  window.addEventListener('scroll', schedule, { capture: true, passive: true });
  window.addEventListener('resize', schedule);
  new MutationObserver((muts) => {
    if (muts.every((m) => m.target === host)) return;
    schedule();
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true });

  // Navegación dentro de apps de una sola página
  setInterval(() => {
    const k = keyFor(location);
    if (k !== pageKey) {
      pageKey = k;
      state.draft = null;
      state.openId = null;
      state.remote = [];
      load();
    }
  }, 800);

  // ---------- Mensajes del popup ----------
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'toggleMode') setMode(!state.mode);
    if (msg.type === 'toggleVisible') toggleVisible();
    if (msg.type === 'escape') {
      if (state.lightbox) closeLightbox();
      else if (state.menu) closeMenu();
      else if (state.draft || state.openId) closeAll();
      else if (state.mode) setMode(false);
    }
    if (msg.type === 'focus') focusThread(msg.id);
    if (msg.type === 'ping') reply({ ok: true, key: pageKey });
  });

  chrome.storage.local.get('team').then((r) => setTeam(r.team)).catch(() => {}).then(load);
})();
