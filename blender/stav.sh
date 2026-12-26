#!/bin/sh
# Builds the sculptor for Blender.
cd "$(dirname "$0")"; L=/home/claude/lib
[ -f $L/libmeshopt_pic.a ] || { (cd $L && for f in simplifier vcacheoptimizer vfetchoptimizer indexgenerator allocator quantization overdrawoptimizer; do g++ -O3 -march=native -fPIC -c meshoptimizer/src/$f.cpp -o /tmp/mp_$f.o; done; ar rcs libmeshopt_pic.a /tmp/mp_*.o); }
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -shared -fPIC -o libsochar.so sochar.cpp $L/libmeshopt_pic.a
