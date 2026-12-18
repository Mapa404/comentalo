#!/bin/sh
# Arma los ZIP de Comentalo en dist/ (tienda) y public/comentalo.zip (descarga de la web)
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist/tmp
V=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' extension/manifest.json)

# Tienda (manifest en la raíz) y descarga de la web (carpeta comentalo/)
(cd extension && zip -qrX "../dist/comentalo-$V-chrome-web-store.zip" . -x '.*' '*/.*')
cp -r extension dist/tmp/comentalo
(cd dist/tmp && zip -qrX ../../public/comentalo.zip comentalo -x '*/.*')

# Demo de la landing: el mismo content script
mkdir -p public/demo && cp extension/content.js public/demo/content.js

rm -rf dist/tmp
ls -la dist
