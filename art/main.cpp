// Bakes every part into one block: assets/svet.bin = [u32 length][json][vertices 20 B][indices u16 per part].
#include "praha.h"
#include "dilna.h"
#if __has_include("vybava.h")
#include "vybava.h"
#endif
#if __has_include("bajne.h")
#include "bajne.h"
#endif
#if __has_include("kraje.h")
#include "kraje.h"
#endif
#include <sys/stat.h>
static uint64_t fnv(const void* p, size_t n, uint64_t h) { const uint8_t* b = (const uint8_t*)p; for (size_t i = 0; i < n; i++) h = (h ^ b[i]) * 1099511628211ull; return h; }
static const int VERSION = 4;
template <class T> static void put(FILE* f, const vector<T>& v) { uint32_t n = v.size(); fwrite(&n, 4, 1, f); fwrite(v.data(), sizeof(T), n, f); }
template <class T> static void get(FILE* f, vector<T>& v) { uint32_t n = 0; if (fread(&n, 4, 1, f)) v.resize(n); if (fread(v.data(), sizeof(T), n, f)) {} }
int main() {
  mkdir("cache", 0755); vector<Mesh> all; int fresh = 0;
  for (auto& q : MODELS) { Model m; m.name = q.first; q.second(m); uint64_t h = fnv(&VERSION, 4, 1469598103934665603ull); float g0[4] = {(float)m.tris, m.detail, m.gradLo, m.gradHi}; h = fnv(g0, 16, h);
    for (auto& p : m.P) { int a[4] = {p.t, p.kind, p.op, p.grp}; h = fnv(a, 16, h); h = fnv(&p.p, sizeof(V) + sizeof(M3) + sizeof(V), h); float g[16] = {p.k, p.r, p.r2, p.h, p.sc.x, p.sc.y, p.sc.z, p.shell, (float)p.nc, p.var, p.bump, p.glow, p.wear, p.seed, (float)p.fn, p.fa}; h = fnv(g, 64, h); h = fnv(p.cn, sizeof p.cn, h); h = fnv(p.co, sizeof p.co, h); h = fnv(&p.b1, sizeof(V) * 3, h); }
    string path = "cache/" + q.first + ".bin"; Mesh o; FILE* f = fopen(path.c_str(), "rb"); uint64_t old = 0; if (f && fread(&old, 8, 1, f) != 1) old = 0;
    if (f && old == h) { o.name = q.first; if (fread(&o.ext, 4, 1, f)) {} get(f, o.p); get(f, o.n); get(f, o.c); get(f, o.m); get(f, o.i); get(f, o.lo); fclose(f); }
    else { if (f) fclose(f); o = build(m); f = fopen(path.c_str(), "wb"); fwrite(&h, 8, 1, f); fwrite(&o.ext, 4, 1, f); put(f, o.p); put(f, o.n); put(f, o.c); put(f, o.m); put(f, o.i); put(f, o.lo); fclose(f); fresh++; fprintf(stderr, "%-14s %4zu v %4zu / %zu tris\n", o.name.c_str(), o.p.size(), o.i.size() / 3, o.lo.size() / 3); }
    all.push_back(o); }
  string js = "["; vector<uint8_t> vb; vector<uint16_t> ib; int tv = 0, tt = 0, tl = 0; char b[400];
  for (auto& o : all) { V lo(1e9f), hi(-1e9f); float rad = 0; for (auto& q : o.p) { lo = V(std::min(lo.x, q.x), std::min(lo.y, q.y), std::min(lo.z, q.z)); hi = V(std::max(hi.x, q.x), std::max(hi.y, q.y), std::max(hi.z, q.z)); rad = std::max(rad, len(q)); }
    snprintf(b, 400, "%s[\"%s\",%zu,%zu,%zu,%zu,%zu,%zu,%.5f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f]", js.size() > 1 ? "," : "", o.name.c_str(), vb.size() / 20, o.p.size(), ib.size(), o.i.size(), ib.size() + o.i.size(), o.lo.size(), o.ext, rad, lo.x, lo.y, lo.z, hi.x, hi.y, hi.z); js += b;
    for (size_t i = 0; i < o.p.size(); i++) { int16_t p[4] = {(int16_t)lroundf(o.p[i].x / o.ext * 32767), (int16_t)lroundf(o.p[i].y / o.ext * 32767), (int16_t)lroundf(o.p[i].z / o.ext * 32767), 0}; int8_t n[4] = {(int8_t)lroundf(o.n[i].x * 127), (int8_t)lroundf(o.n[i].y * 127), (int8_t)lroundf(o.n[i].z * 127), 0}; uint8_t r[20]; memcpy(r, p, 8); memcpy(r + 8, n, 4); memcpy(r + 12, &o.c[i * 4], 4); memcpy(r + 16, &o.m[i * 4], 4); vb.insert(vb.end(), r, r + 20); }
    for (auto i : o.i) ib.push_back(i); for (auto i : o.lo) ib.push_back(i); tv += o.p.size(); tt += o.i.size() / 3; tl += o.lo.size() / 3; }
  js += "]"; while (js.size() % 4) js += " "; FILE* f = fopen("../assets/svet.raw", "wb"); uint32_t n = js.size(), nv = vb.size(), ni = ib.size(); fwrite(&n, 4, 1, f); fwrite(js.data(), 1, n, f); fwrite(&nv, 4, 1, f); fwrite(vb.data(), 1, nv, f); fwrite(&ni, 4, 1, f); fwrite(ib.data(), 2, ni, f); fclose(f);
  fprintf(stderr, "%zu parts (%d new), %d vertices, %d triangles, %d far\n", all.size(), fresh, tv, tt, tl);
}
