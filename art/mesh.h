// From soft shapes to small meshes: surface nets, simplification, colour, wear and shade in every vertex.
#pragma once
#include "sdf.h"
#include "/home/claude/lib/meshoptimizer/src/meshoptimizer.h"
struct Mesh { string name; vector<V> p, n; vector<uint8_t> c, m; vector<uint32_t> i, lo; float ext = 1; };
struct Surf { float rough, metal; int layer; float amp, freq; };
static Surf surf(Kind k) {
  switch (k) {
    case STONE: return {0.86f, 0, 1, 0.022f, 5.f}; case METAL: return {0.38f, 1, 2, 0.006f, 7}; case WOOD: return {0.78f, 0, 3, 0.008f, 6}; case CLOTH: return {0.95f, 0, 4, 0.01f, 5};
    case LEATHER: return {0.6f, 0, 5, 0.006f, 8}; case BONE: return {0.55f, 0, 6, 0.01f, 6}; case CLAY: case EARTH: return {0.9f, 0, 7, 0.026f, 4}; case CRYSTAL: case GEM: case ICE: return {0.1f, 0.25f, 8, 0, 1};
    case FUR: case HAIR: return {0.92f, 0, 9, 0.016f, 9}; case SKIN: return {0.62f, 0, 5, 0.006f, 6}; case BRICK: return {0.88f, 0, 1, 0.014f, 7}; case ROPE: return {0.9f, 0, 4, 0.01f, 14}; case SCALE: return {0.45f, 0.2f, 5, 0.01f, 9}; default: return {0.75f, 0, 0, 0, 1};
  }
}
static float disp(const Model& M, const Part& a, V p) { Surf s = surf(a.kind); if (s.amp == 0 || a.bump == 0) return 0; V q = p * s.freq + V(a.seed * 37, a.seed * 11, 3); float f = (fbm(q, 3) - 0.5f) * 2; if (a.kind == STONE || a.kind == CLAY || a.kind == BRICK) { V c = cellular(p * (s.freq * 0.55f) + V(a.seed * 5)); f = f * 0.8f - (1 - sstep(0.02f, 0.16f, c.y - c.x)) * 0.9f; } return f * s.amp * a.bump; }
static float dist(const Model& M, V p, int* part = nullptr) { Hit h = M.eval(p); if (part) *part = h.part; if (h.part < 0) return h.d; return fabsf(h.d) > 0.12f ? h.d : h.d - disp(M, M.P[h.part], p); }
static V gradD(const Model& M, V p, float e) { return V(dist(M, p + V(e, 0, 0)) - dist(M, p - V(e, 0, 0)), dist(M, p + V(0, e, 0)) - dist(M, p - V(0, e, 0)), dist(M, p + V(0, 0, e)) - dist(M, p - V(0, 0, e))) * (0.5f / e); }
static Mesh build(Model& M) {
  M.G = 12; M.bounds(); Mesh o; o.name = M.name; V sz = M.hi - M.lo; float big = std::max(sz.x, std::max(sz.y, sz.z)); int N = (int)M.detail; float h = big / N; int X = (int)ceilf(sz.x / h) + 2, Y = (int)ceilf(sz.y / h) + 2, Z = (int)ceilf(sz.z / h) + 2; V org = M.lo - V(h * 0.5f);
  vector<float> f((size_t)X * Y * Z); auto at = [&](int x, int y, int z) -> float& { return f[((size_t)z * Y + y) * X + x]; };
#pragma omp parallel for schedule(dynamic, 2)
  for (int z = 0; z < Z; z++) for (int y = 0; y < Y; y++) for (int x = 0; x < X; x++) at(x, y, z) = dist(M, org + V(x, y, z) * h);
  vector<int> id((size_t)X * Y * Z, -1); vector<V> P; auto ID = [&](int x, int y, int z) -> int& { return id[((size_t)z * Y + y) * X + x]; };
  for (int z = 0; z + 1 < Z; z++) for (int y = 0; y + 1 < Y; y++) for (int x = 0; x + 1 < X; x++) { float c[8]; int m = 0; for (int i = 0; i < 8; i++) { c[i] = at(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); if (c[i] < 0) m |= 1 << i; } if (m == 0 || m == 255) continue; V s; int k = 0; static const int E[12][2] = {{0, 1}, {2, 3}, {4, 5}, {6, 7}, {0, 2}, {1, 3}, {4, 6}, {5, 7}, {0, 4}, {1, 5}, {2, 6}, {3, 7}}; for (auto& e : E) if ((c[e[0]] < 0) != (c[e[1]] < 0)) { float t = c[e[0]] / (c[e[0]] - c[e[1]]); V a(e[0] & 1, e[0] >> 1 & 1, e[0] >> 2), b(e[1] & 1, e[1] >> 1 & 1, e[1] >> 2); s += mix(a, b, t); k++; } ID(x, y, z) = P.size(); P.push_back(org + (V(x, y, z) + s * (1.f / k)) * h); }
  vector<uint32_t> I; auto quad = [&](int a, int b, int c, int d, bool fl) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) { uint32_t q[6] = {(uint32_t)a, (uint32_t)b, (uint32_t)c, (uint32_t)a, (uint32_t)c, (uint32_t)d}; I.insert(I.end(), q, q + 6); } else { uint32_t q[6] = {(uint32_t)a, (uint32_t)c, (uint32_t)b, (uint32_t)a, (uint32_t)d, (uint32_t)c}; I.insert(I.end(), q, q + 6); } };
  for (int z = 1; z + 1 < Z; z++) for (int y = 1; y + 1 < Y; y++) for (int x = 1; x + 1 < X; x++) { bool s = at(x, y, z) < 0; if (s != (at(x + 1, y, z) < 0)) quad(ID(x, y - 1, z - 1), ID(x, y, z - 1), ID(x, y, z), ID(x, y - 1, z), s); if (s != (at(x, y + 1, z) < 0)) quad(ID(x - 1, y, z - 1), ID(x, y, z - 1), ID(x, y, z), ID(x - 1, y, z), !s); if (s != (at(x, y, z + 1) < 0)) quad(ID(x - 1, y - 1, z), ID(x, y - 1, z), ID(x, y, z), ID(x - 1, y, z), s); }
  int nv = P.size(); vector<V> Nn(nv);
#pragma omp parallel for schedule(dynamic, 64)
  for (int i = 0; i < nv; i++) { for (int k = 0; k < 3; k++) { V g = gradD(M, P[i], h * 0.35f); float l2 = dot(g, g), d = dist(M, P[i]); if (l2 > 0.05f) { V st = g * (d / l2); if (len(st) > h * 0.5f) st = norm(st) * (h * 0.5f); P[i] = P[i] - st; } } Nn[i] = norm(gradD(M, P[i], h * 0.6f)); }
  // fewer triangles, the silhouette and the bends of the surface stay
  vector<uint32_t> J(I.size()); float w[3] = {0.35f, 0.35f, 0.35f}; size_t want = (size_t)M.tris * 3; size_t c = meshopt_simplifyWithAttributes(J.data(), I.data(), I.size(), &P[0].x, nv, sizeof(V), &Nn[0].x, sizeof(V), w, 3, nullptr, want, 0.2f, 0, nullptr); J.resize(c);
  if (c > want * 1.4) { size_t c2 = meshopt_simplifySloppy(J.data(), I.data(), I.size(), &P[0].x, nv, sizeof(V), nullptr, want, 0.3f, nullptr); if (c2 > 60) J.resize(c2); else J.resize(c); }
  vector<uint32_t> R(nv); size_t uv = meshopt_optimizeVertexFetchRemap(R.data(), J.data(), J.size(), nv); vector<V> p2(uv), n2(uv); for (int i = 0; i < nv; i++) if (R[i] != ~0u) { p2[R[i]] = P[i]; n2[R[i]] = Nn[i]; } for (auto& q : J) q = R[q]; meshopt_optimizeVertexCache(J.data(), J.data(), J.size(), uv); o.p = p2; o.n = n2; o.i = J;
  // edges that should look hard: a vertex keeps the average of the faces it belongs to, mixed with the smooth one
  { vector<V> fn(uv, V(0)); for (size_t t = 0; t < J.size(); t += 3) { V a = o.p[J[t]], b = o.p[J[t + 1]], c = o.p[J[t + 2]], q = cross(b - a, c - a); fn[J[t]] += q; fn[J[t + 1]] += q; fn[J[t + 2]] += q; } for (size_t i = 0; i < uv; i++) { V a = norm(fn[i]); if (dot(a, o.n[i]) < 0.2f) o.n[i] = a; else o.n[i] = norm(o.n[i] * 0.6f + a * 0.4f); } }
  o.c.resize(uv * 4); o.m.resize(uv * 4); static vector<V> dir; if (dir.empty()) for (int i = 0; i < 24; i++) { float y = 1 - (i + 0.5f) / 24, r = sqrtf(1 - y * y), t = i * 2.399963f; dir.push_back(V(r * cosf(t), y, r * sinf(t))); }
#pragma omp parallel for schedule(dynamic, 16)
  for (int i = 0; i < (int)uv; i++) { V q = o.p[i], n = o.n[i]; int pt = -1; dist(M, q - n * 0.004f, &pt); const Part& a = M.P[std::max(0, pt)]; Surf s = surf(a.kind); M3 F = along(n); float occ = 0, R0 = big * 0.34f; for (auto& d0 : dir) { V d = mul(F, d0); float t = big * 0.02f, hit = 0; for (int k = 0; k < 7; k++) { float e = dist(M, q + n * (big * 0.008f) + d * t); if (e < big * 0.004f) { hit = 1 - t / R0; break; } t += std::max(e, big * 0.02f); if (t > R0) break; } occ += std::max(0.f, hit); } float ao = 1 - clampf(occ / 24 * 1.7f) * 0.88f;
    float e = big * 0.03f, cv = 0; for (int k = 0; k < 6; k++) { float an = k * PI / 3; V t = F.x * cosf(an) + F.z * sinf(an); cv += dist(M, q + t * e); } cv = clampf(cv / 6 / e * 3.2f, -1, 1); // >0 convex edge
    float y = clampf((q.y - M.lo.y) / std::max(0.01f, sz.y)), nz = fbm(q * (3.2f / big) + V(a.seed * 31), 3) - 0.5f; V col = a.col * (1 + nz * 2.4f * a.var * 2) * mixf(M.gradLo, M.gradHi, y); float em = a.glow; if (em <= 0 && a.kind != CRYSTAL && a.kind != GEM) { float ed = std::max(0.f, cv) * a.wear, ca = std::max(0.f, -cv); if (s.metal > 0.5f) col = mix(col, V(1, 0.97f, 0.92f) * (0.25f + 0.75f * std::max(col.x, std::max(col.y, col.z))), ed * 0.55f); else col = col * (1 + ed * 0.55f); col = col * (1 - ca * 0.5f); }
    auto b = [](float x) { return (uint8_t)(clampf(x) * 255 + 0.5f); }; o.c[i * 4] = b(col.x); o.c[i * 4 + 1] = b(col.y); o.c[i * 4 + 2] = b(col.z); o.c[i * 4 + 3] = b(ao); o.m[i * 4] = b(s.rough + (cv > 0 ? -0.12f * cv * s.metal : 0)); o.m[i * 4 + 1] = b(s.metal); o.m[i * 4 + 2] = b(em); o.m[i * 4 + 3] = (uint8_t)(s.layer * 16 + 8); }
  { vector<uint32_t> L(J.size()); size_t lw = std::max((size_t)36, (size_t)(J.size() * 0.3f)) / 3 * 3; size_t k = meshopt_simplify(L.data(), J.data(), J.size(), &o.p[0].x, uv, sizeof(V), lw, 0.25f, 0, nullptr); if (k > lw * 1.6f) { size_t k2 = meshopt_simplifySloppy(L.data(), J.data(), J.size(), &o.p[0].x, uv, sizeof(V), nullptr, lw, 0.4f, nullptr); if (k2 >= 24) k = k2; else { k = meshopt_simplify(L.data(), J.data(), J.size(), &o.p[0].x, uv, sizeof(V), lw, 0.25f, 0, nullptr); } } L.resize(k); o.lo = L; }
  for (auto& q : o.p) o.ext = std::max(o.ext * (o.ext != 1), std::max(fabsf(q.x), std::max(fabsf(q.y), fabsf(q.z)))); return o;
}
