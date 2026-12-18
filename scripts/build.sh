#!/bin/sh
# Arma los ZIP de Comentalo (A) y Comentalo B (modo inspector) en dist/
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist/tmp
V=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' extension/manifest.json)

# A: tienda (manifest en la raíz) y descarga de la web (carpeta comentalo/)
(cd extension && zip -qrX "../dist/comentalo-$V-chrome-web-store.zip" . -x '.*' '*/.*')
cp -r extension dist/tmp/comentalo
(cd dist/tmp && zip -qrX ../../public/comentalo.zip comentalo -x '*/.*')

# B: mismo código con el modo inspector, como extensión aparte
cp -r extension dist/tmp/comentalo-b
sed -i.bak "s/  const VARIANT = 'A';/  const VARIANT = 'B';/" dist/tmp/comentalo-b/content.js && rm dist/tmp/comentalo-b/content.js.bak
sed -i.bak 's/"name": "Comentalo"/"name": "Comentalo B"/' dist/tmp/comentalo-b/manifest.json && rm dist/tmp/comentalo-b/manifest.json.bak
grep -q "VARIANT = 'B'" dist/tmp/comentalo-b/content.js
(cd dist/tmp && zip -qrX "../comentalo-b-$V.zip" comentalo-b -x '*/.*')
rm -rf dist/tmp
ls -la dist
