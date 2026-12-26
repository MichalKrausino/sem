#!/bin/sh
# Bake all parts into assets/svet.bin. Unchanged ones come from cache/.
cd "$(dirname "$0")"
L=/home/claude/lib/libmeshopt.a
[ -f $L ] || { (cd /home/claude/lib && for f in simplifier vcacheoptimizer vfetchoptimizer indexgenerator allocator quantization overdrawoptimizer; do g++ -O3 -march=native -c meshoptimizer/src/$f.cpp -o /tmp/mo_$f.o; done; ar rcs $L /tmp/mo_*.o); }
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -o bake main.cpp $L && ./bake || exit 1
python3 -c "
import gzip,os
d=open('../assets/svet.raw','rb').read(); open('../assets/svet.bin','wb').write(gzip.compress(d,9)); os.remove('../assets/svet.raw'); print('svet.bin',os.path.getsize('../assets/svet.bin')//1024,'kB of',len(d)//1024)"
