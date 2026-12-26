#!/bin/sh
# Shapes, surfaces and pictures of the whole world, painted and baked in Blender (bpy). Only what changed is baked again.
#   sh tools/svet.sh           everything
#   PY=/path/to/python         python with bpy, numpy, opencv, pillow, rectpack
set -e
cd "$(dirname "$0")/../blender"
PY="${PY:-/home/claude/bl/env/bin/python}"
[ -f libsochar.so ] || sh stav.sh
"$PY" podlahy.py
"$PY" svet.py
/opt/npm-tools/node_modules/.bin/esbuild ../tools/obrazky.ts --bundle --format=esm --platform=node --outfile=../dist/obrazky.mjs --log-level=warning "--banner:js=globalThis.document={getElementById:()=>null,documentElement:{dataset:{}}};"
node ../dist/obrazky.mjs > obrazky.json
"$PY" obrazky.py
"$PY" svet.py bez
