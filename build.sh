#!/bin/sh
set -eu
cd "$(dirname "$0")"
app="The Thirteenth Passenger.app"
flags=-O
if [ "${1:-}" = test ]; then app=.work/Trial.app; flags="-D TEST"; fi
d=$app/Contents
mkdir -p "$d/MacOS" "$d/Resources"
cp src/Info.plist "$d/"
cp src/*.js src/*.html src/*.png "$d/Resources/"
cp -R src/fonts "$d/Resources/"
if [ "$app" = .work/Trial.app ];then cat test.js >> "$d/Resources/game.js";fi
if [ -f src/Thirteen.icns ];then cp src/Thirteen.icns "$d/Resources/";fi
if [ ! -f "$d/MacOS/Thirteen" ] || [ src/main.swift -nt "$d/MacOS/Thirteen" ];then
swiftc $flags -module-cache-path "${TMPDIR:-/tmp}/ThirteenModules" src/main.swift -o "$d/MacOS/Thirteen"
fi
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [ "$app" = .work/Trial.app ]; then "$d/MacOS/Thirteen";fi
