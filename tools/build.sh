#!/bin/sh
# Everything the page needs in dist/web. Usage: sh tools/build.sh [dev]
set -e
cd "$(dirname "$0")/.."
B=/opt/npm-tools/node_modules/.bin
$B/tsc -p .
mkdir -p dist/web
[ -f dist/web/fonts.css ] || python3 tools/fonts.py
M=--minify; [ "$1" = dev ] && M=
$B/esbuild src/app/main.ts --bundle $M --format=esm --target=safari17,chrome115 --outfile=dist/web/hra.js --log-level=warning < /dev/null
cat dist/web/fonts.css src/ui/style.css src/ui/home.css src/ui/kovani.css > dist/web/all.css
$B/esbuild dist/web/all.css $M --target=safari17,chrome115 --outfile=dist/web/hra.css --log-level=warning < /dev/null
rm dist/web/all.css
for f in dist/web/*.webp dist/web/s_*.bin; do [ -f "assets/${f##*/}" ] || rm -f "$f"; done
for f in assets/*; do cp -u "$f" dist/web/; done
sed -e 's#%BASE%#./#g' -e 's#%HEAD%##' -e 's#%MAPA%##' -e 's#%hra.css%#hra.css#' -e 's#%hra.js%#hra.js#' web/index.html > dist/web/index.html
