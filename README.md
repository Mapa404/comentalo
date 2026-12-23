# Comentalo

Extensión de Chrome para dejar comentarios en cualquier web —con capturas, GIF y videos cortos— y compartirlos con un link. Este repo tiene la extensión (`extension/`) y el sitio con la API (`public/` y `netlify/`).

- `public/` — portada (`/`) y página de un comentario compartido (`/c/<id>`).
- `public/instalar.html` — página para descargar e instalar la extensión (`public/comentalo.zip`).
- `netlify/functions/share.mts` — API: `POST /api/share` (compartir o actualizar), `GET /api/c/:id` (leer), `DELETE /api/c/:id` (dejar de compartir, con el token de quien lo compartió), `POST /api/media` y `GET /api/media/:file` (adjuntos de hasta 4 MB).
- Los comentarios compartidos se guardan en Netlify Blobs (stores `shared-comments` y `shared-media`).
- Al publicar una versión nueva de la extensión, regenerar `public/comentalo.zip` con la carpeta `extension` adentro, renombrada `comentalo`.

Publicado en https://comentalo.app

Diseñado por Mapa Bianchi

## Coméntalo xTeams (prueba cerrada)

Menciones con @, respuestas y aviso rojo en el ícono. Sale de la misma carpeta `extension/`, con `XTEAMS` encendido.

- `node scripts/build-xteams.mjs` — arma `dist/comentalo-xteams.zip`. En Coméntalo gratis (`scripts/build.sh`) queda apagado y no pide permisos nuevos.
- `netlify/functions/teams.mts` — API en `/api/teams/*`; guarda en Netlify Blobs (store `teams`).
- La entrada la habilita la variable `TEAMS_BETA_CODE` de Netlify. Si se borra, nadie nuevo puede entrar.
- `node --test tests/teams.test.mjs` — pruebas del servidor.

## Extensión

El código de la extensión de Chrome está en `extension/`. Para instalarla: `chrome://extensions` → Modo de desarrollador → **Cargar descomprimida** → elegir la carpeta `extension`.
