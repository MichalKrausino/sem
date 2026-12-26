#!/bin/sh
# Sounds and the band, from nothing to assets/. The band needs two free sample libraries (CC0) from https://github.com/sgossner: vcsl and vsco-2-ce.
set -e
cd "$(dirname "$0")/.."
python3 music/sfx.py /tmp
ffmpeg -y -loglevel error -i /tmp/zvuky.wav -c:a aac -b:a 76k -ac 1 -movflags +faststart assets/zvuky.m4a
python3 - <<'E'
import json; J=json.load(open('/tmp/zvuky.json')); open('src/audio/table.ts','w').write('// Written by music/sfx.py: places of the sounds in zvuky.m4a.\nexport const SOUNDS: Record<string, [number, number]> = '+json.dumps(J)+';\n')
E
[ "$1" = kapela ] && python3 music/nastroje.py
ls -la assets/*.m4a
