# Comentalo

Servidor y página para compartir comentarios de la extensión de Chrome **Comentalo** (comentarios tipo Figma en cualquier web).

- `public/` — portada (`/`) y página de un comentario compartido (`/c/<id>`).
- `netlify/functions/share.mts` — API: `POST /api/share` (compartir o actualizar), `GET /api/c/:id` (leer), `DELETE /api/c/:id` (dejar de compartir, con el token de quien lo compartió).
- Los comentarios compartidos se guardan en Netlify Blobs (store `shared-comments`).

Publicado en https://comentalo.netlify.app

Diseñado por Mapa Bianchi

## Extensión

El código de la extensión de Chrome está en `extension/`. Para instalarla: `chrome://extensions` → Modo de desarrollador → **Cargar descomprimida** → elegir la carpeta `extension`.
