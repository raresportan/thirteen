#!/bin/sh
set -eu
cd "$(dirname "$0")"

output=${1:-dist}
mkdir -p "$output"
sed -e '/^<!-- browser-loading-screen -->$/r web/loading.html' \
  -e 's|<script src="game.js"></script>||' src/thirteen.html > "$output/index.html"
cp web/loading.js "$output/"
cp src/*.js src/*.png "$output/"
cp -R src/fonts "$output/"
python3 web/build-offline.py "$output"
