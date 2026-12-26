#!/bin/sh
# Paint the surfaces into assets/*.webp. Usage: sh art/tex.sh [names]
cd "$(dirname "$0")"; rm -rf /tmp/tex
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -o tex tex.cpp && ./tex "$@" && python3 - <<'P'
import glob, os
from PIL import Image
for p in sorted(glob.glob('/tmp/tex/*.ppm')):
    n = os.path.basename(p)[:-4]; q = (82 if n.startswith('praha') or n in ('detail', 'cracks') else 72) if n.endswith('_n') or n in ('detail', 'cracks') else 82
    Image.open(p).save(f'../assets/{n}.webp', quality=q, method=5); print(n, os.path.getsize(f'../assets/{n}.webp') // 1024, 'kB')
P
