# Comentalo

Extensión de Chrome para dejar comentarios tipo Figma en cualquier web.

- **⌥ Option + C**: activa el modo comentario (funciona también en Google Sheets y Docs). Hacés clic donde quieras, escribís y con **Enter** publicás.
- **⌥ Option + Shift + C**: muestra u oculta los comentarios.
- **Esc**: cierra el comentario abierto o sale del modo comentario.

Podés adjuntar imágenes a cada comentario: con el botón de cámara capturás lo que se ve en pantalla (con el pin marcado), con el botón de imagen elegís un archivo, o pegás un screenshot con **⌘V** (en Mac, **⌘ + Ctrl + Shift + 4** recorta una zona y la copia). También se pueden arrastrar. Las imágenes se comprimen al guardarse; haciendo clic se ven en grande y se pueden descargar.

Cada comentario queda como un pin numerado sobre la página. Al abrirlo podés responder, editar, copiar, marcarlo como resuelto o borrarlo. Mientras el modo comentario está activo, un panel a la derecha lista los comentarios de esta página y de todas las webs donde comentaste, con buscador y filtro de resueltos. El ícono de la extensión muestra los comentarios de esta página y de todas las webs donde comentaste.

## Dónde se guardan

En el almacenamiento local de la extensión (`chrome.storage.local`), en tu navegador. Borrar el historial o las cookies no los afecta; solo se pierden si desinstalás la extensión. Desde **Ajustes** podés exportar una copia en JSON e importarla después.

Los comentarios se asocian a la dirección de la página sin los parámetros después del `?` ni el `#`. Cada pin se ancla al elemento donde hiciste clic, así sigue en su lugar si la ventana cambia de tamaño.

## Instalación

1. Descargá este repo (o el ZIP) y descomprimilo.
2. Abrí `chrome://extensions` y activá **Modo de desarrollador**.
3. Tocá **Cargar descomprimida** y elegí la carpeta `comentalo`.
4. Recargá las pestañas que ya tenías abiertas.

Los atajos se cambian en `chrome://extensions/shortcuts`.

---

Diseñado por Mapa Bianchi
